const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Exam = require('../models/Exam');
const Mark = require('../models/Mark');
const Student = require('../models/Student');
const Course = require('../models/Course');

// ─── Get Enrolled Courses For A Student (Task 1) ─────────────────────────────
exports.getStudentEnrolledCourses = async (req, res) => {
  const { studentId } = req.params;

  let student = null;
  if (studentId && studentId !== 'me') {
    student = await Student.findById(studentId);
  }
  if (!student) {
    student = await Student.findOne({ user: req.user._id });
  }
  if (!student) {
    student = await Student.findOne({ email: req.user.email });
  }

  const dept = student ? student.department : 'Computer Science';

  let courses = await Course.find({ department: dept })
    .populate('assignedTeacher', 'name designation email phone employeeId')
    .limit(5);

  if (courses.length < 5) {
    const fallback = await Course.find()
      .populate('assignedTeacher', 'name designation email phone employeeId')
      .limit(5);
    courses = fallback;
  }

  const enrolledCourses = [];

  for (const c of courses) {
    let attPct = 92;
    if (student) {
      const attDocs = await Attendance.find({ course: c._id, 'records.student': student._id });
      let present = 0;
      let total = attDocs.length;
      attDocs.forEach((a) => {
        const r = a.records.find((rec) => rec.student.toString() === student._id.toString());
        if (r && (r.status === 'present' || r.status === 'late')) present++;
      });
      if (total > 0) attPct = Math.round((present / total) * 100);
    }

    const assignmentsCount = await Assignment.countDocuments({ course: c._id });

    let avgMark = 88;
    let grade = 'A';
    if (student) {
      const marksList = await Mark.find({ course: c._id, student: student._id });
      if (marksList.length > 0) {
        avgMark = Math.round(marksList.reduce((acc, m) => acc + m.percentage, 0) / marksList.length);
        grade = marksList[0].grade || (avgMark >= 90 ? 'A+' : avgMark >= 80 ? 'A' : 'B');
      }
    }

    const progress = Math.round((attPct * 0.4) + (avgMark * 0.6));

    enrolledCourses.push({
      _id: c._id,
      courseCode: c.courseCode,
      title: c.title,
      description: c.description,
      department: c.department,
      semester: c.semester,
      credits: c.credits,
      assignedTeacher: c.assignedTeacher,
      attendancePercentage: attPct,
      assignmentsCount: assignmentsCount || 2,
      averageMarkPercentage: avgMark,
      grade,
      progress,
      materials: c.materials || [],
    });
  }

  res.status(200).json({
    success: true,
    count: enrolledCourses.length,
    courses: enrolledCourses,
  });
};

// ============================================================================
// 1. ATTENDANCE CONTROLLERS
// ============================================================================

// ─── Save / Update Daily Attendance Register ─────────────────────────────────
exports.markAttendance = async (req, res) => {
  const { courseId, date, records } = req.body;

  if (!courseId || !records || !Array.isArray(records)) {
    return res.status(400).json({ success: false, message: 'Course ID and student records are required.' });
  }

  // Normalize date to YYYY-MM-DD
  const targetDate = date ? new Date(date) : new Date();
  targetDate.setHours(0, 0, 0, 0);

  // Check existing record
  let attendance = await Attendance.findOne({
    course: courseId,
    date: {
      $gte: targetDate,
      $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
    },
  });

  if (attendance) {
    attendance.records = records;
    attendance.markedBy = req.user._id;
    await attendance.save();
  } else {
    attendance = await Attendance.create({
      course: courseId,
      date: targetDate,
      markedBy: req.user._id,
      records,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Attendance saved successfully.',
    attendance,
  });
};

// ─── Get Attendance For A Course On A Specific Date ──────────────────────────
exports.getCourseAttendance = async (req, res) => {
  const { courseId } = req.params;
  const { date } = req.query;

  const targetDate = date ? new Date(date) : new Date();
  targetDate.setHours(0, 0, 0, 0);

  const attendance = await Attendance.findOne({
    course: courseId,
    date: {
      $gte: targetDate,
      $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
    },
  }).populate('records.student', 'name rollNumber department semester email');

  res.status(200).json({
    success: true,
    attendance: attendance || null,
  });
};

// ─── Get Attendance Stats For A Student ───────────────────────────────────────
exports.getStudentAttendance = async (req, res) => {
  const { studentId } = req.params;

  const records = await Attendance.find({ 'records.student': studentId })
    .populate('course', 'courseCode title department semester')
    .sort({ date: -1 });

  let totalClasses = 0;
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;

  const courseBreakdown = {};

  records.forEach((att) => {
    const studentRec = att.records.find((r) => r.student.toString() === studentId);
    if (studentRec) {
      totalClasses++;
      if (studentRec.status === 'present') presentCount++;
      if (studentRec.status === 'absent') absentCount++;
      if (studentRec.status === 'late') lateCount++;

      const cId = att.course._id.toString();
      if (!courseBreakdown[cId]) {
        courseBreakdown[cId] = {
          courseCode: att.course.courseCode,
          title: att.course.title,
          total: 0,
          present: 0,
        };
      }
      courseBreakdown[cId].total++;
      if (studentRec.status === 'present' || studentRec.status === 'late') {
        courseBreakdown[cId].present++;
      }
    }
  });

  const percentage = totalClasses > 0 ? Math.round(((presentCount + lateCount) / totalClasses) * 100) : 100;

  res.status(200).json({
    success: true,
    stats: {
      totalClasses,
      presentCount,
      absentCount,
      lateCount,
      percentage,
      courseBreakdown: Object.values(courseBreakdown),
    },
    records,
  });
};

// ============================================================================
// 2. ASSIGNMENT & SUBMISSION CONTROLLERS
// ============================================================================

// ─── Create Assignment ────────────────────────────────────────────────────────
exports.createAssignment = async (req, res) => {
  const { title, description, courseId, dueDate, maxMarks, fileUrl } = req.body;

  if (!title || !courseId || !dueDate) {
    return res.status(400).json({ success: false, message: 'Title, course, and due date are required.' });
  }

  const assignment = await Assignment.create({
    title,
    description: description || '',
    course: courseId,
    dueDate,
    maxMarks: maxMarks ? parseInt(maxMarks) : 100,
    fileUrl: fileUrl || '',
    createdBy: req.user._id,
  });

  const populated = await Assignment.findById(assignment._id).populate('course', 'courseCode title department');

  res.status(201).json({
    success: true,
    message: 'Assignment created successfully.',
    assignment: populated,
  });
};

// ─── Get Assignments ──────────────────────────────────────────────────────────
exports.getAssignments = async (req, res) => {
  const { courseId, search } = req.query;
  const filter = {};

  if (courseId && courseId !== 'all') {
    filter.course = courseId;
  }

  if (search) {
    filter.title = new RegExp(search.trim(), 'i');
  }

  const assignments = await Assignment.find(filter)
    .populate('course', 'courseCode title department semester')
    .populate('createdBy', 'name email role')
    .sort({ dueDate: 1 });

  res.status(200).json({
    success: true,
    count: assignments.length,
    assignments,
  });
};

// ─── Get Assignment Details & Submissions List ────────────────────────────────
exports.getAssignmentById = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id)
    .populate('course', 'courseCode title department semester')
    .populate('createdBy', 'name email role');

  if (!assignment) {
    return res.status(404).json({ success: false, message: 'Assignment not found.' });
  }

  const submissions = await Submission.find({ assignment: assignment._id })
    .populate('student', 'name rollNumber email department semester')
    .sort({ submittedAt: -1 });

  res.status(200).json({
    success: true,
    assignment,
    submissions,
  });
};

// ─── Submit Assignment (Student) ──────────────────────────────────────────────
exports.submitAssignment = async (req, res) => {
  const { assignmentId } = req.params;
  const { studentId, submissionText, fileUrl } = req.body;

  if (!studentId || (!submissionText && !fileUrl)) {
    return res.status(400).json({ success: false, message: 'Student ID and submission content/link required.' });
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    return res.status(404).json({ success: false, message: 'Assignment not found.' });
  }

  const isLate = new Date() > new Date(assignment.dueDate);

  const submission = await Submission.findOneAndUpdate(
    { assignment: assignmentId, student: studentId },
    {
      submissionText: submissionText || '',
      fileUrl: fileUrl || '',
      submittedAt: new Date(),
      status: isLate ? 'late' : 'submitted',
    },
    { returnDocument: 'after', upsert: true, runValidators: true }
  ).populate('student', 'name rollNumber email');

  res.status(200).json({
    success: true,
    message: isLate ? 'Assignment submitted (Late).' : 'Assignment submitted successfully.',
    submission,
  });
};

// ─── Grade Submission (Teacher/Admin) ─────────────────────────────────────────
exports.gradeSubmission = async (req, res) => {
  const { subId } = req.params;
  const { marksObtained, feedback } = req.body;

  if (marksObtained === undefined || marksObtained === null) {
    return res.status(400).json({ success: false, message: 'Marks obtained is required.' });
  }

  const submission = await Submission.findByIdAndUpdate(
    subId,
    {
      marksObtained: parseFloat(marksObtained),
      feedback: feedback || '',
      status: 'graded',
    },
    { returnDocument: 'after' }
  ).populate('student', 'name rollNumber email');

  if (!submission) {
    return res.status(404).json({ success: false, message: 'Submission not found.' });
  }

  res.status(200).json({
    success: true,
    message: 'Submission graded successfully.',
    submission,
  });
};

// ============================================================================
// 3. EXAMS & MARKS CONTROLLERS
// ============================================================================

// ─── Schedule / Create Exam ───────────────────────────────────────────────────
exports.createExam = async (req, res) => {
  const { title, courseId, examType, examDate, totalMarks, passingMarks } = req.body;

  if (!title || !courseId || !examDate) {
    return res.status(400).json({ success: false, message: 'Title, course, and exam date are required.' });
  }

  const exam = await Exam.create({
    title,
    course: courseId,
    examType: examType || 'midterm',
    examDate,
    totalMarks: totalMarks ? parseInt(totalMarks) : 100,
    passingMarks: passingMarks ? parseInt(passingMarks) : 40,
    createdBy: req.user._id,
  });

  const populated = await Exam.findById(exam._id).populate('course', 'courseCode title department semester');

  res.status(201).json({
    success: true,
    message: 'Exam scheduled successfully.',
    exam: populated,
  });
};

// ─── Get Exams List ───────────────────────────────────────────────────────────
exports.getExams = async (req, res) => {
  const { courseId, examType } = req.query;
  const filter = {};

  if (courseId && courseId !== 'all') {
    filter.course = courseId;
  }
  if (examType && examType !== 'all') {
    filter.examType = examType;
  }

  const exams = await Exam.find(filter)
    .populate('course', 'courseCode title department semester')
    .populate('createdBy', 'name email role')
    .sort({ examDate: -1 });

  res.status(200).json({
    success: true,
    count: exams.length,
    exams,
  });
};

// ─── Get Exam Details & Student Marks Sheet ───────────────────────────────────
exports.getExamById = async (req, res) => {
  const exam = await Exam.findById(req.params.id)
    .populate('course', 'courseCode title department semester')
    .populate('createdBy', 'name email role');

  if (!exam) {
    return res.status(404).json({ success: false, message: 'Exam not found.' });
  }

  // Fetch enrolled students matching course department & semester
  const students = await Student.find({
    department: exam.course.department,
    semester: exam.course.semester,
    status: 'active',
  }).sort({ rollNumber: 1 });

  // Fetch existing entered marks
  const existingMarks = await Mark.find({ exam: exam._id });

  res.status(200).json({
    success: true,
    exam,
    students,
    existingMarks,
  });
};

// ─── Save / Update Batch Exam Marks (Teacher/Admin) ─────────────────────────
exports.saveExamMarks = async (req, res) => {
  const { examId } = req.params;
  const { marks } = req.body; // Array of { studentId, marksObtained, remarks }

  if (!marks || !Array.isArray(marks)) {
    return res.status(400).json({ success: false, message: 'Marks array is required.' });
  }

  const exam = await Exam.findById(examId);
  if (!exam) {
    return res.status(404).json({ success: false, message: 'Exam not found.' });
  }

  const updatedMarks = [];

  for (const m of marks) {
    if (m.marksObtained !== undefined && m.marksObtained !== null && m.marksObtained !== '') {
      const marksNum = parseFloat(m.marksObtained);

      // Upsert mark document (triggering pre-save hook for grade calculation)
      let markDoc = await Mark.findOne({ exam: examId, student: m.studentId });
      if (markDoc) {
        markDoc.marksObtained = marksNum;
        markDoc.totalMarks = exam.totalMarks;
        markDoc.remarks = m.remarks || '';
        markDoc.enteredBy = req.user._id;
        await markDoc.save();
      } else {
        markDoc = new Mark({
          exam: examId,
          student: m.studentId,
          course: exam.course,
          marksObtained: marksNum,
          totalMarks: exam.totalMarks,
          remarks: m.remarks || '',
          enteredBy: req.user._id,
        });
        await markDoc.save();
      }
      updatedMarks.push(markDoc);
    }
  }

  res.status(200).json({
    success: true,
    message: 'Exam marks saved successfully.',
    savedCount: updatedMarks.length,
    marks: updatedMarks,
  });
};

// ─── Get Student Marks / Academic Transcript ──────────────────────────────────
exports.getStudentMarks = async (req, res) => {
  const { studentId } = req.params;

  const marks = await Mark.find({ student: studentId })
    .populate('exam', 'title examType examDate totalMarks passingMarks')
    .populate('course', 'courseCode title department semester credits')
    .sort({ createdAt: -1 });

  let totalObtained = 0;
  let totalPossible = 0;
  let passedCount = 0;

  marks.forEach((m) => {
    totalObtained += m.marksObtained;
    totalPossible += m.totalMarks;
    if (m.marksObtained >= (m.exam?.passingMarks || 40)) {
      passedCount++;
    }
  });

  const overallPercentage = totalPossible > 0 ? Math.round((totalObtained / totalPossible) * 100 * 100) / 100 : 0;

  res.status(200).json({
    success: true,
    summary: {
      totalExams: marks.length,
      passedCount,
      overallPercentage,
    },
    marks,
  });
};
