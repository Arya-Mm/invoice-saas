import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger";
import { HttpError, isHttpError } from "../utils/http-error";

export const notFoundMiddleware: RequestHandler = (request, _response, next) => {
  next(new HttpError(404, "route_not_found", `Route ${request.method} ${request.originalUrl} not found`));
};

export const errorHandlerMiddleware: ErrorRequestHandler = (error, _request, response, _next) => {
  const requestId = response.locals.requestId as string | undefined;

  if (error instanceof ZodError) {
    response.status(400).json({
      message: "Validation failed",
      code: "validation_failed",
      requestId,
      issues: error.issues
    });
    return;
  }

  if (isHttpError(error)) {
    response.status(error.statusCode).json({
      message: error.message,
      code: error.code,
      requestId,
      details: error.details
    });
    return;
  }

  logger.error({ error, requestId }, "Unhandled API error");

  response.status(500).json({
    message: "Internal server error",
    code: "internal_server_error",
    requestId
  });
};
