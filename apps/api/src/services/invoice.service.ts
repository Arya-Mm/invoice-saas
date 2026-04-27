import mongoose from "mongoose";
import crypto from "crypto";
import { InvoiceModel, Invoice } from "../models/invoice.model";
import { CounterModel } from "../models/counter.model";
import { calculateInvoiceTotals, CalculationInputItem, DiscountType } from "../utils/calc-engine";
import { addInvoiceProcessingJob } from "../jobs/queue";

export type InvoiceInput = {
  tenantId: string;
  currency: string;
  issueDate: Date;
  dueDate: Date;
  seller: {
    name: string;
    email: string;
    phone?: string;
    taxId?: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postalCode: string;
      countryCode: string;
    };
  };
  customer: {
    name: string;
    email: string;
    phone?: string;
    taxId?: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postalCode: string;
      countryCode: string;
    };
  };
  lineItems: {
    itemId?: string;
    name: string;
    description?: string;
    sku?: string;
    unitPriceMinor: number;
    quantity: number;
    discountType?: DiscountType;
    discountValue?: number;
    gstRateBps?: number;
  }[];
  notes?: string;
  terms?: string;
};

export const createInvoice = async (input: InvoiceInput) => {
  try {

    // 1. Generate sequence number atomically
    const counter = await CounterModel.findOneAndUpdate(
      { tenantId: input.tenantId, scope: "invoice" },
      { $inc: { currentValue: 1 }, $setOnInsert: { prefix: "INV", padding: 6 } },
      { new: true, upsert: true }
    );

    const paddedNumber = String(counter.currentValue).padStart(counter.padding, "0");
    const invoiceNumber = `${counter.prefix}-${paddedNumber}`;

    // 2. Calculate totals using the calc engine
    const calcResult = calculateInvoiceTotals(input.lineItems);

    // 3. Prepare the invoice document
    const invoiceData: any = {
      tenantId: new mongoose.Types.ObjectId(input.tenantId),
      publicId: crypto.randomUUID(),
      invoiceNumber,
      status: "saved",
      currency: input.currency,
      issueDate: input.issueDate,
      dueDate: input.dueDate,
      seller: input.seller,
      customer: input.customer,
      lineItems: calcResult.lineItems,
      notes: input.notes,
      terms: input.terms,
      subtotalMinor: calcResult.subtotalMinor,
      discountMinor: calcResult.discountMinor,
      taxableMinor: calcResult.taxableMinor,
      taxMinor: calcResult.taxMinor,
      roundingAdjustmentMinor: calcResult.roundingAdjustmentMinor,
      totalMinor: calcResult.totalMinor,
      processing: {
        currentPdfVersion: 0,
        pdfVersions: [],
        pdfReadyAt: null,
      },
      delivery: {
        recipientEmail: input.customer.email,
        sendAttempts: 0,
        lastSentAt: null,
      },
      tracking: {
        viewCount: 0,
        firstViewedAt: null,
        lastViewedAt: null,
      }
    };

    const invoice = new InvoiceModel(invoiceData as any);
    const createdInvoice = await invoice.save();

    // 4. Push job to the BullMQ queue
    // Make sure we pass the serialized string ID
    await addInvoiceProcessingJob(createdInvoice._id.toString());

    return createdInvoice;
  } catch (error) {
    throw error;
  }
};
