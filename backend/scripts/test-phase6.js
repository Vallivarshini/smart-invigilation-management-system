import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Teacher } from '../models/teacher.model.js';
import { Department } from '../models/department.model.js';
import { Room } from '../models/room.model.js';
import { Subject } from '../models/subject.model.js';
import { Exam } from '../models/exam.model.js';
import { Assignment } from '../models/assignment.model.js';
import { Leave } from '../models/leave.model.js';
import * as leaveService from '../services/leave.service.js';

dotenv.config();

const runTests = async () => {
  console.log('Starting Phase 6 Integration Tests...');
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/smart-invigilation');
    console.log('Connected to Database.');

    // 1) Set up clean test metadata dependencies
    console.log('Setting up test metadata...');
    let dept = await Department.findOne({ code: 'TESTD' });
    if (!dept) dept = await Department.create({ code: 'TESTD', name: 'Test Dept' });

    let subject = await Subject.findOne({ code: 'TESTS' });
    if (!subject) subject = await Subject.create({ code: 'TESTS', name: 'Test Subj', departmentId: dept._id });

    let room = await Room.findOne({ roomNumber: 'TESTR' });
    if (!room) room = await Room.create({ roomNumber: 'TESTR', blockName: 'Test Block', floor: 1, capacity: 30 });

    // Create test teacher profile
    let teacher = await Teacher.findOne({ employeeId: 'TESTT' });
    if (teacher) {
      await Teacher.deleteOne({ _id: teacher._id });
    }
    teacher = await Teacher.create({
      employeeId: 'TESTT',
      name: 'Test Teacher',
      email: 'testt@smartinvigilation.com',
      phone: '+919999999999',
      department: dept._id,
      designation: 'Professor',
      subjects: [subject._id],
      maxDuties: 5,
      preferredTimeSlot: 'Morning',
      experience: 10,
      status: 'Active'
    });
    console.log(`Created teacher profile: ${teacher.name} (${teacher.employeeId})`);

    // Create test exam
    const testDate = new Date('2026-07-10');
    let exam = await Exam.findOne({ name: 'TESTEXAM' });
    if (exam) await Exam.deleteOne({ _id: exam._id });
    exam = await Exam.create({
      name: 'TESTEXAM',
      subject: subject._id,
      department: dept._id,
      semester: 'V',
      date: testDate,
      session: 'Morning',
      startTime: '09:30',
      endTime: '12:30',
      room: room._id,
      numberOfStudents: 20
    });
    console.log(`Created test exam: ${exam.name}`);

    // Assign the teacher to this exam
    await Assignment.deleteMany({ teacher: teacher._id });
    const assignment = await Assignment.create({
      teacher: teacher._id,
      exam: exam._id,
      room: room._id,
      date: testDate,
      session: 'Morning',
      status: 'Assigned'
    });
    console.log(`Created test assignment for teacher ${teacher.employeeId} on ${testDate.toISOString().split('T')[0]}`);

    // 2) Apply for Leave (simulate controller using service)
    const mockUser = { email: 'testt@smartinvigilation.com', role: 'Teacher' };
    const leaveData = {
      startDate: new Date('2026-07-09'),
      endDate: new Date('2026-07-11'),
      reason: 'Sick leave test'
    };
    
    let leave = await leaveService.applyForLeave(mockUser, leaveData);
    console.log(`Applied for leave: Request ID ${leave._id} (Status: ${leave.status})`);

    // 3) Check Conflicts before approving
    console.log('Running conflict audits before approval...');
    const conflicts = await leaveService.checkLeaveConflicts(teacher._id, leaveData.startDate, leaveData.endDate);
    
    console.log(`Conflict check returned ${conflicts.length} entries.`);
    if (conflicts.length === 1 && conflicts[0].examName === 'TESTEXAM') {
      console.log('✔️ Test Pass: Correctly detected assignment conflict.');
    } else {
      console.error('❌ Test Fail: Incorrect conflict detection list:', conflicts);
      process.exit(1);
    }

    // 4) Approve leave and verify dates synchronization
    console.log('Approving leave request...');
    const result = await leaveService.updateLeaveStatus(leave._id, 'Approved', 'Approved by test script');
    
    // Check if Teacher leaveDates includes the range
    const updatedTeacher = await Teacher.findById(teacher._id);
    const hasSync = updatedTeacher.leaveDates.some(d => d.toISOString().split('T')[0] === '2026-07-10');
    
    if (hasSync && result.conflicts.length === 1) {
      console.log('✔️ Test Pass: leaveDates array successfully synchronized in Teacher record.');
    } else {
      console.error('❌ Test Fail: Synchronization checks or conflicts mismatch.');
      process.exit(1);
    }

    // Clean up test documents
    console.log('Cleaning up test data...');
    await Leave.deleteOne({ _id: leave._id });
    await Assignment.deleteOne({ _id: assignment._id });
    await Exam.deleteOne({ _id: exam._id });
    await Teacher.deleteOne({ _id: teacher._id });
    await Room.deleteOne({ _id: room._id });
    await Subject.deleteOne({ _id: subject._id });
    await Department.deleteOne({ _id: dept._id });

    console.log('All Integration Tests Passed Successfully! 🎉');
    process.exit(0);
  } catch (err) {
    console.error('Error executing integration tests:', err.message);
    process.exit(1);
  }
};

runTests();
