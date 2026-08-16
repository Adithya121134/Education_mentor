const Teacher = require('../models/Teacher');
const Course = require('../models/Course');

// ─── Get All Teachers (Paginated, Filtered, Searched) ─────────────────────────
exports.getAllTeachers = async (req, res) => {
  const {
    search,
    department,
    status,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const filter = {};

  if (department && department !== 'all') {
    filter.department = department;
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    const searchRegex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: searchRegex },
      { employeeId: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
      { designation: searchRegex },
      { specialization: searchRegex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const total = await Teacher.countDocuments(filter);
  const teachers = await Teacher.find(filter)
    .populate('createdBy', 'name email role')
    .sort(sortOptions)
    .skip(skip)
    .limit(limitNum);

  res.status(200).json({
    success: true,
    total,
    page: pageNum,
    limit: limitNum,
    pages: Math.ceil(total / limitNum),
    teachers,
  });
};

// ─── Get Teacher Profile & Assigned Courses By ID ─────────────────────────────
exports.getTeacherById = async (req, res) => {
  const teacher = await Teacher.findById(req.params.id)
    .populate('user', 'name email avatar')
    .populate('createdBy', 'name email role');

  if (!teacher) {
    return res.status(404).json({ success: false, message: 'Teacher not found.' });
  }

  // Find assigned courses
  const assignedCourses = await Course.find({ assignedTeacher: teacher._id }).select(
    'courseCode title department semester credits status materials'
  );

  res.status(200).json({
    success: true,
    teacher,
    assignedCourses,
  });
};

// ─── Create Teacher ────────────────────────────────────────────────────────────
exports.createTeacher = async (req, res) => {
  const {
    name,
    employeeId,
    email,
    phone,
    department,
    designation,
    qualification,
    experienceYears,
    specialization,
    joiningDate,
    status,
  } = req.body;

  // Check duplicate Employee ID
  const existingEmp = await Teacher.findOne({
    employeeId: employeeId.toUpperCase().trim(),
  });
  if (existingEmp) {
    return res.status(400).json({
      success: false,
      message: `Employee ID '${employeeId}' is already assigned to another teacher.`,
    });
  }

  // Check duplicate Email
  const existingEmail = await Teacher.findOne({
    email: email.toLowerCase().trim(),
  });
  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: `Email '${email}' is already registered for another teacher.`,
    });
  }

  const teacher = await Teacher.create({
    name,
    employeeId: employeeId.toUpperCase().trim(),
    email: email.toLowerCase().trim(),
    phone,
    department,
    designation: designation || 'Assistant Professor',
    qualification: qualification || '',
    experienceYears: experienceYears ? parseInt(experienceYears) : 0,
    specialization: specialization || '',
    joiningDate: joiningDate || undefined,
    status: status || 'active',
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Teacher record created successfully.',
    teacher,
  });
};

// ─── Update Teacher ────────────────────────────────────────────────────────────
exports.updateTeacher = async (req, res) => {
  const teacherId = req.params.id;

  const existingTeacher = await Teacher.findById(teacherId);
  if (!existingTeacher) {
    return res.status(404).json({ success: false, message: 'Teacher not found.' });
  }

  const {
    name,
    employeeId,
    email,
    phone,
    department,
    designation,
    qualification,
    experienceYears,
    specialization,
    joiningDate,
    status,
  } = req.body;

  // Check Employee ID uniqueness if changed
  if (employeeId && employeeId.toUpperCase().trim() !== existingTeacher.employeeId) {
    const dupEmp = await Teacher.findOne({
      employeeId: employeeId.toUpperCase().trim(),
      _id: { $ne: teacherId },
    });
    if (dupEmp) {
      return res.status(400).json({
        success: false,
        message: `Employee ID '${employeeId}' is already assigned to another teacher.`,
      });
    }
  }

  // Check email uniqueness if changed
  if (email && email.toLowerCase().trim() !== existingTeacher.email) {
    const dupEmail = await Teacher.findOne({
      email: email.toLowerCase().trim(),
      _id: { $ne: teacherId },
    });
    if (dupEmail) {
      return res.status(400).json({
        success: false,
        message: `Email '${email}' is already registered for another teacher.`,
      });
    }
  }

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (employeeId !== undefined) updates.employeeId = employeeId.toUpperCase().trim();
  if (email !== undefined) updates.email = email.toLowerCase().trim();
  if (phone !== undefined) updates.phone = phone;
  if (department !== undefined) updates.department = department;
  if (designation !== undefined) updates.designation = designation;
  if (qualification !== undefined) updates.qualification = qualification;
  if (experienceYears !== undefined) updates.experienceYears = parseInt(experienceYears);
  if (specialization !== undefined) updates.specialization = specialization;
  if (joiningDate !== undefined) updates.joiningDate = joiningDate || undefined;
  if (status !== undefined) updates.status = status;

  const updatedTeacher = await Teacher.findByIdAndUpdate(teacherId, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Teacher profile updated successfully.',
    teacher: updatedTeacher,
  });
};

// ─── Delete Teacher ────────────────────────────────────────────────────────────
exports.deleteTeacher = async (req, res) => {
  const teacher = await Teacher.findByIdAndDelete(req.params.id);

  if (!teacher) {
    return res.status(404).json({ success: false, message: 'Teacher not found.' });
  }

  // Unassign teacher from any courses
  await Course.updateMany({ assignedTeacher: teacher._id }, { assignedTeacher: null });

  res.status(200).json({
    success: true,
    message: `Teacher '${teacher.name}' (${teacher.employeeId}) deleted successfully.`,
  });
};

// ─── Get Teacher Statistics ────────────────────────────────────────────────────
exports.getTeacherStats = async (req, res) => {
  const total = await Teacher.countDocuments();
  const active = await Teacher.countDocuments({ status: 'active' });
  const onLeave = await Teacher.countDocuments({ status: 'on_leave' });

  const byDepartment = await Teacher.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      total,
      active,
      onLeave,
      byDepartment,
    },
  });
};
