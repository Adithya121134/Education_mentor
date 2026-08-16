const crypto = require('crypto');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} = require('../utils/jwt');
const { sendPasswordResetEmail } = require('../utils/email');

// ─── Helper ──────────────────────────────────────────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  setRefreshTokenCookie(res, refreshToken);

  const userObj = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    phone: user.phone,
    profileCompleted: user.profileCompleted,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    success: true,
    accessToken,
    user: userObj,
  });
};

// ─── Register ─────────────────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  // Check if User already exists
  const existingUser = await User.findOne({ email: cleanEmail });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'Email address is already registered. Please sign in.',
    });
  }

  // Prevent self-assigning admin role
  const allowedRoles = ['student', 'teacher'];
  const userRole = allowedRoles.includes(role) ? role : 'student';

  const user = await User.create({ name: name.trim(), email: cleanEmail, password, role: userRole });

  // Auto-create Student profile if student role
  if (userRole === 'student') {
    try {
      const existingStudent = await Student.findOne({ email: cleanEmail });
      if (!existingStudent) {
        await Student.create({
          name: user.name,
          email: user.email,
          rollNumber: `STU${Date.now().toString().slice(-6)}`,
          department: 'Computer Science',
          semester: 1,
          phone: '+1 555 000 0000',
          parentDetails: {
            name: 'Guardian',
            relation: 'Father',
            phone: '+1 555 000 0000',
          },
          user: user._id,
        });
      } else {
        existingStudent.user = user._id;
        await existingStudent.save();
      }
    } catch (err) {
      console.error('Auto-student profile creation warning:', err.message);
    }
  }

  // Auto-create Teacher profile if teacher role
  if (userRole === 'teacher') {
    try {
      const existingTeacher = await Teacher.findOne({ email: cleanEmail });
      if (!existingTeacher) {
        await Teacher.create({
          name: user.name,
          email: user.email,
          employeeId: `EMP${Date.now().toString().slice(-6)}`,
          department: 'Computer Science',
          designation: 'Assistant Professor',
          phone: '+1 555 000 0000',
          user: user._id,
        });
      } else {
        existingTeacher.user = user._id;
        await existingTeacher.save();
      }
    } catch (err) {
      console.error('Auto-teacher profile creation warning:', err.message);
    }
  }

  sendTokenResponse(user, 201, res);
};

// ─── Login ────────────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password.' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account deactivated. Contact support.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  // Update last login
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
};

// ─── Logout ───────────────────────────────────────────────────────────────────
exports.logout = (req, res) => {
  clearRefreshTokenCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
};

// ─── Refresh Access Token ─────────────────────────────────────────────────────
exports.refreshToken = async (req, res, next) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({ success: false, message: 'No refresh token.' });
  }

  const decoded = verifyRefreshToken(token);

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    clearRefreshTokenCookie(res);
    return res.status(401).json({ success: false, message: 'Invalid session. Please login again.' });
  }

  const accessToken = generateAccessToken(user._id, user.role);

  res.status(200).json({
    success: true,
    accessToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      phone: user.phone,
      profileCompleted: user.profileCompleted,
      createdAt: user.createdAt,
    },
  });
};

// ─── Forgot Password ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide your email address.' });
  }

  const user = await User.findOne({ email });

  // Always respond the same way to prevent user enumeration
  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If that email is registered, a reset link has been sent.',
    });
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try {
    await sendPasswordResetEmail(user.email, user.name, resetUrl);

    res.status(200).json({
      success: true,
      message: 'If that email is registered, a reset link has been sent.',
      ...(process.env.NODE_ENV === 'development' && { resetUrl }), // expose in dev
    });
  } catch (err) {
    // Rollback token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return res.status(500).json({ success: false, message: 'Email could not be sent.' });
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  }

  // Hash the incoming token to compare with stored hash
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired.' });
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
};
