import { Leave } from '../models/leave.model.js';
import { Teacher } from '../models/teacher.model.js';
import { Assignment } from '../models/assignment.model.js';
import { AppError } from '../utilities/appError.js';

// Apply for leave (Teacher role)
export const applyForLeave = async (user, leaveData) => {
  const teacher = await Teacher.findOne({ email: user.email, isDeleted: false });
  if (!teacher) {
    throw new AppError('Teacher profile not found for this authenticated user', 404);
  }

  // Create pending leave request
  return await Leave.create({
    teacher: teacher._id,
    startDate: leaveData.startDate,
    endDate: leaveData.endDate,
    reason: leaveData.reason,
    status: 'Pending'
  });
};

// Get leave history
export const getLeaves = async (queryParams = {}, user) => {
  const { status } = queryParams;
  const query = {};

  if (status) {
    query.status = status;
  }

  if (user.role === 'Teacher') {
    const teacher = await Teacher.findOne({ email: user.email, isDeleted: false });
    if (!teacher) {
      return { leaves: [], totalCount: 0 };
    }
    query.teacher = teacher._id;
  }

  const leaves = await Leave.find(query)
    .populate('teacher')
    .sort({ createdAt: -1 });

  return {
    leaves,
    totalCount: leaves.length
  };
};

// Check for conflicting assignments during a leave period
export const checkLeaveConflicts = async (teacherId, startDate, endDate) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const assignments = await Assignment.find({
    teacher: teacherId,
    date: { $gte: start, $lte: end },
    status: 'Assigned'
  })
    .populate('exam')
    .populate('room');

  return assignments.map(a => ({
    date: a.date,
    session: a.session,
    examName: a.exam?.name || 'N/A',
    roomNumber: a.room?.roomNumber || 'N/A'
  }));
};

// Approve or reject leave request (Admin/HOD)
export const updateLeaveStatus = async (leaveId, status, adminComments) => {
  const leave = await Leave.findById(leaveId).populate('teacher');
  if (!leave) {
    throw new AppError('Leave request not found', 404);
  }

  if (leave.status !== 'Pending') {
    throw new AppError('Leave request has already been processed', 400);
  }

  const conflicts = await checkLeaveConflicts(leave.teacher._id, leave.startDate, leave.endDate);

  if (status === 'Approved') {
    // 1) Sync dates back to Teacher's leaveDates array
    const teacher = await Teacher.findById(leave.teacher._id);
    if (teacher) {
      const datesArray = [];
      let currentDate = new Date(leave.startDate);
      const stopDate = new Date(leave.endDate);

      while (currentDate <= stopDate) {
        datesArray.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }

      datesArray.forEach(d => {
        const time = d.getTime();
        const exists = teacher.leaveDates.some(ld => new Date(ld).getTime() === time);
        if (!exists) {
          teacher.leaveDates.push(d);
        }
      });

      await teacher.save();
    }
  }

  leave.status = status;
  leave.adminComments = adminComments;
  await leave.save();

  return {
    leave,
    conflicts
  };
};
