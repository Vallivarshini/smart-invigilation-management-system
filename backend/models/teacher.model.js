import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
      index: true
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true
    },
    subjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject'
      }
    ],
    maxDuties: {
      type: Number,
      default: 5,
      min: [0, 'Maximum duties cannot be negative']
    },
    currentDutyCount: {
      type: Number,
      default: 0,
      min: [0, 'Current duty count cannot be negative']
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Unavailable'],
      default: 'Available'
    },
    leaveDates: [
      {
        type: Date
      }
    ],
    preferredTimeSlot: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening', 'Any'],
      default: 'Any'
    },
    experience: {
      type: Number,
      default: 0,
      min: [0, 'Experience cannot be negative']
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Compound index to speed up pagination, soft delete filter, and sorting by name
teacherSchema.index({ isDeleted: 1, name: 1 });
teacherSchema.index({ isDeleted: 1, department: 1 });
teacherSchema.index({ isDeleted: 1, status: 1 });

export const Teacher = mongoose.model('Teacher', teacherSchema);
export default Teacher;
