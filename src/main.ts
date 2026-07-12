import 'reflect-metadata';
import express, { type Request, type Response, type NextFunction } from 'express';
import { AppModule } from './app/app.module.js';
import { HttpExceptionFilter } from '#core/filters/http-exception.filter.js';
import { requestLoggingMiddleware } from '#core/middleware/request-logging.middleware.js';

const app = express();

app.use(express.json());
app.use(requestLoggingMiddleware);

const router = AppModule.getRoutes(app);
app.use('/', router);

app.use((req: Request, res: Response) => {
  res.status(404).json({ statusCode: 404, message: 'Not Found', error: 'Not Found', timestamp: new Date().toISOString(), path: req.url });
});

const filter = new HttpExceptionFilter();
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  filter.catch(err, {
    getRequest: () => req,
    getResponse: () => res,
    getType: () => 'http' as const,
    switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
  });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
