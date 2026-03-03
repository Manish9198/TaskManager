import { Request, Response, NextFunction } from 'express';
import { HttpException } from '../utils/httpException';

export const errorMiddleware = (
  error: HttpException | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const status = error instanceof HttpException ? error.status : 500;
  const message = error.message || 'Internal server error';

  console.error(`[Error] ${status} - ${message}`, {
    path: req.path,
    method: req.method,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  });

  res.status(status).json({
    success: false,
    status,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
};

export const notFoundMiddleware = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    status: 404,
    message: `Route ${req.method} ${req.path} not found`,
  });
};
