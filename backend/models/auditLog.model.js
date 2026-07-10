import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false // Can be null if action is login failure
    },
    action: {
      type: String,
      required: [true, 'Action is required']
    },
    details: {
      type: String,
      required: [true, 'Details are required']
    },
    ipAddress: String,
    userAgent: String
  },
  {
    timestamps: true
  }
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
