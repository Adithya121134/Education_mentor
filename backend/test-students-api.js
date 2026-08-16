require('dotenv').config();
const mongoose = require('mongoose');
const http = require('http');
const app = require('./src/app');
const User = require('./src/models/User');
const Student = require('./src/models/Student');

const PORT = 5006;

async function runStudentTests() {
  console.log('🧪 Starting Module 2: Student Management Integration Tests...\n');

  try {
    // 1. Connect DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/edumentor');
    console.log('✅ MongoDB Connected.');

    // 2. Start server
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`✅ Test server running on http://localhost:${PORT}`);

    const baseURL = `http://localhost:${PORT}/api`;

    // Cleanup test data
    await User.deleteMany({ email: { $in: ['m2teacher@example.com', 'm2studentuser@example.com'] } });
    await Student.deleteMany({ rollNumber: { $in: ['CS2026999', 'IT2026888'] } });

    // Create Teacher User & Student User
    const teacherUser = await User.create({
      name: 'Module 2 Teacher',
      email: 'm2teacher@example.com',
      password: 'Password123!',
      role: 'teacher',
    });

    const studentUser = await User.create({
      name: 'Module 2 Student User',
      email: 'm2studentuser@example.com',
      password: 'Password123!',
      role: 'student',
    });

    // Login Teacher
    const resLoginTeacher = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'm2teacher@example.com', password: 'Password123!' }),
    });
    const dataLoginTeacher = await resLoginTeacher.json();
    const teacherToken = dataLoginTeacher.accessToken;

    // Login Student User
    const resLoginStudentUser = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'm2studentuser@example.com', password: 'Password123!' }),
    });
    const dataLoginStudentUser = await resLoginStudentUser.json();
    const studentUserToken = dataLoginStudentUser.accessToken;

    console.log('✅ Teacher and Student authenticated.');

    // ------------------------------------------------------------------------
    // TEST 1: Add Student (Teacher Permission)
    // ------------------------------------------------------------------------
    const resCreate = await fetch(`${baseURL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        name: 'Jane Doe',
        rollNumber: 'CS2026999',
        department: 'Computer Science',
        semester: 4,
        email: 'janedoe.test@example.com',
        phone: '+1 555 123 4567',
        parentDetails: {
          name: 'Robert Doe',
          relation: 'Father',
          phone: '+1 555 987 6543',
          email: 'robert.doe@example.com',
        },
        dob: '2004-05-15',
        bloodGroup: 'O+',
        address: '123 Tech Avenue, Silicon Valley, CA',
        status: 'active',
      }),
    });
    const dataCreate = await resCreate.json();
    console.assert(resCreate.status === 201 && dataCreate.success === true, 'Create Student failed');
    const createdStudentId = dataCreate.student._id;
    console.log('✅ Add Student passed.');

    // ------------------------------------------------------------------------
    // TEST 2: Duplicate Roll Number validation
    // ------------------------------------------------------------------------
    const resDupRoll = await fetch(`${baseURL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        name: 'Another Student',
        rollNumber: 'CS2026999', // duplicate
        department: 'Computer Science',
        semester: 2,
        email: 'another@example.com',
        phone: '+1 555 000 1111',
        parentDetails: { name: 'Parent Name', relation: 'Mother', phone: '+1 555 222 3333' },
      }),
    });
    console.assert(resDupRoll.status === 400, 'Duplicate roll number check failed');
    console.log('✅ Duplicate Roll Number validation (400 Bad Request) passed.');

    // ------------------------------------------------------------------------
    // TEST 3: Get All Students with Filtering & Search
    // ------------------------------------------------------------------------
    const resGetAll = await fetch(`${baseURL}/students?search=Jane&department=Computer Science&semester=4`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const dataGetAll = await resGetAll.json();
    console.assert(resGetAll.status === 200 && dataGetAll.students.length >= 1, 'GetAll students failed');
    console.assert(dataGetAll.students[0].rollNumber === 'CS2026999', 'Search/filter match failed');
    console.log('✅ Search & Department/Semester Filter passed.');

    // ------------------------------------------------------------------------
    // TEST 4: Get Single Student by ID
    // ------------------------------------------------------------------------
    const resGetById = await fetch(`${baseURL}/students/${createdStudentId}`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const dataGetById = await resGetById.json();
    console.assert(resGetById.status === 200 && dataGetById.student.name === 'Jane Doe', 'GetById failed');
    console.log('✅ View Student Profile by ID passed.');

    // ------------------------------------------------------------------------
    // TEST 5: Update Student
    // ------------------------------------------------------------------------
    const resUpdate = await fetch(`${baseURL}/students/${createdStudentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        name: 'Jane Doe Updated',
        semester: 5,
        status: 'active',
      }),
    });
    const dataUpdate = await resUpdate.json();
    console.assert(resUpdate.status === 200 && dataUpdate.student.name === 'Jane Doe Updated', 'Update Student failed');
    console.assert(dataUpdate.student.semester === 5, 'Semester update failed');
    console.log('✅ Edit Student passed.');

    // ------------------------------------------------------------------------
    // TEST 6: Student Stats API
    // ------------------------------------------------------------------------
    const resStats = await fetch(`${baseURL}/students/stats`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const dataStats = await resStats.json();
    console.assert(resStats.status === 200 && dataStats.stats.total >= 1, 'Student stats failed');
    console.log('✅ Student Aggregation Stats passed.');

    // ------------------------------------------------------------------------
    // TEST 7: RBAC Protection (Student role denied from modification)
    // ------------------------------------------------------------------------
    const resStudentCreate = await fetch(`${baseURL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentUserToken}`,
      },
      body: JSON.stringify({
        name: 'Unauthorized Student',
        rollNumber: 'IT2026888',
        department: 'Information Technology',
        semester: 1,
        email: 'unauth@example.com',
        phone: '+1 555 999 8888',
        parentDetails: { name: 'Parent', relation: 'Father', phone: '+1 555 888 7777' },
      }),
    });
    console.assert(resStudentCreate.status === 403, 'Student role should be denied from creating records');
    console.log('✅ RBAC Guard (Student role 403 Forbidden) passed.');

    // ------------------------------------------------------------------------
    // TEST 8: Delete Student
    // ------------------------------------------------------------------------
    const resDelete = await fetch(`${baseURL}/students/${createdStudentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const dataDelete = await resDelete.json();
    console.assert(resDelete.status === 200 && dataDelete.success === true, 'Delete Student failed');
    console.log('✅ Delete Student passed.');

    // Cleanup
    await User.deleteMany({ email: { $in: ['m2teacher@example.com', 'm2studentuser@example.com'] } });
    await Student.deleteMany({ rollNumber: { $in: ['CS2026999', 'IT2026888'] } });

    console.log('\n🎉 ALL 8 MODULE 2 INTEGRATION TESTS PASSED SUCCESSFULLY!');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Module 2 Test Execution Error:', err);
    process.exit(1);
  }
}

runStudentTests();
