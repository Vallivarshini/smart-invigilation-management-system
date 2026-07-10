import fs from 'fs';
import { Exam } from '../models/exam.model.js';
import { Room } from '../models/room.model.js';
import { Subject } from '../models/subject.model.js';
import { Department } from '../models/department.model.js';
import { AppError } from '../utilities/appError.js';
import { logger } from '../utilities/logger.js';

// Helper to convert time HH:MM to minutes
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// Check for overlapping exams in same room and date
export const checkTimeConflict = async (roomId, date, startTime, endTime, excludeExamId = null) => {
  const query = {
    room: roomId,
    date: new Date(date),
    status: 'Scheduled'
  };

  if (excludeExamId) {
    query._id = { $ne: excludeExamId };
  }

  const existingExams = await Exam.find(query);
  const newStart = timeToMinutes(startTime);
  const newEnd = timeToMinutes(endTime);

  for (const exam of existingExams) {
    const extStart = timeToMinutes(exam.startTime);
    const extEnd = timeToMinutes(exam.endTime);

    // Overlap condition: start1 < end2 && start2 < end1
    if (newStart < extEnd && extStart < newEnd) {
      return exam;
    }
  }

  return null;
};

// Create an Exam
export const createExam = async (examData) => {
  const { subject, department, room, date, startTime, endTime, numberOfStudents } = examData;

  // 1) Verify entities exist
  const roomObj = await Room.findById(room);
  if (!roomObj) throw new AppError('Selected room does not exist', 404);
  if (roomObj.status !== 'Active') throw new AppError('Selected room is Inactive', 400);

  const deptObj = await Department.findById(department);
  if (!deptObj) throw new AppError('Selected department does not exist', 404);

  const subjObj = await Subject.findById(subject);
  if (!subjObj) throw new AppError('Selected subject does not exist', 404);

  // 2) Verify room capacity limits
  if (numberOfStudents > roomObj.capacity) {
    throw new AppError(`Student count (${numberOfStudents}) exceeds room capacity (${roomObj.capacity})`, 400);
  }

  // 3) Verify timetable scheduling overlaps
  const conflict = await checkTimeConflict(room, date, startTime, endTime);
  if (conflict) {
    throw new AppError(`Scheduling conflict: Room is already booked for "${conflict.name}" from ${conflict.startTime} to ${conflict.endTime}`, 400);
  }

  // 4) Determine two invigilators threshold: capacity >= 60 or students >= 40
  const requiresTwoInvigilators = numberOfStudents >= 40 || roomObj.capacity >= 60 || roomObj.isLargeRoom;

  return await Exam.create({
    ...examData,
    requiresTwoInvigilators
  });
};

// List Exams (with paginating, searching, sorting, filters)
export const getExams = async (queryParams = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    department,
    room,
    session,
    status,
    date,
    sortBy = 'date',
    sortOrder = 'asc'
  } = queryParams;

  const query = {};

  if (search) {
    query.name = new RegExp(search, 'i');
  }

  if (department) query.department = department;
  if (room) query.room = room;
  if (session) query.session = session;
  if (status) query.status = status;
  
  if (date) {
    // Exact match for date
    query.date = new Date(date);
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const [exams, totalCount] = await Promise.all([
    Exam.find(query)
      .populate('subject')
      .populate('department')
      .populate('room')
      .sort(sort)
      .skip(skip)
      .limit(limitNum),
    Exam.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalCount / limitNum);

  return {
    exams,
    totalCount,
    totalPages,
    currentPage: pageNum,
    limit: limitNum
  };
};

// Fetch single exam details
export const getExamById = async (id) => {
  const exam = await Exam.findById(id)
    .populate('subject')
    .populate('department')
    .populate('room');

  if (!exam) {
    throw new AppError('Exam not found', 404);
  }

  return exam;
};

// Update an Exam
export const updateExam = async (id, examData) => {
  const exam = await Exam.findById(id);
  if (!exam) throw new AppError('Exam not found', 404);

  const merged = { ...exam.toObject(), ...examData };

  // 1) Verify entities exist
  const roomObj = await Room.findById(merged.room);
  if (!roomObj) throw new AppError('Selected room does not exist', 404);

  // 2) Verify room capacity limits
  if (merged.numberOfStudents > roomObj.capacity) {
    throw new AppError(`Student count (${merged.numberOfStudents}) exceeds room capacity (${roomObj.capacity})`, 400);
  }

  // 3) Verify overlap conflicts
  const conflict = await checkTimeConflict(merged.room, merged.date, merged.startTime, merged.endTime, id);
  if (conflict) {
    throw new AppError(`Scheduling conflict: Room is already booked for "${conflict.name}" from ${conflict.startTime} to ${conflict.endTime}`, 400);
  }

  // 4) Determine invigilators threshold
  const requiresTwoInvigilators = merged.numberOfStudents >= 40 || roomObj.capacity >= 60 || roomObj.isLargeRoom;

  Object.keys(examData).forEach((key) => {
    if (examData[key] !== undefined) {
      exam[key] = examData[key];
    }
  });
  
  exam.requiresTwoInvigilators = requiresTwoInvigilators;

  return await exam.save();
};

// Delete/Cancel an Exam
export const deleteExam = async (id) => {
  const exam = await Exam.findById(id);
  if (!exam) {
    throw new AppError('Exam not found', 404);
  }

  return await Exam.findByIdAndDelete(id);
};

// Import Exams Timetable via CSV
export const importExamsCSV = async (filePath) => {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '');

    if (lines.length <= 1) {
      throw new AppError('CSV file is empty or only contains headers', 400);
    }

    const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());

    const examsToInsert = [];
    const report = {
      total: lines.length - 1,
      success: 0,
      failed: 0,
      records: []
    };

    // Load active DB dependencies to resolve codes
    const rooms = await Room.find({});
    const departments = await Department.find({});
    const subjects = await Subject.find({});

    const roomMap = {};
    rooms.forEach(r => { roomMap[r.roomNumber.toUpperCase()] = r; });

    const deptMap = {};
    departments.forEach(d => { deptMap[d.code.toUpperCase()] = d._id; });

    const subjMap = {};
    subjects.forEach(s => { subjMap[s.code.toUpperCase()] = s._id; });

    // Parse each row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const row = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.replace(/^"|"$/g, '').trim());

      const rowData = {};
      headers.forEach((header, index) => {
        rowData[header] = row[index];
      });

      const { name, subjectCode, departmentCode, semester, date, session, startTime, endTime, roomNumber, numberOfStudents } = rowData;

      const recordLogs = {
        rowNumber: i + 1,
        examName: name || 'N/A',
        success: false,
        errors: []
      };

      // 1) General field checks
      if (!name) recordLogs.errors.push('Exam name is required');
      if (!subjectCode) recordLogs.errors.push('Subject code is required');
      if (!departmentCode) recordLogs.errors.push('Department code is required');
      if (!semester) recordLogs.errors.push('Semester is required');
      if (!date) recordLogs.errors.push('Date is required');
      if (!session) recordLogs.errors.push('Session is required');
      if (!startTime) recordLogs.errors.push('Start time is required');
      if (!endTime) recordLogs.errors.push('End time is required');
      if (!roomNumber) recordLogs.errors.push('Room number is required');
      if (!numberOfStudents) recordLogs.errors.push('Student size is required');

      if (recordLogs.errors.length > 0) {
        report.failed++;
        report.records.push(recordLogs);
        continue;
      }

      // 2) Validate DB dependencies mapping
      const deptId = deptMap[departmentCode.toUpperCase()];
      if (!deptId) recordLogs.errors.push(`Department code "${departmentCode}" could not be resolved`);

      const subjId = subjMap[subjectCode.toUpperCase()];
      if (!subjId) recordLogs.errors.push(`Subject code "${subjectCode}" could not be resolved`);

      const roomObj = roomMap[roomNumber.toUpperCase()];
      if (!roomObj) {
        recordLogs.errors.push(`Room number "${roomNumber}" could not be resolved`);
      }

      if (recordLogs.errors.length > 0) {
        report.failed++;
        report.records.push(recordLogs);
        continue;
      }

      // 3) Validate capacity bounds
      const studentsCount = parseInt(numberOfStudents, 10);
      if (studentsCount > roomObj.capacity) {
        recordLogs.errors.push(`Student count (${studentsCount}) exceeds Room capacity (${roomObj.capacity})`);
      }

      // 4) Check for overlaps in database
      const dbOverlap = await checkTimeConflict(roomObj._id, date, startTime, endTime);
      if (dbOverlap) {
        recordLogs.errors.push(`Database conflict: Room already booked for "${dbOverlap.name}" (${dbOverlap.startTime}-${dbOverlap.endTime})`);
      }

      // 5) Check for overlaps locally in the batch to insert
      const batchOverlap = examsToInsert.some(e => {
        if (e.room.toString() === roomObj._id.toString() && e.date === date) {
          const s1 = timeToMinutes(e.startTime);
          const e1 = timeToMinutes(e.endTime);
          const s2 = timeToMinutes(startTime);
          const e2 = timeToMinutes(endTime);
          return s2 < e1 && s1 < e2;
        }
        return false;
      });

      if (batchOverlap) {
        recordLogs.errors.push('Local overlap conflict: Another exam in this upload batch is already scheduled in this room at this time.');
      }

      if (recordLogs.errors.length > 0) {
        report.failed++;
        report.records.push(recordLogs);
        continue;
      }

      // Success
      recordLogs.success = true;
      report.success++;
      report.records.push(recordLogs);

      const requiresTwo = studentsCount >= 40 || roomObj.capacity >= 60 || roomObj.isLargeRoom;

      examsToInsert.push({
        name,
        subject: subjId,
        department: deptId,
        semester,
        date: new Date(date),
        session,
        startTime,
        endTime,
        room: roomObj._id,
        numberOfStudents: studentsCount,
        requiresTwoInvigilators: requiresTwo,
        status: 'Scheduled'
      });
    }

    // Bulk insert
    if (examsToInsert.length > 0) {
      await Exam.insertMany(examsToInsert);
    }

    return report;
  } catch (error) {
    logger.error(`CSV Timetable import failed: ${error.message}`);
    throw error instanceof AppError ? error : new AppError(`Failed to parse CSV: ${error.message}`, 400);
  } finally {
    // Delete file
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      logger.error(`Error deleting uploaded CSV: ${err.message}`);
    }
  }
};
