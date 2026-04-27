import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import type { RedisReply } from "rate-limit-redis";
import { env } from "../config/env";
import { getRedisClient } from "../config/redis";

const redisStore = new RedisStore({
  sendCommand: async (...args: string[]): Promise<RedisReply> => {
    const [command, ...commandArgs] = args;

    if (!command) {
      return "";
    }

    return (await getRedisClient().call(command, ...commandArgs)) as RedisReply;
  }
});

export const globalRateLimiter = rateLimit({
  windowMs: env.GLOBAL_RATE_LIMIT_WINDOW_MS,
  limit: env.GLOBAL_RATE_LIMIT_MAX,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: redisStore,
  message: {
    message: "Too many requests. Please retry shortly."
  }
});
