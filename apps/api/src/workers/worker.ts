import { Worker, Job } from "bullmq";
import { INVOICE_QUEUE_NAME, getBullMQRedisClient } from "../jobs/queue";
import { InvoiceModel, InvoiceDocument } from "../models/invoice.model";
import { pdfService } from "../services/pdf.service";
import { storageService } from "../services/storage.service";
import { emailService } from "../services/email.service";
import { whatsappService } from "../services/whatsapp.service";

export const startWorker = () => {
  const worker = new Worker(
    INVOICE_QUEUE_NAME,
    async (job: Job) => {
      const { invoiceId } = job.data;
      console.log(`Processing invoice job for ID: ${invoiceId}`);

      const invoice = await InvoiceModel.findById(invoiceId);
      if (!invoice) {
        throw new Error(`Invoice not found: ${invoiceId}`);
      }

      try {
        // 1. Update status to pending
        invoice.status = "pdf_pending";
        await invoice.save();

        // 2. Generate PDF
        const pdfBuffer = await pdfService.generatePdf(invoice);

        // 3. Increment version and upload PDF
        const newVersion = invoice.processing.currentPdfVersion + 1;
        const uploadResult = await storageService.uploadPdf(
          invoiceId,
          newVersion,
          pdfBuffer
        );

        invoice.processing.currentPdfVersion = newVersion;
        invoice.processing.pdfVersions.push({
          version: newVersion,
          objectKey: uploadResult.objectKey,
          fileName: `${invoice.invoiceNumber}.pdf`,
          contentType: "application/pdf",
          sizeBytes: pdfBuffer.length,
          createdAt: new Date(),
        } as any);
        invoice.processing.pdfReadyAt = new Date();
        invoice.status = "pdf_ready";
        await invoice.save();

        // 4. Generate Download URL
        const downloadUrl = await storageService.getSignedUrl(uploadResult.objectKey);

        // 5. Send Email
        invoice.delivery.sendAttempts += 1;
        await invoice.save();

        const emailResult = await emailService.sendInvoiceEmail(
          invoice.delivery.recipientEmail,
          invoice.customer.name,
          invoice.invoiceNumber,
          pdfBuffer
        );

        if (emailResult.error) {
          throw new Error(`Email failed: ${emailResult.error}`);
        }

        // 5.b Send WhatsApp (via Twilio)
        if (invoice.customer.phone) {
          const waResult = await whatsappService.sendInvoiceWhatsApp(
            invoice.customer.phone,
            invoice.customer.name,
            invoice.invoiceNumber,
            downloadUrl
          );
          if (waResult.error) {
            console.error(`WhatsApp push failed for ${invoice.customer.phone}:`, waResult.error);
          } else {
            console.log(`WhatsApp message dispatched, SID: ${waResult.messageId}`);
          }
        }

        // 6. Complete
        invoice.delivery.lastSentAt = new Date();
        invoice.delivery.resendMessageId = emailResult.messageId || null;
        invoice.status = "sent";
        await invoice.save();

        console.log(`Successfully processed invoice: ${invoice.invoiceNumber}`);
      } catch (error: any) {
        console.error(`Failed to process invoice ${invoice.invoiceNumber}:`, error);
        
        invoice.status = "failed";
        invoice.lastErrorMessage = error.message;
        invoice.lastErrorAt = new Date();
        await invoice.save();
        
        throw error;
      }
    },
    {
      connection: getBullMQRedisClient(),
      concurrency: 5,
    }
  );

  worker.on("completed", (job: Job) => {
    console.log(`Job ${job.id} has completed!`);
  });

  worker.on("failed", (job: Job | undefined, err: Error) => {
    console.log(`Job ${job?.id} has failed with ${err.message}`);
  });

  console.log(`Worker started for queue: ${INVOICE_QUEUE_NAME}`);
  return worker;
};
