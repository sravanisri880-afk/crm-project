import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { HttpError } from '../utils/httpError.js';

export function validateRequest<T extends ZodType>(schema: T): RequestHandler {
  return (request, _response, next) => {
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      next(new HttpError(400, 'Invalid request data', parsed.error.flatten()));
      return;
    }

    request.body = parsed.data;
    next();
  };
}
