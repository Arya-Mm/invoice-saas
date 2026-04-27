import http from "node:http";
import { createApp } from "./app";
import { disconnectFromDatabase, connectToDatabase } from "./config/db";
import { env } from "./config/env";
import { connectToRedis, disconnectFromRedis } from "./config/redis";
import { startWorker } from "./workers/worker";

const app = createApp();
const shutdownSignals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];
let server: http.Server | null = null;

const shutdown = async (signal: NodeJS.Signals) => {
  console.info(`${signal} received. Shutting down API server...`);

  const forcedShutdownTimer = setTimeout(() => {
    console.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10000);

  forcedShutdownTimer.unref();

  try {
    await new Promise<void>((resolve, reject) => {
      if (!server) {
        resolve();
        return;
      }

      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    await Promise.all([disconnectFromDatabase(), disconnectFromRedis()]);
    clearTimeout(forcedShutdownTimer);
    console.info("API server stopped.");
    process.exit(0);
  } catch (error) {
    clearTimeout(forcedShutdownTimer);
    console.error("Failed to close API server cleanly", error);
    process.exit(1);
  }
};

for (const signal of shutdownSignals) {
  process.on(signal, () => {
    void shutdown(signal);
  });
}

const startServer = async () => {
  await connectToDatabase();
  await connectToRedis();

  server = http.createServer(app);

  server.listen(env.PORT, env.HOST, () => {
    console.info(`API listening on http://${env.HOST}:${env.PORT}${env.API_PREFIX}`);
    
    // In a real cloud setup, logic might be in a detached Railway service, but this is fine.
    startWorker();
  });
};

void startServer().catch(async (error) => {
  console.error("Failed to start API server", error);
  await Promise.allSettled([disconnectFromDatabase(), disconnectFromRedis()]);
  process.exit(1);
});
