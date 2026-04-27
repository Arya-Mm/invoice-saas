import Redis from "ioredis";
import { env } from "./env";

let redisClient: Redis | null = null;

export const getRedisClient = () => {
  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      keyPrefix: `${env.REDIS_KEY_PREFIX}:`,
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: true
    });

    redisClient.on("error", (error) => {
      console.error("Redis connection error", error);
    });
  }

  return redisClient;
};

export const connectToRedis = async () => {
  const client = getRedisClient();

  if (client.status === "ready") {
    await client.ping();
    console.info("Redis connected");
    return client;
  }

  if (client.status === "wait" || client.status === "end" || client.status === "close") {
    await client.connect();
  }

  await client.ping();

  console.info("Redis connected");

  return client;
};

export const disconnectFromRedis = async () => {
  if (!redisClient) {
    return;
  }

  const client = redisClient;
  redisClient = null;

  await client.quit();
  console.info("Redis connection closed");
};
