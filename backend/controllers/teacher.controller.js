import * as teacherService from '../services/teacher.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';
import { AppError } from '../utilities/appError.js';

export const createTeacher = asyncHandler(async (req, res, next) => {
  const teacher = await teacherService.createTeacher(
    req.body,
    req.user._id,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 201, true, 'Teacher created successfully', { teacher });
});

export const getTeachers = asyncHandler(async (req, res, next) => {
  const data = await teacherService.getTeachers(req.query);
  sendResponse(res, 200, true, 'Teachers fetched successfully', data);
});

export const getTeacherById = asyncHandler(async (req, res, next) => {
  const teacher = await teacherService.getTeacherById(req.params.id);
  sendResponse(res, 200, true, 'Teacher details fetched successfully', { teacher });
});

export const updateTeacher = asyncHandler(async (req, res, next) => {
  const teacher = await teacherService.updateTeacher(
    req.params.id,
    req.body,
    req.user._id,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'Teacher details updated successfully', { teacher });
});

export const deleteTeacher = asyncHandler(async (req, res, next) => {
  await teacherService.deleteTeacher(
    req.params.id,
    req.user._id,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'Teacher deleted successfully');
});

export const bulkDeleteTeachers = asyncHandler(async (req, res, next) => {
  const deletedCount = await teacherService.bulkDeleteTeachers(
    req.body.ids,
    req.user._id,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, `Successfully deleted ${deletedCount} teachers`, { deletedCount });
});

export const importTeachers = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a CSV file', 400));
  }

  const report = await teacherService.importTeachersCSV(
    req.file.path,
    req.user._id,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'CSV imported and processed', report);
});

export const getMetaDepartments = asyncHandler(async (req, res, next) => {
  const departments = await teacherService.getDepartments();
  sendResponse(res, 200, true, 'Departments fetched successfully', { departments });
});

export const getMetaSubjects = asyncHandler(async (req, res, next) => {
  const subjects = await teacherService.getSubjects();
  sendResponse(res, 200, true, 'Subjects fetched successfully', { subjects });
});

