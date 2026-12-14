import type { ErrorRequestHandler } from 'express';
import type { ApiError } from '../types/api.js';
import { HttpError } from '../utils/httpError.js';

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  const message =
    error instanceof HttpError && statusCode < 500 ? error.message : 'Internal server error';
  const details = error instanceof HttpError ? error.details : undefined;

  if (statusCode >= 500) {
    console.error(error);
  }

  const body: ApiError = {
    success: false,
    message,
    statusCode,
    ...(details !== undefined ? { details } : {}),
  };

  response.status(statusCode).json(body);
};
