import { Request, Response } from "express";
import mongoose from "mongoose";
import { getRedisClient } from "../config/redis";
import { invoiceQueue } from "../jobs/queue";

export const healthController = {
  check: async (req: Request, res: Response) => {
    try {
      const dbStatus = mongoose.connection.readyState === 1 ? "ok" : "down";
      
      const redisClient = getRedisClient();
      const redisStatus = redisClient.status === "ready" ? "ok" : "down";
      
      const queueCounts = await invoiceQueue.getJobCounts('wait', 'active', 'completed', 'failed', 'delayed');
      
      res.status(200).json({
        service: "invoice-saas-api",
        status: dbStatus === "ok" && redisStatus === "ok" ? "ok" : "degraded",
        components: {
          mongo: dbStatus,
          redis: redisStatus,
          queue: {
            stats: queueCounts,
            dlqCount: queueCounts.failed
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};
