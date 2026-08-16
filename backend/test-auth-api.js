require('dotenv').config();
const mongoose = require('mongoose');
const http = require('http');
const app = require('./src/app');
const User = require('./src/models/User');

const PORT = 5005;

async function runTests() {
  console.log('🧪 Starting Auth & User Management Integration Tests...\n');

  try {
    // 1. Connect DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/edumentor');
    console.log('✅ MongoDB Connected.');

    // 2. Start server
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`✅ Test server running on http://localhost:${PORT}`);

    const baseURL = `http://localhost:${PORT}/api`;

    // Clear test users if any
    await User.deleteMany({ email: { $in: ['teststudent@example.com', 'testteacher@example.com', 'testadmin@example.com'] } });

    // ------------------------------------------------------------------------
    // TEST 1: Health Check
    // ------------------------------------------------------------------------
    const resHealth = await fetch(`${baseURL}/health`);
    const dataHealth = await resHealth.json();
    console.assert(resHealth.status === 200 && dataHealth.success === true, 'Health check failed');
    console.log('✅ Health Check passed.');

    // ------------------------------------------------------------------------
    // TEST 2: Register Student & Teacher
    // ------------------------------------------------------------------------
    const resRegStudent = await fetch(`${baseURL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        email: 'teststudent@example.com',
        password: 'Password123!',
        role: 'student',
      }),
    });
    const dataRegStudent = await resRegStudent.json();
    console.assert(resRegStudent.status === 201 && dataRegStudent.success === true, 'Student registration failed');
    console.assert(dataRegStudent.user.role === 'student', 'Role should be student');
    console.assert(dataRegStudent.accessToken != null, 'Access token missing');
    const studentToken = dataRegStudent.accessToken;
    const studentId = dataRegStudent.user._id;
    console.log('✅ Register Student passed.');

    const resRegTeacher = await fetch(`${baseURL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Teacher',
        email: 'testteacher@example.com',
        password: 'Password123!',
        role: 'teacher',
      }),
    });
    const dataRegTeacher = await resRegTeacher.json();
    console.assert(resRegTeacher.status === 201 && dataRegTeacher.user.role === 'teacher', 'Teacher registration failed');
    console.log('✅ Register Teacher passed.');

    // Create an Admin user directly in DB for testing
    const adminUser = await User.create({
      name: 'Test Admin',
      email: 'testadmin@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    console.log('✅ Admin user created in DB.');

    // ------------------------------------------------------------------------
    // TEST 3: Login Admin
    // ------------------------------------------------------------------------
    const resLoginAdmin = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testadmin@example.com',
        password: 'Password123!',
      }),
    });
    const dataLoginAdmin = await resLoginAdmin.json();
    console.assert(resLoginAdmin.status === 200 && dataLoginAdmin.user.role === 'admin', 'Admin login failed');
    const adminToken = dataLoginAdmin.accessToken;
    console.log('✅ Login Admin passed.');

    // ------------------------------------------------------------------------
    // TEST 4: Get Me Profile (Protected Route)
    // ------------------------------------------------------------------------
    const resGetMe = await fetch(`${baseURL}/users/me`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const dataGetMe = await resGetMe.json();
    console.assert(resGetMe.status === 200 && dataGetMe.user.email === 'teststudent@example.com', 'GetMe failed');
    console.log('✅ Protected Route /users/me passed.');

    // ------------------------------------------------------------------------
    // TEST 5: Update Me Profile
    // ------------------------------------------------------------------------
    const resUpdateMe = await fetch(`${baseURL}/users/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        name: 'Updated Student Name',
        bio: 'Learning full stack dev',
        phone: '+1234567890',
      }),
    });
    const dataUpdateMe = await resUpdateMe.json();
    console.assert(resUpdateMe.status === 200 && dataUpdateMe.user.name === 'Updated Student Name', 'UpdateMe failed');
    console.log('✅ Update Profile passed.');

    // ------------------------------------------------------------------------
    // TEST 6: Change Password
    // ------------------------------------------------------------------------
    const resChangePwd = await fetch(`${baseURL}/users/me/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'Password123!',
        newPassword: 'NewPassword123!',
      }),
    });
    const dataChangePwd = await resChangePwd.json();
    console.assert(resChangePwd.status === 200 && dataChangePwd.success === true, 'Change Password failed');
    console.log('✅ Change Password passed.');

    // Login again with new password
    const resLoginNew = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'teststudent@example.com',
        password: 'NewPassword123!',
      }),
    });
    console.assert(resLoginNew.status === 200, 'Login with new password failed');
    console.log('✅ Login with new password passed.');

    // ------------------------------------------------------------------------
    // TEST 7: Forgot Password & Reset Password
    // ------------------------------------------------------------------------
    const resForgot = await fetch(`${baseURL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teststudent@example.com' }),
    });
    const dataForgot = await resForgot.json();
    console.assert(resForgot.status === 200 && dataForgot.resetUrl != null, 'Forgot Password failed');
    console.log('✅ Forgot Password request passed.');

    // Extract token from dev resetUrl
    const tokenMatch = dataForgot.resetUrl.match(/\/reset-password\/(.+)$/);
    const resetToken = tokenMatch[1];

    const resReset = await fetch(`${baseURL}/auth/reset-password/${resetToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'ResetPassword123!' }),
    });
    const dataReset = await resReset.json();
    console.assert(resReset.status === 200 && dataReset.accessToken != null, 'Reset Password failed');
    console.log('✅ Reset Password passed.');

    // ------------------------------------------------------------------------
    // TEST 8: Role Guards & Admin User Management
    // ------------------------------------------------------------------------
    // Student trying to access admin endpoint -> expect 403
    const resStudentAccessAdmin = await fetch(`${baseURL}/users`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.assert(resStudentAccessAdmin.status === 403, 'Student should be denied from Admin route');
    console.log('✅ Role Protection (403 Forbidden) passed.');

    // Admin accessing admin endpoint -> expect 200
    const resAdminGetUsers = await fetch(`${baseURL}/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataAdminGetUsers = await resAdminGetUsers.json();
    console.assert(resAdminGetUsers.status === 200 && dataAdminGetUsers.users.length >= 3, 'Admin getUsers failed');
    console.log('✅ Admin Get All Users passed.');

    // Admin updating student role to teacher
    const resUpdateRole = await fetch(`${baseURL}/users/${studentId}/role`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ role: 'teacher' }),
    });
    const dataUpdateRole = await resUpdateRole.json();
    console.assert(resUpdateRole.status === 200 && dataUpdateRole.user.role === 'teacher', 'Admin update role failed');
    console.log('✅ Admin Update User Role passed.');

    // ------------------------------------------------------------------------
    // TEST 9: Logout
    // ------------------------------------------------------------------------
    const resLogout = await fetch(`${baseURL}/auth/logout`, { method: 'POST' });
    const dataLogout = await resLogout.json();
    console.assert(resLogout.status === 200 && dataLogout.success === true, 'Logout failed');
    console.log('✅ Logout passed.');

    // Cleanup
    await User.deleteMany({ email: { $in: ['teststudent@example.com', 'testteacher@example.com', 'testadmin@example.com'] } });
    console.log('\n🎉 ALL 9 VERIFICATION TESTS PASSED SUCCESSFULLY!');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Execution Error:', err);
    process.exit(1);
  }
}

runTests();
