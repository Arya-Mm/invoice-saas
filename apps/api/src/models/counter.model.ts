import { HydratedDocument, InferSchemaType, Model, Schema, model, models } from "mongoose";
import { nonNegativeIntegerValidator, schemaOptions } from "./common";

export const counterScopes = ["invoice"] as const;
export type CounterScope = (typeof counterScopes)[number];

const counterSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
    },
    scope: {
      type: String,
      required: true,
      enum: counterScopes
    },
    prefix: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 16,
      default: "INV"
    },
    padding: {
      type: Number,
      required: true,
      default: 6,
      validate: {
        validator: (value: number) => Number.isInteger(value) && value >= 3 && value <= 12,
        message: "Padding must be an integer between 3 and 12"
      }
    },
    currentValue: {
      type: Number,
      required: true,
      default: 0,
      validate: nonNegativeIntegerValidator
    }
  },
  schemaOptions
);

counterSchema.index({ tenantId: 1, scope: 1 }, { unique: true });

export type Counter = InferSchemaType<typeof counterSchema>;
export type CounterDocument = HydratedDocument<Counter>;
export const CounterModel: Model<Counter> =
  (models.Counter as Model<Counter> | undefined) ?? model<Counter>("Counter", counterSchema);
