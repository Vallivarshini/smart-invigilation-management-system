import { Assignment } from '../models/assignment.model.js';
import { Teacher } from '../models/teacher.model.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';

export const getStats = asyncHandler(async (req, res, next) => {
  const totalAssignments = await Assignment.countDocuments({});

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const todayDuties = await Assignment.countDocuments({
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  const teacherWorkloads = await Teacher.find({ isDeleted: false, status: 'Active' })
    .select('name employeeId currentDutyCount maxDuties')
    .sort({ currentDutyCount: -1 });

  sendResponse(res, 200, true, 'Dashboard stats fetched successfully', {
    totalAssignments,
    todayDuties,
    teacherWorkloads
  });
});
