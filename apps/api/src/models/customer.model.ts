import { HydratedDocument, InferSchemaType, Model, Schema, model, models } from "mongoose";
import { schemaOptions } from "./common";

const customerSchema = new Schema(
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
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 255
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 32
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Draft'],
      default: 'Active'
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

customerSchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1, _id: -1 });

export type Customer = InferSchemaType<typeof customerSchema>;
export type CustomerDocument = HydratedDocument<Customer>;
export const CustomerModel: Model<Customer> = (models.Customer as Model<Customer> | undefined) ?? model<Customer>("Customer", customerSchema);
