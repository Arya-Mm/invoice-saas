import { HydratedDocument, InferSchemaType, Model, Schema, model, models } from "mongoose";
import {
  currencyCodeField,
  integerValidator,
  nonNegativeIntegerValidator,
  percentageBasisPointsValidator,
  positiveQuantityValidator,
  schemaOptions
} from "./common";

export const invoiceStatuses = ["saved", "pdf_pending", "pdf_ready", "sent", "viewed", "failed"] as const;
export type InvoiceStatus = (typeof invoiceStatuses)[number];

export const invoiceDiscountTypes = ["none", "percentage", "fixed"] as const;
export type InvoiceDiscountType = (typeof invoiceDiscountTypes)[number];

const addressSchema = new Schema(
  {
    line1: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    line2: {
      type: String,
      trim: true,
      maxlength: 200
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    postalCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32
    },
    countryCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      minlength: 2,
      maxlength: 2
    }
  },
  { _id: false, id: false }
);

const partyDetailsSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 32
    },
    taxId: {
      type: String,
      trim: true,
      maxlength: 64
    },
    address: {
      type: addressSchema,
      required: true
    }
  },
  { _id: false, id: false }
);

const invoiceLineItemSchema = new Schema(
  {
    itemId: {
      type: Schema.Types.ObjectId,
      default: null
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 64
    },
    unitPriceMinor: {
      type: Number,
      required: true,
      validate: nonNegativeIntegerValidator
    },
    quantity: {
      type: Number,
      required: true,
      validate: positiveQuantityValidator
    },
    discountType: {
      type: String,
      required: true,
      enum: invoiceDiscountTypes,
      default: "none"
    },
    discountValue: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    gstRateBps: {
      type: Number,
      required: true,
      default: 0,
      validate: percentageBasisPointsValidator
    },
    subtotalMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    discountMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    taxableMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    taxMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    totalMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    }
  },
  { _id: false, id: false }
);

const pdfVersionSchema = new Schema(
  {
    version: {
      type: Number,
      required: true,
      validate: {
        validator: (value: number) => Number.isInteger(value) && value >= 1,
        message: "PDF version must be a positive integer"
      }
    },
    objectKey: {
      type: String,
      required: true,
      trim: true,
      maxlength: 512
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255
    },
    contentType: {
      type: String,
      required: true,
      trim: true,
      default: "application/pdf",
      maxlength: 100
    },
    sizeBytes: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    checksum: {
      type: String,
      trim: true,
      maxlength: 128
    },
    createdAt: {
      type: Date,
      required: true,
      default: () => new Date()
    }
  },
  { _id: false, id: false }
);

const deliverySchema = new Schema(
  {
    recipientEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254
    },
    sendAttempts: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    lastSentAt: {
      type: Date,
      default: null
    },
    resendMessageId: {
      type: String,
      trim: true,
      maxlength: 128
    },
    lastError: {
      type: String,
      trim: true,
      maxlength: 2000
    }
  },
  { _id: false, id: false }
);

const trackingSchema = new Schema(
  {
    viewCount: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    firstViewedAt: {
      type: Date,
      default: null
    },
    lastViewedAt: {
      type: Date,
      default: null
    },
    lastViewedIP: {
      type: String,
      trim: true,
      maxlength: 64
    }
  },
  { _id: false, id: false }
);

const processingSchema = new Schema(
  {
    currentPdfVersion: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    pdfVersions: {
      type: [pdfVersionSchema],
      required: true,
      default: []
    },
    pdfReadyAt: {
      type: Date,
      default: null
    },
    lastPdfError: {
      type: String,
      trim: true,
      maxlength: 2000
    }
  },
  { _id: false, id: false }
);

const invoiceSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64
    },
    invoiceNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32
    },
    status: {
      type: String,
      required: true,
      enum: invoiceStatuses,
      default: "saved",
      index: true
    },
    currency: currencyCodeField,
    issueDate: {
      type: Date,
      required: true
    },
    dueDate: {
      type: Date,
      required: true
    },
    seller: {
      type: partyDetailsSchema,
      required: true
    },
    customer: {
      type: partyDetailsSchema,
      required: true
    },
    lineItems: {
      type: [invoiceLineItemSchema],
      required: true,
      validate: {
        validator: (value: unknown[]) => Array.isArray(value) && value.length > 0,
        message: "Invoice must contain at least one line item"
      }
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 5000
    },
    terms: {
      type: String,
      trim: true,
      maxlength: 5000
    },
    subtotalMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    discountMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    taxableMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    taxMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    roundingAdjustmentMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: integerValidator
    },
    totalMinor: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    },
    processing: {
      type: processingSchema,
      required: true,
      default: () => ({})
    },
    delivery: {
      type: deliverySchema,
      required: true
    },
    tracking: {
      type: trackingSchema,
      required: true,
      default: () => ({})
    },
    lastErrorMessage: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    lastErrorAt: {
      type: Date,
      default: null
    }
  },
  schemaOptions
);

invoiceSchema.index({ publicId: 1 }, { unique: true });
invoiceSchema.index({ tenantId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ tenantId: 1, createdAt: -1, _id: -1 });
invoiceSchema.index({ tenantId: 1, status: 1, createdAt: -1, _id: -1 });

export type Invoice = InferSchemaType<typeof invoiceSchema>;
export type InvoiceDocument = HydratedDocument<Invoice>;
export const InvoiceModel: Model<Invoice> =
  (models.Invoice as Model<Invoice> | undefined) ?? model<Invoice>("Invoice", invoiceSchema);
