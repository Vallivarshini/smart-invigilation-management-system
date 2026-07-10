import { Assignment } from '../models/assignment.model.js';
import { Teacher } from '../models/teacher.model.js';
import { Exam } from '../models/exam.model.js';
import { AppError } from '../utilities/appError.js';
import { logger } from '../utilities/logger.js';

// Helper to normalize Date to YYYY-MM-DD string
const normalizeDateStr = (dateVal) => {
  const d = new Date(dateVal);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  return `${year}-${month}-${day}`;
};

// Automatic scheduling algorithm engine
export const generateAutomaticSchedule = async () => {
  // 1) Wipe out previous upcoming assignments to regenerate schedule
  await Assignment.deleteMany({});
  
  // 2) Fetch all active teacher profiles
  const teachers = await Teacher.find({ isDeleted: false, status: 'Active' });
  if (teachers.length === 0) {
    throw new AppError('No active teachers found in database to schedule duties.', 400);
  }

  // 3) Fetch all scheduled exams, ordered by date and session
  const exams = await Exam.find({ status: 'Scheduled' }).populate('room').sort({ date: 1, session: 1 });
  if (exams.length === 0) {
    throw new AppError('No scheduled exams found to allocate duties.', 400);
  }

  // 4) In-memory trackers
  const workloads = {}; // teacherId -> current assigned duties count
  teachers.forEach(t => { workloads[t._id.toString()] = 0; });

  const sessionAssignments = {}; // date_session -> Set(teacherIds)
  const assignmentsToCreate = [];
  const warnings = [];

  // 5) Iterate through exams to allocate teachers
  for (const exam of exams) {
    const examDateStr = normalizeDateStr(exam.date);
    const sessionKey = `${examDateStr}_${exam.session}`;
    
    if (!sessionAssignments[sessionKey]) {
      sessionAssignments[sessionKey] = new Set();
    }

    const assignedInSession = sessionAssignments[sessionKey];

    // Helper to filter and sort eligible teachers
    const getEligibleTeachers = () => {
      return teachers.filter(t => {
        const tId = t._id.toString();

        // Rule 1: A teacher cannot have two duties in the same session
        if (assignedInSession.has(tId)) return false;

        // Rule 2: A teacher must not be on leave
        const leaveDatesStr = (t.leaveDates || []).map(ld => normalizeDateStr(ld));
        if (leaveDatesStr.includes(examDateStr)) return false;

        // Rule 3: Teacher must be marked Available
        if (t.availabilityStatus !== 'Available') return false;

        // Rule 4: Must not exceed maximum duty limits
        const currentWorkload = workloads[tId] || 0;
        if (currentWorkload >= t.maxDuties) return false;

        return true;
      });
    };

    const sortTeachers = (eligibleList) => {
      return eligibleList.sort((a, b) => {
        const idA = a._id.toString();
        const idB = b._id.toString();

        const wlA = workloads[idA] || 0;
        const wlB = workloads[idB] || 0;

        // Sort condition 1: Lowest workload first
        if (wlA !== wlB) {
          return wlA - wlB;
        }

        // Sort condition 2: Preferred session matches exam session
        const prefA = a.preferredTimeSlot === exam.session ? 1 : 0;
        const prefB = b.preferredTimeSlot === exam.session ? 1 : 0;
        if (prefA !== prefB) {
          return prefB - prefA; //Prioritize preferred match first (1 before 0)
        }

        // Sort condition 3: Alphabetical sort by Employee ID
        return a.employeeId.localeCompare(b.employeeId);
      });
    };

    // Allocate first invigilator
    let eligible = getEligibleTeachers();
    if (eligible.length === 0) {
      warnings.push(`Conflict: No eligible invigilator available for "${exam.name}" on ${examDateStr} (${exam.session}).`);
      continue;
    }

    let sorted = sortTeachers(eligible);
    const firstTeacher = sorted[0];
    const firstTeacherId = firstTeacher._id.toString();

    // Assign first teacher
    assignmentsToCreate.push({
      teacher: firstTeacher._id,
      exam: exam._id,
      room: exam.room._id,
      date: exam.date,
      session: exam.session,
      status: 'Assigned'
    });

    assignedInSession.add(firstTeacherId);
    workloads[firstTeacherId] = (workloads[firstTeacherId] || 0) + 1;

    // Allocate second invigilator if required
    if (exam.requiresTwoInvigilators) {
      eligible = getEligibleTeachers(); // Re-filter since first teacher is now in assignedInSession
      if (eligible.length === 0) {
        warnings.push(`Conflict: Second invigilator slot remains empty for large room exam "${exam.name}" on ${examDateStr} (${exam.session}) due to lack of eligible staff.`);
        continue;
      }

      sorted = sortTeachers(eligible);
      const secondTeacher = sorted[0];
      const secondTeacherId = secondTeacher._id.toString();

      // Assign second teacher
      assignmentsToCreate.push({
        teacher: secondTeacher._id,
        exam: exam._id,
        room: exam.room._id,
        date: exam.date,
        session: exam.session,
        status: 'Assigned'
      });

      assignedInSession.add(secondTeacherId);
      workloads[secondTeacherId] = (workloads[secondTeacherId] || 0) + 1;
    }
  }

  // 6) Save assignments in database
  if (assignmentsToCreate.length > 0) {
    await Assignment.insertMany(assignmentsToCreate);
  }

  // 7) Sync workloads back to Teacher collections (currentDutyCount)
  for (const t of teachers) {
    t.currentDutyCount = workloads[t._id.toString()] || 0;
    await t.save();
  }

  return {
    successCount: assignmentsToCreate.length,
    warnings
  };
};

// Fetch assignments list (with filters)
export const getAssignments = async (queryParams = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    teacher,
    date,
    session
  } = queryParams;

  const query = {};

  if (teacher) query.teacher = teacher;
  if (session) query.session = session;
  if (date) query.date = new Date(date);

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  // Since teachers populate is deep, we run search filter processing in DB or post-fetch
  // To keep it simple and performant, we can search directly or support simple teacher filtering
  const assignments = await Assignment.find(query)
    .populate({
      path: 'teacher',
      match: search ? { name: new RegExp(search, 'i') } : {}
    })
    .populate({
      path: 'exam',
      populate: { path: 'subject' }
    })
    .populate('room')
    .sort({ date: 1, session: 1 });

  // Filter out assignments where teacher didn't match search filter
  const filteredAssignments = assignments.filter(a => a.teacher !== null);

  const paginated = filteredAssignments.slice(skip, skip + limitNum);
  const totalCount = filteredAssignments.length;
  const totalPages = Math.ceil(totalCount / limitNum);

  return {
    assignments: paginated,
    totalCount,
    totalPages,
    currentPage: pageNum,
    limit: limitNum
  };
};
