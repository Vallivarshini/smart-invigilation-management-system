import mongoose from 'mongoose';

const leaveSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'Teacher reference is required']
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required']
    },
    reason: {
      type: String,
      required: [true, 'Reason for leave is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    },
    adminComments: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index to speed up querying teacher leaves by date range
leaveSchema.index({ teacher: 1, startDate: 1, endDate: 1 });

export const Leave = mongoose.model('Leave', leaveSchema);
export default Leave;
