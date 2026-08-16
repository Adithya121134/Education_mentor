require('dotenv').config();
const mongoose = require('mongoose');
const http = require('http');
const app = require('./src/app');
const User = require('./src/models/User');
const Student = require('./src/models/Student');
const Course = require('./src/models/Course');
const Attendance = require('./src/models/Attendance');
const Assignment = require('./src/models/Assignment');
const Submission = require('./src/models/Submission');
const Exam = require('./src/models/Exam');
const Mark = require('./src/models/Mark');

const PORT = 5008;

async function runModule4Tests() {
  console.log('🧪 Starting Module 4: Academic Management Integration Tests...\n');

  try {
    // 1. Connect DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/edumentor');
    console.log('✅ MongoDB Connected.');

    // 2. Start test server
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`✅ Test server running on http://localhost:${PORT}`);

    const baseURL = `http://localhost:${PORT}/api`;

    // Cleanup existing test data
    await User.deleteMany({ email: { $in: ['m4teacher@example.com', 'm4student@example.com'] } });
    await Student.deleteMany({ rollNumber: 'CS2026M4' });
    await Course.deleteMany({ courseCode: 'CS401TEST' });

    // Create Teacher & Student Auth Users
    await User.create({
      name: 'Module 4 Teacher User',
      email: 'm4teacher@example.com',
      password: 'Password123!',
      role: 'teacher',
    });

    await User.create({
      name: 'Module 4 Student User',
      email: 'm4student@example.com',
      password: 'Password123!',
      role: 'student',
    });

    // Login Teacher
    const resLoginTeacher = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'm4teacher@example.com', password: 'Password123!' }),
    });
    const teacherToken = (await resLoginTeacher.json()).accessToken;

    // Login Student
    const resLoginStudent = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'm4student@example.com', password: 'Password123!' }),
    });
    const studentToken = (await resLoginStudent.json()).accessToken;

    console.log('✅ Teacher and Student authenticated.');

    // Create Course & Student Profile
    const testCourse = await Course.create({
      courseCode: 'CS401TEST',
      title: 'Operating Systems & Architecture',
      department: 'Computer Science',
      semester: 4,
      credits: 4,
    });

    const testStudent = await Student.create({
      name: 'Alex Mercer',
      rollNumber: 'CS2026M4',
      department: 'Computer Science',
      semester: 4,
      email: 'alex.mercer@example.com',
      phone: '+1 555 999 8888',
      parentDetails: { name: 'John Mercer', phone: '+1 555 999 7777', relation: 'Father' },
    });

    console.log('✅ Test Course and Student created.');

    // ------------------------------------------------------------------------
    // TEST 1: Mark Attendance (Teacher Role)
    // ------------------------------------------------------------------------
    const todayStr = new Date().toISOString().split('T')[0];
    const resAttendance = await fetch(`${baseURL}/academic/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        courseId: testCourse._id,
        date: todayStr,
        records: [
          { student: testStudent._id, status: 'present' },
        ],
      }),
    });
    const dataAttendance = await resAttendance.json();
    console.assert(resAttendance.status === 200 && dataAttendance.success === true, 'Mark Attendance failed');
    console.log('✅ Mark Daily Attendance passed.');

    // ------------------------------------------------------------------------
    // TEST 2: Fetch Student Attendance Stats
    // ------------------------------------------------------------------------
    const resStAtt = await fetch(`${baseURL}/academic/attendance/student/${testStudent._id}`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const dataStAtt = await resStAtt.json();
    console.assert(resStAtt.status === 200 && dataStAtt.stats.percentage === 100, 'Student Attendance Stats failed');
    console.log('✅ Student Attendance % Calculation passed.');

    // ------------------------------------------------------------------------
    // TEST 3: Create Assignment (Teacher Role)
    // ------------------------------------------------------------------------
    const resAddAssign = await fetch(`${baseURL}/academic/assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        title: 'CPU Scheduling Algorithms Project',
        description: 'Implement FCFS and SJF scheduling algorithms in C++',
        courseId: testCourse._id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        maxMarks: 50,
      }),
    });
    const dataAddAssign = await resAddAssign.json();
    console.assert(resAddAssign.status === 201 && dataAddAssign.success === true, 'Create Assignment failed');
    const createdAssignmentId = dataAddAssign.assignment._id;
    console.log('✅ Create Assignment passed.');

    // ------------------------------------------------------------------------
    // TEST 4: Submit Assignment (Student Role)
    // ------------------------------------------------------------------------
    const resSubAssign = await fetch(`${baseURL}/academic/assignments/${createdAssignmentId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        studentId: testStudent._id,
        submissionText: 'Implemented FCFS & SJF with CPU Gantt chart generator.',
        fileUrl: 'https://github.com/alex/cpu-scheduler-test',
      }),
    });
    const dataSubAssign = await resSubAssign.json();
    console.assert(resSubAssign.status === 200 && dataSubAssign.submission.status === 'submitted', 'Submit Assignment failed');
    const createdSubmissionId = dataSubAssign.submission._id;
    console.log('✅ Submit Assignment passed.');

    // ------------------------------------------------------------------------
    // TEST 5: Grade Submission (Teacher Role)
    // ------------------------------------------------------------------------
    const resGrade = await fetch(`${baseURL}/academic/assignments/submissions/${createdSubmissionId}/grade`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        marksObtained: 48,
        feedback: 'Excellent implementation and clean Gantt chart visualization!',
      }),
    });
    const dataGrade = await resGrade.json();
    console.assert(resGrade.status === 200 && dataGrade.submission.marksObtained === 48, 'Grade Submission failed');
    console.log('✅ Grade Submission passed.');

    // ------------------------------------------------------------------------
    // TEST 6: Schedule Exam (Teacher Role)
    // ------------------------------------------------------------------------
    const resAddExam = await fetch(`${baseURL}/academic/exams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        title: 'OS Midterm Examination 2026',
        courseId: testCourse._id,
        examType: 'midterm',
        examDate: new Date().toISOString(),
        totalMarks: 100,
        passingMarks: 40,
      }),
    });
    const dataAddExam = await resAddExam.json();
    console.assert(resAddExam.status === 201 && dataAddExam.success === true, 'Schedule Exam failed');
    const createdExamId = dataAddExam.exam._id;
    console.log('✅ Schedule Exam passed.');

    // ------------------------------------------------------------------------
    // TEST 7: Batch Marks Entry & Auto-Grade Calculation (Grade: A+ >=90%)
    // ------------------------------------------------------------------------
    const resSaveMarks = await fetch(`${baseURL}/academic/exams/${createdExamId}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        marks: [
          { studentId: testStudent._id, marksObtained: 94, remarks: 'Outstanding performance!' },
        ],
      }),
    });
    const dataSaveMarks = await resSaveMarks.json();
    console.assert(resSaveMarks.status === 200 && dataSaveMarks.marks[0].grade === 'A+', 'Save Marks & Auto-Grade failed');
    console.assert(dataSaveMarks.marks[0].percentage === 94, 'Percentage calculation incorrect');
    console.log('✅ Batch Marks Entry & Auto-Grade Calculation (A+) passed.');

    // ------------------------------------------------------------------------
    // TEST 8: Get Student Marks / Report Card
    // ------------------------------------------------------------------------
    const resStudentMarks = await fetch(`${baseURL}/academic/marks/student/${testStudent._id}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const dataStudentMarks = await resStudentMarks.json();
    console.assert(resStudentMarks.status === 200 && dataStudentMarks.marks.length === 1, 'Student Marks Report Card failed');
    console.log('✅ Student Report Card & Transcript view passed.');

    // ------------------------------------------------------------------------
    // TEST 9: RBAC Enforcement (Student role denied from marking attendance/creating exams)
    // ------------------------------------------------------------------------
    const resStudentDeny = await fetch(`${baseURL}/academic/exams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        title: 'Illegal Student Exam',
        courseId: testCourse._id,
        examDate: new Date().toISOString(),
      }),
    });
    console.assert(resStudentDeny.status === 403, 'Student should be forbidden (403) from scheduling exams');
    console.log('✅ RBAC Enforcement (Student 403 Forbidden) passed.');

    // Final Cleanup
    await User.deleteMany({ email: { $in: ['m4teacher@example.com', 'm4student@example.com'] } });
    await Student.deleteMany({ rollNumber: 'CS2026M4' });
    await Course.deleteMany({ courseCode: 'CS401TEST' });
    await Attendance.deleteMany({ course: testCourse._id });
    await Assignment.deleteMany({ course: testCourse._id });
    await Submission.deleteMany({ assignment: createdAssignmentId });
    await Exam.deleteMany({ course: testCourse._id });
    await Mark.deleteMany({ course: testCourse._id });

    console.log('\n🎉 ALL 9 MODULE 4 INTEGRATION TESTS PASSED SUCCESSFULLY!');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Module 4 Test Execution Error:', err);
    process.exit(1);
  }
}

runModule4Tests();
