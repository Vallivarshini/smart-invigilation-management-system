import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true
    },
    blockName: {
      type: String,
      required: [true, 'Block name is required'],
      trim: true
    },
    floor: {
      type: Number,
      required: [true, 'Floor number is required']
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },
    isLargeRoom: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to automatically determine isLargeRoom based on capacity
roomSchema.pre('save', function (next) {
  if (this.isModified('capacity')) {
    this.isLargeRoom = this.capacity >= 60;
  }
  next();
});

export const Room = mongoose.model('Room', roomSchema);
export default Room;
