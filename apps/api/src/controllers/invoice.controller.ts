import { Request, Response } from "express";
import { createInvoice } from "../services/invoice.service";
import { InvoiceModel } from "../models/invoice.model";
import { storageService } from "../services/storage.service";

export const invoiceController = {
  create: async (req: Request, res: Response) => {
    try {

      const invoiceData = req.body;
      const tenantId = (req as any).user?.tenantId;
      if (!tenantId) return res.status(401).json({ success: false, error: "Unauthorized" });
      
      invoiceData.tenantId = tenantId;

      const invoice = await createInvoice(invoiceData);
      
      res.status(201).json({
        success: true,
        data: invoice,
      });
    } catch (error: any) {
      console.error("Error creating invoice", error);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const tenantId = (req as any).user?.tenantId;
      const invoices = await InvoiceModel.find({ tenantId }).sort({ createdAt: -1 }).limit(50);
      res.status(200).json({ success: true, data: invoices });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  download: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const invoice = await InvoiceModel.findById(id);

      if (!invoice) {
         res.status(404).json({ success: false, error: "Invoice not found" });
         return;
      }

      // Track the view
      invoice.tracking.viewCount += 1;
      if (!invoice.tracking.firstViewedAt) {
        invoice.tracking.firstViewedAt = new Date();
      }
      invoice.tracking.lastViewedAt = new Date();
      invoice.tracking.lastViewedIP = req.ip || "unknown";

      if (invoice.status === "sent") {
        invoice.status = "viewed";
      }

      await invoice.save();

      // Check if PDF is ready
      if (invoice.status === "saved" || invoice.status === "pdf_pending") {
         res.status(202).json({ success: true, message: "PDF is still being generated. Please try again soon." });
         return;
      }

      const latestPdf = invoice.processing.pdfVersions.sort((a, b) => b.version - a.version)[0];
      if (!latestPdf?.objectKey) {
         res.status(404).json({ success: false, error: "PDF document missing" });
         return;
      }

      // In local dev without keys, serve the file directly
      const { env } = require("../config/env");
      if (!env.R2_ACCOUNT_ID) {
         const path = require('path');
         const localPath = path.join(process.cwd(), 'pdfs', id, `v${latestPdf.version}.pdf`);
         return res.download(localPath, `invoice_${invoice.invoiceNumber}.pdf`);
      }

      const signedUrl = await storageService.getSignedUrl(latestPdf.objectKey);
      
      // Real SaaS behavior: redirect to signed URL
      return res.redirect(302, signedUrl);
    } catch (error: any) {
      console.error("Error in download", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
};
