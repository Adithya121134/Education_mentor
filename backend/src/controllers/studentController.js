const Student = require('../models/Student');

// ─── Get All Students (Paginated, Filtered, Searched) ─────────────────────────
exports.getAllStudents = async (req, res) => {
  const {
    search,
    department,
    semester,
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

  if (semester && semester !== 'all') {
    filter.semester = parseInt(semester);
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    const searchRegex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: searchRegex },
      { rollNumber: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const total = await Student.countDocuments(filter);
  const students = await Student.find(filter)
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
    students,
  });
};

// ─── Get Single Student By ID ──────────────────────────────────────────────────
exports.getStudentById = async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('user', 'name email avatar')
    .populate('createdBy', 'name email role');

  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found.' });
  }

  res.status(200).json({ success: true, student });
};

// ─── Create Student ────────────────────────────────────────────────────────────
exports.createStudent = async (req, res) => {
  const {
    name,
    rollNumber,
    department,
    semester,
    email,
    phone,
    parentDetails,
    dob,
    bloodGroup,
    address,
    status,
  } = req.body;

  // Check roll number uniqueness
  const existingRoll = await Student.findOne({
    rollNumber: rollNumber.toUpperCase().trim(),
  });
  if (existingRoll) {
    return res.status(400).json({
      success: false,
      message: `Roll Number '${rollNumber}' is already assigned to another student.`,
    });
  }

  // Check email uniqueness
  const existingEmail = await Student.findOne({
    email: email.toLowerCase().trim(),
  });
  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: `Email '${email}' is already registered for another student.`,
    });
  }

  const student = await Student.create({
    name,
    rollNumber: rollNumber.toUpperCase().trim(),
    department,
    semester,
    email: email.toLowerCase().trim(),
    phone,
    parentDetails,
    dob: dob || undefined,
    bloodGroup: bloodGroup || '',
    address: address || '',
    status: status || 'active',
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Student created successfully.',
    student,
  });
};

// ─── Update Student ────────────────────────────────────────────────────────────
exports.updateStudent = async (req, res) => {
  const studentId = req.params.id;

  const existingStudent = await Student.findById(studentId);
  if (!existingStudent) {
    return res.status(404).json({ success: false, message: 'Student not found.' });
  }

  const {
    name,
    rollNumber,
    department,
    semester,
    email,
    phone,
    parentDetails,
    dob,
    bloodGroup,
    address,
    status,
  } = req.body;

  // Check roll number uniqueness if changed
  if (rollNumber && rollNumber.toUpperCase().trim() !== existingStudent.rollNumber) {
    const dupRoll = await Student.findOne({
      rollNumber: rollNumber.toUpperCase().trim(),
      _id: { $ne: studentId },
    });
    if (dupRoll) {
      return res.status(400).json({
        success: false,
        message: `Roll Number '${rollNumber}' is already assigned to another student.`,
      });
    }
  }

  // Check email uniqueness if changed
  if (email && email.toLowerCase().trim() !== existingStudent.email) {
    const dupEmail = await Student.findOne({
      email: email.toLowerCase().trim(),
      _id: { $ne: studentId },
    });
    if (dupEmail) {
      return res.status(400).json({
        success: false,
        message: `Email '${email}' is already registered for another student.`,
      });
    }
  }

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (rollNumber !== undefined) updates.rollNumber = rollNumber.toUpperCase().trim();
  if (department !== undefined) updates.department = department;
  if (semester !== undefined) updates.semester = parseInt(semester);
  if (email !== undefined) updates.email = email.toLowerCase().trim();
  if (phone !== undefined) updates.phone = phone;
  if (parentDetails !== undefined) updates.parentDetails = parentDetails;
  if (dob !== undefined) updates.dob = dob || undefined;
  if (bloodGroup !== undefined) updates.bloodGroup = bloodGroup;
  if (address !== undefined) updates.address = address;
  if (status !== undefined) updates.status = status;

  const updatedStudent = await Student.findByIdAndUpdate(studentId, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Student record updated successfully.',
    student: updatedStudent,
  });
};

// ─── Delete Student ────────────────────────────────────────────────────────────
exports.deleteStudent = async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Student '${student.name}' (${student.rollNumber}) deleted successfully.`,
  });
};

// ─── Get Student Statistics ────────────────────────────────────────────────────
exports.getStudentStats = async (req, res) => {
  const total = await Student.countDocuments();
  const active = await Student.countDocuments({ status: 'active' });
  const inactive = await Student.countDocuments({ status: 'inactive' });
  const graduated = await Student.countDocuments({ status: 'graduated' });

  // Aggregation by Department
  const byDepartment = await Student.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  // Aggregation by Semester
  const bySemester = await Student.aggregate([
    { $group: { _id: '$semester', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      total,
      active,
      inactive,
      graduated,
      byDepartment,
      bySemester,
    },
  });
};
