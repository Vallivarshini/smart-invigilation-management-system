import fs from 'fs';
import { Teacher } from '../models/teacher.model.js';
import { Department } from '../models/department.model.js';
import { Subject } from '../models/subject.model.js';
import { AuditLog } from '../models/auditLog.model.js';
import { AppError } from '../utilities/appError.js';
import { logger } from '../utilities/logger.js';

// Create a Teacher
export const createTeacher = async (teacherData, userId, ipAddress, userAgent) => {
  const { employeeId, email } = teacherData;

  // Check unique constraints (include soft-deleted items to prevent conflicts)
  const existingId = await Teacher.findOne({ employeeId });
  if (existingId) {
    throw new AppError(`Teacher with Employee ID ${employeeId} already exists ${existingId.isDeleted ? '(Soft-deleted)' : ''}`, 400);
  }

  const existingEmail = await Teacher.findOne({ email });
  if (existingEmail) {
    throw new AppError(`Teacher with Email ${email} already exists ${existingEmail.isDeleted ? '(Soft-deleted)' : ''}`, 400);
  }

  const teacher = await Teacher.create(teacherData);

  // Log Audit
  await AuditLog.create({
    userId,
    action: 'TEACHER_CREATED',
    details: `Teacher ${teacher.name} (${teacher.employeeId}) created successfully`,
    ipAddress,
    userAgent
  });

  return teacher;
};

// Get List of Teachers (with advanced filters, search, sorting, pagination)
export const getTeachers = async (queryParams) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    department,
    designation,
    status,
    availabilityStatus,
    sortBy = 'name',
    sortOrder = 'asc'
  } = queryParams;

  // Start with excluding soft-deleted records
  const query = { isDeleted: false };

  // Apply search query (checks name, email, employeeId)
  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { employeeId: searchRegex }
    ];
  }

  // Apply filters
  if (department) {
    query.department = department;
  }
  if (designation) {
    query.designation = designation;
  }
  if (status) {
    query.status = status;
  }
  if (availabilityStatus) {
    query.availabilityStatus = availabilityStatus;
  }

  // Calculate pagination parameters
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  // Setup sorting
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Fetch results and total count
  const [teachers, totalCount] = await Promise.all([
    Teacher.find(query)
      .populate('department')
      .populate('subjects')
      .sort(sort)
      .skip(skip)
      .limit(limitNum),
    Teacher.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalCount / limitNum);

  return {
    teachers,
    totalCount,
    totalPages,
    currentPage: pageNum,
    limit: limitNum
  };
};

// Get Single Teacher by ID
export const getTeacherById = async (id) => {
  const teacher = await Teacher.findOne({ _id: id, isDeleted: false })
    .populate('department')
    .populate('subjects');

  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }

  return teacher;
};

// Update Teacher Details
export const updateTeacher = async (id, teacherData, userId, ipAddress, userAgent) => {
  const teacher = await Teacher.findOne({ _id: id, isDeleted: false });
  if (!teacher) {
    throw new AppError('Teacher not found or has been deleted', 404);
  }

  // Verify unique constraints if details are changing
  if (teacherData.employeeId && teacherData.employeeId !== teacher.employeeId) {
    const duplicateId = await Teacher.findOne({ employeeId: teacherData.employeeId });
    if (duplicateId) {
      throw new AppError(`Employee ID ${teacherData.employeeId} is already in use`, 400);
    }
  }

  if (teacherData.email && teacherData.email !== teacher.email) {
    const duplicateEmail = await Teacher.findOne({ email: teacherData.email });
    if (duplicateEmail) {
      throw new AppError(`Email ${teacherData.email} is already in use`, 400);
    }
  }

  // Update document
  Object.keys(teacherData).forEach((key) => {
    if (teacherData[key] !== undefined) {
      teacher[key] = teacherData[key];
    }
  });

  await teacher.save();

  // Log Audit
  await AuditLog.create({
    userId,
    action: 'TEACHER_UPDATED',
    details: `Teacher ${teacher.name} (${teacher.employeeId}) updated details`,
    ipAddress,
    userAgent
  });

  return teacher;
};

// Soft Delete a Teacher
export const deleteTeacher = async (id, userId, ipAddress, userAgent) => {
  const teacher = await Teacher.findOne({ _id: id, isDeleted: false });
  if (!teacher) {
    throw new AppError('Teacher not found or already deleted', 404);
  }

  teacher.isDeleted = true;
  teacher.deletedAt = new Date();
  await teacher.save();

  // Log Audit
  await AuditLog.create({
    userId,
    action: 'TEACHER_DELETED',
    details: `Teacher ${teacher.name} (${teacher.employeeId}) soft-deleted`,
    ipAddress,
    userAgent
  });

  return teacher;
};

// Bulk Soft Delete Teachers
export const bulkDeleteTeachers = async (ids, userId, ipAddress, userAgent) => {
  const result = await Teacher.updateMany(
    { _id: { $in: ids }, isDeleted: false },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date()
      }
    }
  );

  // Log Audit
  await AuditLog.create({
    userId,
    action: 'TEACHER_BULK_DELETED',
    details: `Bulk deleted ${result.modifiedCount} teachers`,
    ipAddress,
    userAgent
  });

  return result.modifiedCount;
};

// Import Teachers from CSV file
export const importTeachersCSV = async (filePath, userId, ipAddress, userAgent) => {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '');
    
    if (lines.length <= 1) {
      throw new AppError('CSV file is empty or only contains headers', 400);
    }

    const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
    
    const teachersToInsert = [];
    const report = {
      total: lines.length - 1,
      success: 0,
      failed: 0,
      records: []
    };

    // Load helper databases to resolve codes to IDs rapidly
    const departments = await Department.find({});
    const subjects = await Subject.find({});

    const deptMap = {};
    departments.forEach(d => {
      deptMap[d.code.toUpperCase()] = d._id;
      deptMap[d.name.toLowerCase()] = d._id;
    });

    const subjMap = {};
    subjects.forEach(s => {
      subjMap[s.code.toUpperCase()] = s._id;
    });

    // Parse each row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Split line by comma outside double quotes
      const row = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.replace(/^"|"$/g, '').trim());
      
      // Match columns by headers
      const rowData = {};
      headers.forEach((header, index) => {
        rowData[header] = row[index];
      });

      const { employeeId, name, email, phone, department, designation, subjects: subjectList, maxDuties, experience, preferredTimeSlot, status } = rowData;

      const recordLogs = {
        rowNumber: i + 1,
        employeeId: employeeId || 'N/A',
        email: email || 'N/A',
        success: false,
        errors: []
      };

      // 1) Field presence checks
      if (!employeeId) recordLogs.errors.push('Employee ID is required');
      if (!name) recordLogs.errors.push('Name is required');
      if (!email) recordLogs.errors.push('Email is required');
      if (!phone) recordLogs.errors.push('Phone is required');
      if (!department) recordLogs.errors.push('Department code or name is required');
      if (!designation) recordLogs.errors.push('Designation is required');

      // Skip parsing if basic attributes are missing
      if (recordLogs.errors.length > 0) {
        report.failed++;
        report.records.push(recordLogs);
        continue;
      }

      // 2) Validate department mapping
      const deptId = deptMap[department.toUpperCase()] || deptMap[department.toLowerCase()];
      if (!deptId) {
        recordLogs.errors.push(`Department '${department}' could not be resolved`);
      }

      // 3) Validate subjects mapping (semicolon separated codes e.g. "CS101;CS102")
      const mappedSubjects = [];
      if (subjectList) {
        const codes = subjectList.split(';').map(c => c.trim().toUpperCase());
        for (const code of codes) {
          if (code) {
            const subjId = subjMap[code];
            if (subjId) {
              mappedSubjects.push(subjId);
            } else {
              recordLogs.errors.push(`Subject code '${code}' could not be resolved`);
            }
          }
        }
      }

      // 4) Check duplicate Employee ID or Email locally in the batch to insert
      const batchDupId = teachersToInsert.some(t => t.employeeId === employeeId.toUpperCase());
      const batchDupEmail = teachersToInsert.some(t => t.email === email.toLowerCase());

      if (batchDupId) recordLogs.errors.push(`Duplicate Employee ID '${employeeId}' in this upload batch`);
      if (batchDupEmail) recordLogs.errors.push(`Duplicate Email '${email}' in this upload batch`);

      // 5) Check database uniqueness constraints
      if (!batchDupId) {
        const dbDupId = await Teacher.findOne({ employeeId: employeeId.toUpperCase() });
        if (dbDupId) recordLogs.errors.push(`Employee ID '${employeeId}' already exists in the database`);
      }
      if (!batchDupEmail) {
        const dbDupEmail = await Teacher.findOne({ email: email.toLowerCase() });
        if (dbDupEmail) recordLogs.errors.push(`Email '${email}' already exists in the database`);
      }

      // Check phone format
      if (phone && !/^\+?[0-9\s-]{10,15}$/.test(phone)) {
        recordLogs.errors.push('Phone number format is invalid');
      }

      // Record any processing errors
      if (recordLogs.errors.length > 0) {
        report.failed++;
        report.records.push(recordLogs);
        continue;
      }

      // Successfully validated row
      recordLogs.success = true;
      report.success++;
      report.records.push(recordLogs);

      teachersToInsert.push({
        employeeId: employeeId.toUpperCase(),
        name,
        email: email.toLowerCase(),
        phone,
        department: deptId,
        designation,
        subjects: mappedSubjects,
        maxDuties: maxDuties ? parseInt(maxDuties, 10) : 5,
        experience: experience ? parseInt(experience, 10) : 0,
        preferredTimeSlot: preferredTimeSlot || 'Any',
        status: status || 'Active',
        leaveDates: [] // Leave dates start empty on imports
      });
    }

    // Insert all successful records
    if (teachersToInsert.length > 0) {
      await Teacher.insertMany(teachersToInsert);
      
      // Log Audit
      await AuditLog.create({
        userId,
        action: 'TEACHER_BULK_CREATED',
        details: `Imported ${teachersToInsert.length} teachers from CSV`,
        ipAddress,
        userAgent
      });
    }

    return report;
  } catch (error) {
    logger.error(`CSV Import error: ${error.message}`);
    throw error instanceof AppError ? error : new AppError(`Failed to parse CSV file: ${error.message}`, 400);
  } finally {
    // Delete file after processing
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      logger.error(`Error deleting uploaded temp CSV file: ${err.message}`);
    }
  }
};

export const getDepartments = async () => {
  return await Department.find({}).sort({ name: 1 });
};

export const getSubjects = async () => {
  return await Subject.find({}).populate('departmentId').sort({ code: 1 });
};

