import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export const requestIdMiddleware = (request: Request, response: Response, next: NextFunction) => {
  const incomingRequestId = request.header("x-request-id");
  const requestId = incomingRequestId && incomingRequestId.length <= 100 ? incomingRequestId : randomUUID();

  response.locals.requestId = requestId;
  response.setHeader("x-request-id", requestId);

  next();
};
