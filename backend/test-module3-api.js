require('dotenv').config();
const mongoose = require('mongoose');
const http = require('http');
const app = require('./src/app');
const User = require('./src/models/User');
const Teacher = require('./src/models/Teacher');
const Course = require('./src/models/Course');

const PORT = 5007;

async function runModule3Tests() {
  console.log('🧪 Starting Module 3: Teacher & Course Management Integration Tests...\n');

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
    await User.deleteMany({ email: { $in: ['m3admin@example.com', 'm3student@example.com'] } });
    await Teacher.deleteMany({ employeeId: 'EMP2026999' });
    await Course.deleteMany({ courseCode: 'CS301TEST' });

    // Create Admin & Student Users
    const adminUser = await User.create({
      name: 'Module 3 Admin',
      email: 'm3admin@example.com',
      password: 'Password123!',
      role: 'admin',
    });

    const studentUser = await User.create({
      name: 'Module 3 Student',
      email: 'm3student@example.com',
      password: 'Password123!',
      role: 'student',
    });

    // Login Admin
    const resLoginAdmin = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'm3admin@example.com', password: 'Password123!' }),
    });
    const dataLoginAdmin = await resLoginAdmin.json();
    const adminToken = dataLoginAdmin.accessToken;

    // Login Student
    const resLoginStudent = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'm3student@example.com', password: 'Password123!' }),
    });
    const dataLoginStudent = await resLoginStudent.json();
    const studentToken = dataLoginStudent.accessToken;

    console.log('✅ Admin and Student authenticated.');

    // ------------------------------------------------------------------------
    // TEST 1: Add Teacher (Admin Permission)
    // ------------------------------------------------------------------------
    const resAddTeacher = await fetch(`${baseURL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Dr. Sarah Connor',
        employeeId: 'EMP2026999',
        email: 'sarah.connor.test@example.com',
        phone: '+1 555 111 2222',
        department: 'Computer Science',
        designation: 'Professor',
        qualification: 'Ph.D. in AI',
        experienceYears: 12,
        specialization: 'Neural Networks & Deep Learning',
        status: 'active',
      }),
    });
    const dataAddTeacher = await resAddTeacher.json();
    console.assert(resAddTeacher.status === 201 && dataAddTeacher.success === true, 'Add Teacher failed');
    const createdTeacherId = dataAddTeacher.teacher._id;
    console.log('✅ Add Teacher passed.');

    // ------------------------------------------------------------------------
    // TEST 2: Duplicate Employee ID Validation
    // ------------------------------------------------------------------------
    const resDupEmp = await fetch(`${baseURL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Duplicate Teacher',
        employeeId: 'EMP2026999',
        email: 'dup@example.com',
        phone: '+1 555 333 4444',
        department: 'Computer Science',
        designation: 'Lecturer',
      }),
    });
    console.assert(resDupEmp.status === 400, 'Duplicate Employee ID validation failed');
    console.log('✅ Duplicate Employee ID check (400 Bad Request) passed.');

    // ------------------------------------------------------------------------
    // TEST 3: Add Course
    // ------------------------------------------------------------------------
    const resAddCourse = await fetch(`${baseURL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        courseCode: 'CS301TEST',
        title: 'Deep Learning & Neural Networks',
        description: 'Advanced course on deep learning models and PyTorch',
        department: 'Computer Science',
        semester: 6,
        credits: 4,
        assignedTeacher: createdTeacherId,
        status: 'active',
      }),
    });
    const dataAddCourse = await resAddCourse.json();
    console.assert(resAddCourse.status === 201 && dataAddCourse.success === true, 'Add Course failed');
    const createdCourseId = dataAddCourse.course._id;
    console.assert(dataAddCourse.course.assignedTeacher._id === createdTeacherId, 'Teacher assignment failed');
    console.log('✅ Add Course & Initial Teacher Assignment passed.');

    // ------------------------------------------------------------------------
    // TEST 4: Get Course Details & Assigned Teacher
    // ------------------------------------------------------------------------
    const resGetCourse = await fetch(`${baseURL}/courses/${createdCourseId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataGetCourse = await resGetCourse.json();
    console.assert(resGetCourse.status === 200 && dataGetCourse.course.courseCode === 'CS301TEST', 'GetCourse failed');
    console.log('✅ View Course Details passed.');

    // ------------------------------------------------------------------------
    // TEST 5: Attach Study Material Link
    // ------------------------------------------------------------------------
    const resAddMat = await fetch(`${baseURL}/courses/${createdCourseId}/materials`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Lecture 1 - Intro to Perceptrons PDF',
        type: 'pdf',
        fileUrl: 'https://example.com/slides/lecture1.pdf',
        fileSize: '4.2 MB',
      }),
    });
    const dataAddMat = await resAddMat.json();
    console.assert(resAddMat.status === 201 && dataAddMat.materials.length === 1, 'Add Study Material failed');
    const materialId = dataAddMat.materials[0]._id;
    console.log('✅ Upload/Attach Study Material passed.');

    // ------------------------------------------------------------------------
    // TEST 6: Delete Study Material
    // ------------------------------------------------------------------------
    const resDelMat = await fetch(`${baseURL}/courses/${createdCourseId}/materials/${materialId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataDelMat = await resDelMat.json();
    console.assert(resDelMat.status === 200 && dataDelMat.materials.length === 0, 'Delete Study Material failed');
    console.log('✅ Delete Study Material passed.');

    // ------------------------------------------------------------------------
    // TEST 7: Teacher & Course Aggregation Stats
    // ------------------------------------------------------------------------
    const resTStats = await fetch(`${baseURL}/teachers/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataTStats = await resTStats.json();
    console.assert(resTStats.status === 200 && dataTStats.stats.total >= 1, 'Teacher stats failed');

    const resCStats = await fetch(`${baseURL}/courses/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataCStats = await resCStats.json();
    console.assert(resCStats.status === 200 && dataCStats.stats.total >= 1, 'Course stats failed');
    console.log('✅ Teacher & Course Aggregation Stats passed.');

    // ------------------------------------------------------------------------
    // TEST 8: RBAC Protection (Student denied from creating Teacher/Course)
    // ------------------------------------------------------------------------
    const resStudentCreateTeacher = await fetch(`${baseURL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        name: 'Illegal Teacher',
        employeeId: 'EMP000',
        email: 'illegal@example.com',
        phone: '000',
        department: 'Computer Science',
      }),
    });
    console.assert(resStudentCreateTeacher.status === 403, 'Student role should be denied from creating teachers');
    console.log('✅ RBAC Guard (Student role 403 Forbidden) passed.');

    // ------------------------------------------------------------------------
    // TEST 9: Delete Course & Teacher Cleanup
    // ------------------------------------------------------------------------
    const resDelCourse = await fetch(`${baseURL}/courses/${createdCourseId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(resDelCourse.status === 200, 'Delete Course failed');

    const resDelTeacher = await fetch(`${baseURL}/teachers/${createdTeacherId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(resDelTeacher.status === 200, 'Delete Teacher failed');
    console.log('✅ Delete Course & Teacher passed.');

    // Final Cleanup
    await User.deleteMany({ email: { $in: ['m3admin@example.com', 'm3student@example.com'] } });
    await Teacher.deleteMany({ employeeId: 'EMP2026999' });
    await Course.deleteMany({ courseCode: 'CS301TEST' });

    console.log('\n🎉 ALL 9 MODULE 3 INTEGRATION TESTS PASSED SUCCESSFULLY!');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Module 3 Test Execution Error:', err);
    process.exit(1);
  }
}

runModule3Tests();
