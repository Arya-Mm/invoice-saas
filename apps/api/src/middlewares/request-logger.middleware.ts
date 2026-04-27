import pinoHttp from "pino-http";
import { logger } from "../config/logger";

const getRequestId = (response: { getHeader: (name: string) => number | string | string[] | undefined }) => {
  const requestId = response.getHeader("x-request-id");

  return typeof requestId === "string" ? requestId : "missing-request-id";
};

export const requestLoggerMiddleware = pinoHttp({
  logger,
  genReqId: (_request, response) => getRequestId(response),
  customProps: (_request, response) => ({
    requestId: getRequestId(response)
  }),
  customSuccessMessage: (request, response) => `${request.method} ${request.url} ${response.statusCode}`,
  customErrorMessage: (request, response) => `${request.method} ${request.url} ${response.statusCode}`
});
