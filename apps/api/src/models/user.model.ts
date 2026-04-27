import { HydratedDocument, InferSchemaType, Model, Schema, model, models } from "mongoose";
import { schemaOptions } from "./common";

const userSchema = new Schema(
  {
    googleId: { type: String, required: false, index: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: false }, // Optional because Google Auth users won't have it
    name: { type: String, required: true, trim: true },
    avatarUrl: { type: String, required: false },
    tenantId: { type: Schema.Types.ObjectId, required: true, index: true },
    isActive: { type: Boolean, default: true }
  },
  schemaOptions
);

export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<User>;
export const UserModel: Model<User> = (models.User as Model<User> | undefined) ?? model<User>("User", userSchema);
