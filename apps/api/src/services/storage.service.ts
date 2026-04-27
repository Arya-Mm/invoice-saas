import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../config/env";

export const getS3Client = () => {
  if (!env.R2_ACCOUNT_ID || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) {
    throw new Error("Missing R2 credentials in environment variables");
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
};

export const storageService = {
  uploadPdf: async (invoiceId: string, version: number, buffer: Buffer): Promise<{ objectKey: string }> => {
    const objectKey = `invoices/${invoiceId}/v${version}.pdf`;
    
    // In dev mode without keys, save it to the local filesystem
    if (!env.R2_ACCOUNT_ID) {
      console.warn("No R2 credentials provided, saving PDF to local filesystem locally.");
      const fs = require('fs');
      const path = require('path');
      const dir = path.join(process.cwd(), 'pdfs', invoiceId);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `v${version}.pdf`), buffer);
      return { objectKey };
    }

    const s3 = getS3Client();
    await s3.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: objectKey,
        Body: buffer,
        ContentType: "application/pdf",
      })
    );

    return { objectKey };
  },

  getSignedUrl: async (objectKey: string): Promise<string> => {
    if (!env.R2_ACCOUNT_ID) {
       return `https://dummy-url.com/signed/${objectKey}`;
    }
    const s3 = getS3Client();
    const command = new GetObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: objectKey,
    });
    
    // 1 hour expiry
    return getSignedUrl(s3, command, { expiresIn: 3600 });
  }
};
