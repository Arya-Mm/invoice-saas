import { HydratedDocument, InferSchemaType, Model, Schema, model, models } from "mongoose";

export const auditEventTypes = [
  "invoice.created",
  "invoice.updated",
  "invoice.viewed",
  "invoice.status_changed",
  "pdf.generated",
  "pdf.failed",
  "email.sent",
  "item.created",
  "item.updated",
  "item.deleted"
] as const;

export const auditActorTypes = ["system", "user"] as const;
export const auditEntityTypes = ["invoice", "item"] as const;

const auditLogSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
    },
    entityType: {
      type: String,
      required: true,
      enum: auditEntityTypes
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
    },
    eventType: {
      type: String,
      required: true,
      enum: auditEventTypes
    },
    actorType: {
      type: String,
      required: true,
      enum: auditActorTypes
    },
    actorId: {
      type: Schema.Types.ObjectId,
      default: null
    },
    requestId: {
      type: String,
      trim: true,
      maxlength: 100
    },
    metadata: {
      type: Schema.Types.Mixed,
      required: true,
      default: {}
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
    minimize: false
  }
);

auditLogSchema.index({ tenantId: 1, entityType: 1, entityId: 1, createdAt: -1, _id: -1 });
auditLogSchema.index({ tenantId: 1, eventType: 1, createdAt: -1, _id: -1 });

export type AuditLog = InferSchemaType<typeof auditLogSchema>;
export type AuditLogDocument = HydratedDocument<AuditLog>;
export const AuditLogModel: Model<AuditLog> =
  (models.AuditLog as Model<AuditLog> | undefined) ?? model<AuditLog>("AuditLog", auditLogSchema);
