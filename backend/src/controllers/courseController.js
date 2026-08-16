const Course = require('../models/Course');
const Teacher = require('../models/Teacher');

// ─── Get All Courses (Paginated, Filtered, Searched) ──────────────────────────
exports.getAllCourses = async (req, res) => {
  const {
    search,
    department,
    semester,
    assignedTeacher,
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

  if (assignedTeacher && assignedTeacher !== 'all') {
    if (assignedTeacher === 'unassigned') {
      filter.assignedTeacher = null;
    } else {
      filter.assignedTeacher = assignedTeacher;
    }
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    const searchRegex = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: searchRegex }, { courseCode: searchRegex }, { description: searchRegex }];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const total = await Course.countDocuments(filter);
  const courses = await Course.find(filter)
    .populate('assignedTeacher', 'name employeeId email designation department')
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
    courses,
  });
};

// ─── Get Single Course By ID ───────────────────────────────────────────────────
exports.getCourseById = async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('assignedTeacher', 'name employeeId email phone designation department specialization')
    .populate('createdBy', 'name email role');

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  res.status(200).json({ success: true, course });
};

// ─── Create Course ─────────────────────────────────────────────────────────────
exports.createCourse = async (req, res) => {
  const {
    courseCode,
    title,
    description,
    department,
    semester,
    credits,
    assignedTeacher,
    status,
  } = req.body;

  // Check duplicate course code
  const existingCourse = await Course.findOne({
    courseCode: courseCode.toUpperCase().trim(),
  });
  if (existingCourse) {
    return res.status(400).json({
      success: false,
      message: `Course code '${courseCode}' is already in use.`,
    });
  }

  // Validate teacher if provided
  if (assignedTeacher) {
    const teacherExists = await Teacher.findById(assignedTeacher);
    if (!teacherExists) {
      return res.status(404).json({ success: false, message: 'Assigned teacher not found.' });
    }
  }

  const course = await Course.create({
    courseCode: courseCode.toUpperCase().trim(),
    title,
    description: description || '',
    department,
    semester: parseInt(semester),
    credits: credits ? parseInt(credits) : 3,
    assignedTeacher: assignedTeacher || null,
    status: status || 'active',
    createdBy: req.user._id,
  });

  const populatedCourse = await Course.findById(course._id).populate(
    'assignedTeacher',
    'name employeeId email designation department'
  );

  res.status(201).json({
    success: true,
    message: 'Course created successfully.',
    course: populatedCourse,
  });
};

// ─── Update Course ─────────────────────────────────────────────────────────────
exports.updateCourse = async (req, res) => {
  const courseId = req.params.id;

  const existingCourse = await Course.findById(courseId);
  if (!existingCourse) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  const {
    courseCode,
    title,
    description,
    department,
    semester,
    credits,
    assignedTeacher,
    status,
  } = req.body;

  // Check course code uniqueness if changed
  if (courseCode && courseCode.toUpperCase().trim() !== existingCourse.courseCode) {
    const dupCode = await Course.findOne({
      courseCode: courseCode.toUpperCase().trim(),
      _id: { $ne: courseId },
    });
    if (dupCode) {
      return res.status(400).json({
        success: false,
        message: `Course code '${courseCode}' is already in use.`,
      });
    }
  }

  const updates = {};
  if (courseCode !== undefined) updates.courseCode = courseCode.toUpperCase().trim();
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (department !== undefined) updates.department = department;
  if (semester !== undefined) updates.semester = parseInt(semester);
  if (credits !== undefined) updates.credits = parseInt(credits);
  if (assignedTeacher !== undefined) updates.assignedTeacher = assignedTeacher || null;
  if (status !== undefined) updates.status = status;

  const updatedCourse = await Course.findByIdAndUpdate(courseId, updates, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('assignedTeacher', 'name employeeId email designation department');

  res.status(200).json({
    success: true,
    message: 'Course updated successfully.',
    course: updatedCourse,
  });
};

// ─── Delete Course ─────────────────────────────────────────────────────────────
exports.deleteCourse = async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Course '${course.title}' (${course.courseCode}) deleted successfully.`,
  });
};

// ─── Assign / Unassign Teacher To Course ──────────────────────────────────────
exports.assignTeacher = async (req, res) => {
  const { teacherId } = req.body;

  if (teacherId) {
    const teacherExists = await Teacher.findById(teacherId);
    if (!teacherExists) {
      return res.status(404).json({ success: false, message: 'Teacher not found.' });
    }
  }

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { assignedTeacher: teacherId || null },
    { returnDocument: 'after' }
  ).populate('assignedTeacher', 'name employeeId email designation department');

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  res.status(200).json({
    success: true,
    message: teacherId ? 'Teacher assigned to course.' : 'Teacher unassigned from course.',
    course,
  });
};

// ─── Upload / Add Study Material ──────────────────────────────────────────────
exports.addMaterial = async (req, res) => {
  const { title, type, fileUrl, fileSize } = req.body;

  if (!title || !fileUrl) {
    return res.status(400).json({ success: false, message: 'Material title and URL are required.' });
  }

  const course = await Course.findById(req.params.id);
  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  const newMaterial = {
    title: title.trim(),
    type: type || 'pdf',
    fileUrl: fileUrl.trim(),
    fileSize: fileSize || '',
    uploadedAt: new Date(),
  };

  course.materials.push(newMaterial);
  await course.save();

  res.status(201).json({
    success: true,
    message: 'Study material added successfully.',
    materials: course.materials,
  });
};

// ─── Delete Study Material ────────────────────────────────────────────────────
exports.deleteMaterial = async (req, res) => {
  const { id, materialId } = req.params;

  const course = await Course.findById(id);
  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  const initialCount = course.materials.length;
  course.materials = course.materials.filter((m) => m._id.toString() !== materialId);

  if (course.materials.length === initialCount) {
    return res.status(404).json({ success: false, message: 'Material item not found.' });
  }

  await course.save();

  res.status(200).json({
    success: true,
    message: 'Study material removed successfully.',
    materials: course.materials,
  });
};

// ─── Get Course Statistics ─────────────────────────────────────────────────────
exports.getCourseStats = async (req, res) => {
  const total = await Course.countDocuments();
  const active = await Course.countDocuments({ status: 'active' });
  const assigned = await Course.countDocuments({ assignedTeacher: { $ne: null } });
  const unassigned = await Course.countDocuments({ assignedTeacher: null });

  const byDepartment = await Course.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const bySemester = await Course.aggregate([
    { $group: { _id: '$semester', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      total,
      active,
      assigned,
      unassigned,
      byDepartment,
      bySemester,
    },
  });
};
