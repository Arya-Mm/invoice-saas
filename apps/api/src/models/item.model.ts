import { HydratedDocument, InferSchemaType, Model, Schema, model, models } from "mongoose";
import { currencyCodeField, nonNegativeIntegerValidator, percentageBasisPointsValidator, schemaOptions } from "./common";

const itemSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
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
    currency: currencyCodeField,
    defaultGstRateBps: {
      type: Number,
      required: true,
      default: 0,
      validate: percentageBasisPointsValidator
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
      index: true
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  schemaOptions
);

itemSchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1, _id: -1 });
itemSchema.index({ tenantId: 1, name: 1 });
itemSchema.index(
  { tenantId: 1, sku: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isDeleted: false,
      sku: { $exists: true, $type: "string" }
    }
  }
);

export type Item = InferSchemaType<typeof itemSchema>;
export type ItemDocument = HydratedDocument<Item>;
export const ItemModel: Model<Item> = (models.Item as Model<Item> | undefined) ?? model<Item>("Item", itemSchema);
