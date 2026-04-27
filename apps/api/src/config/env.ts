import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { z } from "zod";

const envFileCandidates = [
  resolve(process.cwd(), "apps/api/.env"),
  resolve(process.cwd(), ".env"),
  resolve(__dirname, "../../.env")
];

for (const envFilePath of envFileCandidates) {
  if (existsSync(envFilePath)) {
    loadEnv({ path: envFilePath, override: false });
    break;
  }
}

const mongoUriSchema = z
  .string()
  .min(1)
  .refine((value) => value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"), {
    message: "Mongo URI must start with mongodb:// or mongodb+srv://"
  });

const redisUriSchema = z
  .string()
  .min(1)
  .refine((value) => value.startsWith("redis://") || value.startsWith("rediss://"), {
    message: "Redis URL must start with redis:// or rediss://"
  });

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().min(1).default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  API_PREFIX: z.string().min(1).default("/api/v1"),
  CORS_ORIGINS: z.string().min(1).default("http://localhost:5173,http://localhost:3000"),
  GLOBAL_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
  GLOBAL_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(200),
  MONGODB_URI: mongoUriSchema.optional(),
  MONGO_URI: mongoUriSchema.optional(),
  MONGODB_DB_NAME: z.string().min(1).default("invoice_saas"),
  REDIS_URL: redisUriSchema,
  REDIS_KEY_PREFIX: z.string().min(1).default("invoice-saas"),
  R2_ACCOUNT_ID: z.string().min(1).optional(),
  R2_ACCESS_KEY_ID: z.string().min(1).optional(),
  R2_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  R2_BUCKET_NAME: z.string().min(1).default("invoices"),
  RESEND_API_KEY: z.string().min(1).optional(),
  TWILIO_ACCOUNT_SID: z.string().min(1).optional(),
  TWILIO_AUTH_TOKEN: z.string().min(1).optional(),
  TWILIO_WHATSAPP_NUMBER: z.string().min(1).optional(),
}).superRefine((value, context) => {
  if (!value.MONGODB_URI && !value.MONGO_URI) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["MONGODB_URI"],
      message: "Either MONGODB_URI or MONGO_URI must be provided"
    });
  }
});

const parsedEnv = rawEnvSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid API environment variables", parsedEnv.error.flatten().fieldErrors);
  throw new Error("Environment validation failed");
}

export const env = {
  ...parsedEnv.data,
  MONGODB_URI: parsedEnv.data.MONGODB_URI ?? parsedEnv.data.MONGO_URI!,
  CORS_ORIGINS: parsedEnv.data.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
};
