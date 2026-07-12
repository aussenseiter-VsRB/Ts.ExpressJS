import type { Request, Response, NextFunction } from 'express';
import { nowIso } from '#shared/utils/date.utils.js';

export function requestLoggingMiddleware(req: Request, _res: Response, next: NextFunction): void {
  console.log(`[${nowIso()}] ${req.method} ${req.url}`);
  next();
}
