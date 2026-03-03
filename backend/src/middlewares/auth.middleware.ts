import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/generateTokens';
import { HttpException } from '../utils/httpException';

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpException(401, 'Access token is missing or malformed');
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);

    req.user = {
      userId: payload.userId,
      email: payload.email,
    };

    next();
  } catch (error) {
    if (error instanceof HttpException) {
      next(error);
    } else {
      next(new HttpException(401, 'Invalid or expired access token'));
    }
  }
};

export const validate = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });
      next();
    } catch (error: any) {
      const messages = error.errors?.map((e: any) => e.message).join(', ');
      next(new HttpException(400, messages || 'Validation failed'));
    }
  };
};
