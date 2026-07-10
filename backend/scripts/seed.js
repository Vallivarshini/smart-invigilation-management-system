import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { User } from '../models/user.model.js';
import { Department } from '../models/department.model.js';
import { Subject } from '../models/subject.model.js';
import { Teacher } from '../models/teacher.model.js';
import { Room } from '../models/room.model.js';
import { ROLES, USER_STATUS } from '../utilities/constants.js';

dotenv.config();

const seedUsers = [
  {
    name: 'System Admin',
    email: 'admin@smartinvigilation.com',
    password: 'admin123',
    role: ROLES.ADMIN,
    status: USER_STATUS.ACTIVE
  },
  {
    name: 'Department Head',
    email: 'hod@smartinvigilation.com',
    password: 'hod123',
    role: ROLES.HOD,
    status: USER_STATUS.ACTIVE
  },
  {
    name: 'John Doe',
    email: 'teacher1@smartinvigilation.com',
    password: 'teacher123',
    role: ROLES.TEACHER,
    status: USER_STATUS.ACTIVE
  },
  {
    name: 'Jane Smith',
    email: 'teacher2@smartinvigilation.com',
    password: 'teacher123',
    role: ROLES.TEACHER,
    status: USER_STATUS.ACTIVE
  }
];

const seedDepartments = [
  { name: 'Computer Science', code: 'CS' },
  { name: 'Information Technology', code: 'IT' },
  { name: 'Electronics and Communication', code: 'ECE' },
  { name: 'Electrical and Electronics', code: 'EEE' }
];

const seedDB = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to Database. Clearing collections...');

    // Clear all collections
    await User.deleteMany({});
    await Department.deleteMany({});
    await Subject.deleteMany({});
    await Teacher.deleteMany({});
    await Room.deleteMany({});
    console.log('Cleared existing users, departments, subjects, teachers, and rooms.');

    // 1) Seed Departments
    console.log('Seeding departments...');
    const createdDepts = await Department.insertMany(seedDepartments);
    console.log(`Seeded ${createdDepts.length} departments.`);

    const csDept = createdDepts.find(d => d.code === 'CS');
    const itDept = createdDepts.find(d => d.code === 'IT');
    const eceDept = createdDepts.find(d => d.code === 'ECE');

    // 2) Seed Subjects
    console.log('Seeding subjects...');
    const seedSubjects = [
      { code: 'CS101', name: 'Computer Programming', departmentId: csDept._id },
      { code: 'CS102', name: 'Data Structures & Algorithms', departmentId: csDept._id },
      { code: 'IT101', name: 'Web Technologies', departmentId: itDept._id },
      { code: 'EC101', name: 'Digital Electronics', departmentId: eceDept._id }
    ];
    const createdSubjects = await Subject.insertMany(seedSubjects);
    console.log(`Seeded ${createdSubjects.length} subjects.`);

    const cs101Subj = createdSubjects.find(s => s.code === 'CS101');
    const cs102Subj = createdSubjects.find(s => s.code === 'CS102');
    const ec101Subj = createdSubjects.find(s => s.code === 'EC101');

    // 3) Seed Users (Hashed via Mongoose hook)
console.log("========== USER SEED START ==========");

for (const u of seedUsers) {
  console.log("Trying to create:", u.email);

  try {
    const user = await User.create(u);
    console.log("✅ Created:", user.email);
  } catch (err) {
    console.log("❌ Failed:", u.email);
    console.error(err);
  }
}

console.log("========== USER SEED END ==========");
    // 4) Seed Teachers
    console.log('Seeding teacher profiles...');
    const seedTeachers = [
      {
        employeeId: 'T1001',
        name: 'John Doe',
        email: 'teacher1@smartinvigilation.com',
        phone: '+919876543210',
        department: csDept._id,
        designation: 'Assistant Professor',
        subjects: [cs101Subj._id, cs102Subj._id],
        maxDuties: 6,
        currentDutyCount: 0,
        availabilityStatus: 'Available',
        leaveDates: [],
        preferredTimeSlot: 'Morning',
        experience: 5,
        status: 'Active'
      },
      {
        employeeId: 'T1002',
        name: 'Jane Smith',
        email: 'teacher2@smartinvigilation.com',
        phone: '+919988776655',
        department: eceDept._id,
        designation: 'Associate Professor',
        subjects: [ec101Subj._id],
        maxDuties: 4,
        currentDutyCount: 0,
        availabilityStatus: 'Available',
        leaveDates: [],
        preferredTimeSlot: 'Afternoon',
        experience: 8,
        status: 'Active'
      }
    ];

    for (const t of seedTeachers) {
      await Teacher.create(t);
      console.log(`Seeded teacher profile: ${t.name} (${t.employeeId})`);
    }

    // 5) Seed Rooms
    console.log('Seeding rooms...');
    const seedRooms = [
      { roomNumber: 'LH-101', blockName: 'Main Block', floor: 1, capacity: 30, status: 'Active' },
      { roomNumber: 'LH-201', blockName: 'Science Block', floor: 2, capacity: 45, status: 'Active' },
      { roomNumber: 'AUD-01', blockName: 'Auditorium Block', floor: 0, capacity: 120, status: 'Active' },
      { roomNumber: 'SEM-02', blockName: 'IT Block', floor: 1, capacity: 60, status: 'Active' }
    ];

    for (const r of seedRooms) {
      await Room.create(r);
      console.log(`Seeded room: ${r.roomNumber} (capacity: ${r.capacity})`);
    }

    console.log('Database seeded successfully! 🌱');
    process.exit(0);
  } catch (error) {
  console.error("Error seeding database:", error.message);
}

};

seedDB();
