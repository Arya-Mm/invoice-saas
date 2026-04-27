import { Queue, QueueOptions, Worker, WorkerOptions, JobsOptions } from "bullmq";
import Redis from "ioredis";
import { env } from "../config/env";

export const INVOICE_QUEUE_NAME = "INVOICE_PROCESSING_QUEUE";

// BullMQ requires maxRetriesPerRequest to be null for its Redis connections
export const getBullMQRedisClient = () => {
  return new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
};

const defaultQueueOptions: QueueOptions = {
  connection: getBullMQRedisClient(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false, // Leave failed jobs for DLQ
  },
};

export const invoiceQueue = new Queue(INVOICE_QUEUE_NAME, defaultQueueOptions);

export const addInvoiceProcessingJob = async (
  invoiceId: string,
  options?: JobsOptions
) => {
  return invoiceQueue.add(
    "process-invoice",
    { invoiceId },
    options
  );
};
