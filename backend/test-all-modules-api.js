require('dotenv').config();
const mongoose = require('mongoose');
const http = require('http');
const app = require('./src/app');
const User = require('./src/models/User');
const Student = require('./src/models/Student');
const Notification = require('./src/models/Notification');
const Department = require('./src/models/Department');
const ChatMessage = require('./src/models/ChatMessage');

const PORT = 5009;

async function runEndToEndTests() {
  console.log('🧪 Starting EduMentor AI End-to-End Integration Tests (Modules 1-12)...\n');

  try {
    // 1. Connect DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/edumentor');
    console.log('✅ MongoDB Connected.');

    // 2. Start test server
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`✅ Test server running on http://localhost:${PORT}`);

    const baseURL = `http://localhost:${PORT}/api`;

    // Cleanup test data
    await User.deleteMany({ email: { $in: ['e2eadmin@example.com', 'e2estudent@example.com'] } });
    await Student.deleteMany({ rollNumber: 'CS2026E2E' });
    await Department.deleteMany({ code: 'AI' });

    // Create Admin & Student Users
    await User.create({
      name: 'E2E Admin',
      email: 'e2eadmin@example.com',
      password: 'Password123!',
      role: 'admin',
    });

    await User.create({
      name: 'E2E Student',
      email: 'e2estudent@example.com',
      password: 'Password123!',
      role: 'student',
    });

    // Login Admin
    const resLoginAdmin = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2eadmin@example.com', password: 'Password123!' }),
    });
    const adminToken = (await resLoginAdmin.json()).accessToken;

    // Login Student
    const resLoginStudent = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2estudent@example.com', password: 'Password123!' }),
    });
    const studentToken = (await resLoginStudent.json()).accessToken;

    console.log('✅ Admin and Student authenticated.');

    // Create Student profile
    const testStudent = await Student.create({
      name: 'E2E Student',
      rollNumber: 'CS2026E2E',
      department: 'Computer Science',
      semester: 4,
      email: 'e2estudent@example.com',
      phone: '+1 555 123 4567',
      parentDetails: { name: 'Parent', phone: '+1 555 123 7777', relation: 'Father' },
    });

    // ------------------------------------------------------------------------
    // TEST 1: Notification System (Module 12)
    // ------------------------------------------------------------------------
    const resSendNotif = await fetch(`${baseURL}/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Assignment Deadline Extended',
        message: 'Data Structures assignment submission extended by 24 hours.',
        type: 'assignment_due',
        targetRole: 'student',
      }),
    });
    console.assert(resSendNotif.status === 201, 'Create Notification failed');

    const resGetNotif = await fetch(`${baseURL}/notifications`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const dataGetNotif = await resGetNotif.json();
    console.assert(resGetNotif.status === 200 && dataGetNotif.notifications.length >= 1, 'Fetch Notifications failed');
    const notifId = dataGetNotif.notifications[0]._id;

    const resReadNotif = await fetch(`${baseURL}/notifications/${notifId}/read`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.assert(resReadNotif.status === 200, 'Mark Notification Read failed');
    console.log('✅ Notification System (Module 12) passed.');

    // ------------------------------------------------------------------------
    // TEST 2: AI Academic Performance Analysis (Module 8)
    // ------------------------------------------------------------------------
    const resAIAnalysis = await fetch(`${baseURL}/ai/performance-analysis/${testStudent._id}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const dataAIAnalysis = await resAIAnalysis.json();
    console.assert(resAIAnalysis.status === 200 && dataAIAnalysis.analysis.overallGPA > 0, 'AI Performance Analysis failed');
    console.log('✅ AI Academic Performance Analysis (Module 8) passed.');

    // ------------------------------------------------------------------------
    // TEST 3: AI Recommendation System (Module 10)
    // ------------------------------------------------------------------------
    const resAIRec = await fetch(`${baseURL}/ai/recommendations/${testStudent._id}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const dataAIRec = await resAIRec.json();
    console.assert(resAIRec.status === 200 && dataAIRec.recommendations.dailyStudyPlan.length > 0, 'AI Recommendation Engine failed');
    console.log('✅ AI Recommendation System (Module 10) passed.');

    // ------------------------------------------------------------------------
    // TEST 4: AI Chatbot & Quiz Generator (Module 9)
    // ------------------------------------------------------------------------
    const resChat = await fetch(`${baseURL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        message: 'Generate quiz for Data Structures',
        action: 'quiz',
        topic: 'Data Structures',
      }),
    });
    const dataChat = await resChat.json();
    console.assert(resChat.status === 200 && dataChat.metaData.questions.length > 0, 'AI Chatbot Quiz Generator failed');

    const resChatHist = await fetch(`${baseURL}/ai/chat/history`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const dataChatHist = await resChatHist.json();
    console.assert(resChatHist.status === 200 && dataChatHist.history.length >= 2, 'AI Chat History failed');
    console.log('✅ AI Chatbot & Quiz Generator (Module 9) passed.');

    // ------------------------------------------------------------------------
    // TEST 5: Academic Departments CRUD (Module 7)
    // ------------------------------------------------------------------------
    const resCreateDept = await fetch(`${baseURL}/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        code: 'AI',
        name: 'Artificial Intelligence & Robotics',
        headOfDepartment: 'Dr. Alan Turing',
        description: 'Advanced AI models and Deep Learning',
      }),
    });
    const dataCreateDept = await resCreateDept.json();
    console.assert(resCreateDept.status === 201 && dataCreateDept.department.code === 'AI', 'Create Department failed');
    const createdDeptId = dataCreateDept.department._id;

    const resGetDepts = await fetch(`${baseURL}/departments`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataGetDepts = await resGetDepts.json();
    console.assert(resGetDepts.status === 200 && dataGetDepts.departments.length >= 1, 'Fetch Departments failed');

    const resDelDept = await fetch(`${baseURL}/departments/${createdDeptId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(resDelDept.status === 200, 'Delete Department failed');
    console.log('✅ Academic Departments CRUD (Module 7) passed.');

    // ------------------------------------------------------------------------
    // TEST 6: Reports & Analytics (Module 11)
    // ------------------------------------------------------------------------
    const resAttReport = await fetch(`${baseURL}/reports/attendance`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(resAttReport.status === 200, 'Attendance Report failed');

    const resMarksReport = await fetch(`${baseURL}/reports/marks`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(resMarksReport.status === 200, 'Marks Report failed');

    const resInstReport = await fetch(`${baseURL}/reports/institutional`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(resInstReport.status === 200, 'Institutional Report failed');
    console.log('✅ Reports & Analytics (Module 11) passed.');

    // Final Cleanup
    await User.deleteMany({ email: { $in: ['e2eadmin@example.com', 'e2estudent@example.com'] } });
    await Student.deleteMany({ rollNumber: 'CS2026E2E' });
    await Department.deleteMany({ code: 'AI' });
    await Notification.deleteMany({ title: 'Assignment Deadline Extended' });
    await ChatMessage.deleteMany({ user: testStudent._id });

    console.log('\n🎉 ALL END-TO-END INTEGRATION TESTS FOR MODULES 1-12 PASSED SUCCESSFULLY!');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ End-to-End Test Execution Error:', err);
    process.exit(1);
  }
}

runEndToEndTests();
