import mongoose from 'mongoose';

const examSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Exam name is required'],
      trim: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required']
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required']
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Exam date is required'],
      index: true
    },
    session: {
      type: String,
      enum: ['Morning', 'Afternoon'],
      required: [true, 'Session is required']
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'] // Format: HH:MM (24-hour)
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'] // Format: HH:MM (24-hour)
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room selection is required'],
      index: true
    },
    numberOfStudents: {
      type: Number,
      required: [true, 'Number of students is required'],
      min: [1, 'Students count must be at least 1']
    },
    requiresTwoInvigilators: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled'
    }
  },
  {
    timestamps: true
  }
);

// Compound index to speed up duplicate/overlap queries on same room, date, and status
examSchema.index({ room: 1, date: 1, status: 1 });

export const Exam = mongoose.model('Exam', examSchema);
export default Exam;
