import { Department } from '../models/department.model.js';
import { Teacher } from '../models/teacher.model.js';
import { Subject } from '../models/subject.model.js';
import { AppError } from '../utilities/appError.js';

export const createDepartment = async (deptData) => {
  const { name, code } = deptData;

  const existingName = await Department.findOne({ name });
  if (existingName) {
    throw new AppError(`Department with name "${name}" already exists`, 400);
  }

  const existingCode = await Department.findOne({ code: code.toUpperCase() });
  if (existingCode) {
    throw new AppError(`Department with code "${code}" already exists`, 400);
  }

  return await Department.create({
    name,
    code: code.toUpperCase()
  });
};

export const getDepartments = async (queryParams = {}) => {
  const { search = '' } = queryParams;
  const query = {};

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [{ name: searchRegex }, { code: searchRegex }];
  }

  const departments = await Department.find(query).sort({ name: 1 });

  // Dynamically calculate teacher counts and return them (without database storage)
  const result = [];
  for (const dept of departments) {
    const teacherCount = await Teacher.countDocuments({ department: dept._id, isDeleted: false });
    result.push({
      ...dept.toObject(),
      teacherCount
    });
  }

  return result;
};

export const getDepartmentById = async (id) => {
  const dept = await Department.findById(id);
  if (!dept) {
    throw new AppError('Department not found', 404);
  }

  const teacherCount = await Teacher.countDocuments({ department: dept._id, isDeleted: false });
  return {
    ...dept.toObject(),
    teacherCount
  };
};

export const updateDepartment = async (id, deptData) => {
  const dept = await Department.findById(id);
  if (!dept) {
    throw new AppError('Department not found', 404);
  }

  if (deptData.name && deptData.name !== dept.name) {
    const duplicateName = await Department.findOne({ name: deptData.name });
    if (duplicateName) {
      throw new AppError(`Department name "${deptData.name}" is already in use`, 400);
    }
  }

  if (deptData.code && deptData.code.toUpperCase() !== dept.code) {
    const duplicateCode = await Department.findOne({ code: deptData.code.toUpperCase() });
    if (duplicateCode) {
      throw new AppError(`Department code "${deptData.code}" is already in use`, 400);
    }
  }

  if (deptData.name) dept.name = deptData.name;
  if (deptData.code) dept.code = deptData.code.toUpperCase();

  return await dept.save();
};

export const deleteDepartment = async (id) => {
  const dept = await Department.findById(id);
  if (!dept) {
    throw new AppError('Department not found', 404);
  }

  // 1) Dependency Check: Verify no Teachers exist in this department
  const mappedTeachers = await Teacher.countDocuments({ department: id, isDeleted: false });
  if (mappedTeachers > 0) {
    throw new AppError(`Cannot delete department: ${mappedTeachers} teacher profile(s) are currently assigned to it.`, 400);
  }

  // 2) Dependency Check: Verify no Subjects exist in this department
  const mappedSubjects = await Subject.countDocuments({ departmentId: id });
  if (mappedSubjects > 0) {
    throw new AppError(`Cannot delete department: ${mappedSubjects} subject(s) are mapped to it.`, 400);
  }

  return await Department.findByIdAndDelete(id);
};
