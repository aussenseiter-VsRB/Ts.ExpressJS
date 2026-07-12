import 'reflect-metadata';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createModuleRegistry } from '#core/module/module-registry.js';
import { AppModule } from './app/app.module.js';
import { HttpException } from '#core/exceptions/http.exception.js';
import { requestLoggingMiddleware } from '#core/middleware/request-logging.middleware.js';

const app = express();

app.use(express.json());
app.use(requestLoggingMiddleware);

const router = express.Router();
const registry = createModuleRegistry(router, app);

await registry.registerModule(AppModule);
app.use('/', router);

app.use((req: Request, res: Response) => {
  res.status(404).json({ statusCode: 404, message: 'Not Found', error: 'Not Found', timestamp: new Date().toISOString(), path: req.url });
});

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpException) {
    res.status(err.statusCode).json({
      statusCode: err.statusCode,
      message: err.message,
      error: err.error,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json({ statusCode: 500, message, error: 'Internal Server Error', timestamp: new Date().toISOString(), path: req.url });
});

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const shutdown = async () => {
  console.log('\nShutting down...');
  server.close();
  await registry.destroy();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
