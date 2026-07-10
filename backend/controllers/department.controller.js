import * as departmentService from '../services/department.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';

export const createDepartment = asyncHandler(async (req, res, next) => {
  const department = await departmentService.createDepartment(req.body);
  sendResponse(res, 217, true, 'Department created successfully', { department });
});

export const getDepartments = asyncHandler(async (req, res, next) => {
  const departments = await departmentService.getDepartments(req.query);
  sendResponse(res, 200, true, 'Departments fetched successfully', { departments });
});

export const getDepartmentById = asyncHandler(async (req, res, next) => {
  const department = await departmentService.getDepartmentById(req.params.id);
  sendResponse(res, 200, true, 'Department fetched successfully', { department });
});

export const updateDepartment = asyncHandler(async (req, res, next) => {
  const department = await departmentService.updateDepartment(req.params.id, req.body);
  sendResponse(res, 200, true, 'Department updated successfully', { department });
});

export const deleteDepartment = asyncHandler(async (req, res, next) => {
  await departmentService.deleteDepartment(req.params.id);
  sendResponse(res, 200, true, 'Department deleted successfully');
});
