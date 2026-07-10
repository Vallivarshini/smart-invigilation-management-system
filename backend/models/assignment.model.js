import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'Teacher is required']
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: [true, 'Exam is required']
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room is required']
    },
    date: {
      type: Date,
      required: [true, 'Assignment date is required'],
      index: true
    },
    session: {
      type: String,
      enum: ['Morning', 'Afternoon'],
      required: [true, 'Session is required']
    },
    status: {
      type: String,
      enum: ['Assigned', 'Completed', 'Cancelled'],
      default: 'Assigned'
    }
  },
  {
    timestamps: true
  }
);

// Index to prevent double assignment of a teacher on the same date and session
assignmentSchema.index({ teacher: 1, date: 1, session: 1 }, { unique: true });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;
