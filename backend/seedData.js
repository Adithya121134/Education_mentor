require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Student = require('./src/models/Student');
const Teacher = require('./src/models/Teacher');
const Department = require('./src/models/Department');
const Course = require('./src/models/Course');
const Attendance = require('./src/models/Attendance');
const Assignment = require('./src/models/Assignment');
const Submission = require('./src/models/Submission');
const Exam = require('./src/models/Exam');
const Mark = require('./src/models/Mark');
const Notification = require('./src/models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/edumentor';

const DEPARTMENTS_LIST = [
  { code: 'CS', name: 'Computer Science', head: 'Dr. Robert Vance', desc: 'Software Engineering, AI & Computing' },
  { code: 'IT', name: 'Information Technology', head: 'Dr. Sarah Connor', desc: 'Cloud Computing, Web Systems & Security' },
  { code: 'ECE', name: 'Electronics & Comm.', head: 'Prof. Alan Turing', desc: 'Microprocessors & Signal Processing' },
  { code: 'EE', name: 'Electrical Engineering', head: 'Dr. Nikola Tesla', desc: 'Power Systems & Control Electronics' },
  { code: 'ME', name: 'Mechanical Engineering', head: 'Dr. James Watt', desc: 'Robotics, Automation & Thermal Dynamics' },
  { code: 'CE', name: 'Civil Engineering', head: 'Dr. Gustave Eiffel', desc: 'Structural & Environmental Engineering' },
  { code: 'DS', name: 'Data Science', head: 'Dr. Grace Hopper', desc: 'Big Data Analytics & Statistical Learning' },
  { code: 'BA', name: 'Business Administration', head: 'Dr. Peter Drucker', desc: 'Management, Finance & Strategy' },
  { code: 'AI', name: 'Artificial Intelligence', head: 'Dr. Geoffrey Hinton', desc: 'Deep Learning & Neural Networks' },
  { code: 'CY', name: 'Cybersecurity', head: 'Dr. Kevin Mitnick', desc: 'Network Defense & Cryptography' },
];

const TEACHER_NAMES = [
  'Dr. Robert Vance', 'Dr. Sarah Connor', 'Prof. Alan Turing', 'Dr. Nikola Tesla', 'Dr. James Watt',
  'Dr. Gustave Eiffel', 'Dr. Grace Hopper', 'Dr. Peter Drucker', 'Dr. Geoffrey Hinton', 'Dr. Kevin Mitnick',
  'Prof. Ada Lovelace', 'Dr. Claude Shannon', 'Dr. Linus Torvalds', 'Dr. Tim Berners-Lee', 'Prof. Margaret Hamilton',
  'Dr. Donald Knuth', 'Dr. Barbara Liskov', 'Dr. Vint Cerf', 'Dr. Ken Thompson', 'Prof. Dennis Ritchie',
];

const FIRST_NAMES = ['Liam', 'Noah', 'Oliver', 'James', 'Elijah', 'William', 'Henry', 'Lucas', 'Benjamin', 'Theodore', 'Emma', 'Charlotte', 'Amelia', 'Ava', 'Sophia', 'Isabella', 'Mia', 'Evelyn', 'Harper', 'Luna'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

async function seedMasterData() {
  console.log('🌱 Starting Master Database Seeding for EduMentor AI...\n');

  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB Connected.');

    // Clear existing data
    console.log('🧹 Clearing old records...');
    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Teacher.deleteMany({}),
      Department.deleteMany({}),
      Course.deleteMany({}),
      Attendance.deleteMany({}),
      Assignment.deleteMany({}),
      Submission.deleteMany({}),
      Exam.deleteMany({}),
      Mark.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    // ------------------------------------------------------------------------
    // 1. Create Admin Account (Task 7 Requirement)
    // ------------------------------------------------------------------------
    console.log('👤 Creating Admin Account (vishnuvishnu1727@gmail.com)...');
    const adminUser = await User.create({
      name: 'Vishnu K (Administrator)',
      email: 'vishnuvishnu1727@gmail.com',
      password: 'Vishnu@2007',
      role: 'admin',
      profileCompleted: true,
      isActive: true,
    });
    console.log('✅ Admin Account Created successfully!');

    // ------------------------------------------------------------------------
    // 2. Create 10 Departments (Task 6 Requirement)
    // ------------------------------------------------------------------------
    console.log('🏢 Seeding 10 Academic Departments...');
    const createdDepts = [];
    for (const d of DEPARTMENTS_LIST) {
      const deptDoc = await Department.create({
        code: d.code,
        name: d.name,
        headOfDepartment: d.head,
        description: d.desc,
      });
      createdDepts.push(deptDoc);
    }
    console.log(`✅ ${createdDepts.length} Departments created.`);

    // ------------------------------------------------------------------------
    // 3. Create 20 Teachers (Task 6 Requirement)
    // ------------------------------------------------------------------------
    console.log('👨‍🏫 Seeding 20 Teachers & User Accounts...');
    const createdTeachers = [];
    for (let i = 0; i < 20; i++) {
      const name = TEACHER_NAMES[i];
      const email = `teacher${i + 1}@edumentor.edu`;
      const deptObj = createdDepts[i % createdDepts.length];

      const tUser = await User.create({
        name,
        email,
        password: 'Password123!',
        role: 'teacher',
        profileCompleted: true,
      });

      const teacherDoc = await Teacher.create({
        name,
        email,
        employeeId: `EMP2026${(i + 1).toString().padStart(3, '0')}`,
        phone: `+1 555 200 ${(100 + i).toString()}`,
        department: deptObj.name,
        designation: i % 3 === 0 ? 'Professor' : i % 2 === 0 ? 'Associate Professor' : 'Assistant Professor',
        qualification: 'Ph.D. in Computer Engineering',
        experienceYears: 5 + (i % 12),
        specialization: deptObj.desc,
        user: tUser._id,
      });

      createdTeachers.push(teacherDoc);
    }
    console.log(`✅ ${createdTeachers.length} Teachers created.`);

    // ------------------------------------------------------------------------
    // 4. Create 30 Courses (Task 6 Requirement)
    // ------------------------------------------------------------------------
    console.log('📚 Seeding 30 Courses...');
    const createdCourses = [];
    const courseTemplates = [
      { code: 'CS101', title: 'Data Structures & Algorithms', sem: 1 },
      { code: 'CS102', title: 'Object-Oriented Programming', sem: 1 },
      { code: 'CS201', title: 'Database Management Systems', sem: 2 },
      { code: 'CS202', title: 'Computer Architecture & Logic', sem: 2 },
      { code: 'CS301', title: 'Operating Systems Engineering', sem: 3 },
      { code: 'CS302', title: 'Computer Networks & Protocols', sem: 3 },
      { code: 'CS401', title: 'Software Engineering Principles', sem: 4 },
      { code: 'CS402', title: 'Artificial Intelligence & ML', sem: 4 },
      { code: 'IT101', title: 'Web Development & Frameworks', sem: 1 },
      { code: 'IT201', title: 'Cloud Computing & DevOps', sem: 2 },
      { code: 'IT301', title: 'Information Security & Privacy', sem: 3 },
      { code: 'ECE101', title: 'Analog & Digital Circuits', sem: 1 },
      { code: 'ECE201', title: 'Microprocessors & Microcontrollers', sem: 2 },
      { code: 'ECE301', title: 'Digital Signal Processing', sem: 3 },
      { code: 'EE101', title: 'Power System Analysis', sem: 1 },
      { code: 'EE201', title: 'Electrical Machines & Drives', sem: 2 },
      { code: 'ME101', title: 'Engineering Thermodynamics', sem: 1 },
      { code: 'ME201', title: 'Fluid Mechanics & Hydraulics', sem: 2 },
      { code: 'CE101', title: 'Structural Mechanics', sem: 1 },
      { code: 'CE201', title: 'Geotechnical Engineering', sem: 2 },
      { code: 'DS101', title: 'Applied Machine Learning', sem: 1 },
      { code: 'DS201', title: 'Big Data Analytics & Hadoop', sem: 2 },
      { code: 'BA101', title: 'Financial Management', sem: 1 },
      { code: 'BA201', title: 'Organizational Behavior', sem: 2 },
      { code: 'AI101', title: 'Neural Networks & Deep Learning', sem: 1 },
      { code: 'AI201', title: 'Natural Language Processing', sem: 2 },
      { code: 'CY101', title: 'Ethical Hacking & Network Security', sem: 1 },
      { code: 'CY201', title: 'Applied Cryptography', sem: 2 },
      { code: 'CS501', title: 'Compiler Design & Theory', sem: 5 },
      { code: 'CS601', title: 'Distributed Systems & Microservices', sem: 6 },
    ];

    for (let i = 0; i < courseTemplates.length; i++) {
      const tmpl = courseTemplates[i];
      const deptObj = createdDepts[i % createdDepts.length];
      const teacherObj = createdTeachers[i % createdTeachers.length];

      const courseDoc = await Course.create({
        courseCode: tmpl.code,
        title: tmpl.title,
        description: `Comprehensive course on ${tmpl.title} covering theoretical foundations and hands-on lab projects.`,
        department: deptObj.name,
        semester: tmpl.sem,
        credits: 3 + (i % 2),
        assignedTeacher: teacherObj._id,
        materials: [
          { title: `${tmpl.title} — Lecture Notes PDF`, type: 'pdf', fileSize: '3.4 MB', fileUrl: 'https://drive.google.com/sample_notes.pdf' },
          { title: `${tmpl.title} — Video Lecture 1`, type: 'video', fileSize: '120 MB', fileUrl: 'https://youtube.com/sample_lecture' },
        ],
        createdBy: adminUser._id,
      });

      createdCourses.push(courseDoc);
    }
    console.log(`✅ ${createdCourses.length} Courses created.`);

    // ------------------------------------------------------------------------
    // 5. Create 100 Students (Task 6 Requirement)
    // ------------------------------------------------------------------------
    console.log('🎓 Seeding 100 Students & User Accounts...');
    const createdStudents = [];
    for (let i = 0; i < 100; i++) {
      const fname = FIRST_NAMES[i % FIRST_NAMES.length];
      const lname = LAST_NAMES[(i * 3) % LAST_NAMES.length];
      const name = `${fname} ${lname}`;
      const email = `student${i + 1}@edumentor.edu`;
      const deptObj = createdDepts[i % createdDepts.length];
      const sem = (i % 8) + 1;

      const stUser = await User.create({
        name,
        email,
        password: 'Password123!',
        role: 'student',
        profileCompleted: true,
      });

      const stDoc = await Student.create({
        name,
        email,
        rollNumber: `STU2026${(i + 1).toString().padStart(3, '0')}`,
        phone: `+1 555 100 ${(100 + i).toString()}`,
        department: deptObj.name,
        semester: sem,
        parentDetails: {
          name: `${lname} Guardian`,
          relation: 'Father',
          phone: `+1 555 900 ${(100 + i).toString()}`,
          email: `parent${i + 1}@example.com`,
        },
        user: stUser._id,
        createdBy: adminUser._id,
      });

      createdStudents.push(stDoc);
    }
    console.log(`✅ ${createdStudents.length} Students created.`);

    // ------------------------------------------------------------------------
    // 6. Create Attendance Logs (Task 2 & 6 Requirement)
    // ------------------------------------------------------------------------
    console.log('📋 Seeding Attendance Records across courses...');
    for (let cIdx = 0; cIdx < 10; cIdx++) {
      const courseObj = createdCourses[cIdx];
      // Students in matching department
      const matchingStudents = createdStudents.filter((s) => s.department === courseObj.department);
      if (matchingStudents.length === 0) continue;

      for (let dayOffset = 1; dayOffset <= 5; dayOffset++) {
        const date = new Date();
        date.setDate(date.getDate() - dayOffset);

        const records = matchingStudents.map((st, sIdx) => ({
          student: st._id,
          status: (sIdx + dayOffset) % 10 === 0 ? 'absent' : (sIdx + dayOffset) % 15 === 0 ? 'late' : 'present',
        }));

        await Attendance.create({
          course: courseObj._id,
          date,
          markedBy: adminUser._id,
          records,
        });
      }
    }
    console.log('✅ Attendance Records seeded.');

    // ------------------------------------------------------------------------
    // 7. Create Assignments & Submissions (Task 3 & 6 Requirement)
    // ------------------------------------------------------------------------
    console.log('📝 Seeding Assignments & Submissions...');
    const createdAssignments = [];
    for (let cIdx = 0; cIdx < 10; cIdx++) {
      const courseObj = createdCourses[cIdx];

      const assignmentDoc = await Assignment.create({
        title: `${courseObj.title} — Assignment 1`,
        description: `Implement problem set 1 for ${courseObj.title} and submit Github repository link.`,
        course: courseObj._id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxMarks: 50,
        fileUrl: 'https://drive.google.com/assignment_problem.pdf',
        createdBy: adminUser._id,
      });

      createdAssignments.push(assignmentDoc);

      const matchingStudents = createdStudents.filter((s) => s.department === courseObj.department);
      for (const st of matchingStudents) {
        await Submission.create({
          assignment: assignmentDoc._id,
          student: st._id,
          submissionText: 'Completed problem set with source code implementation.',
          fileUrl: 'https://github.com/student/assignment-submission',
          marksObtained: 42 + Math.floor(Math.random() * 8),
          feedback: 'Great solution! Good attention to edge cases.',
          status: 'graded',
        });
      }
    }
    console.log(`✅ ${createdAssignments.length} Assignments & student submissions seeded.`);

    // ------------------------------------------------------------------------
    // 8. Create Exams & Marks (Midterm, Internal, Practical, Semester) (Task 4 & 6)
    // ------------------------------------------------------------------------
    console.log('🎯 Seeding Exams & Batch Marks (Midterm, Internal, Practical, Semester)...');
    const examTypes = ['midterm', 'quiz', 'practical', 'final'];

    for (let cIdx = 0; cIdx < 10; cIdx++) {
      const courseObj = createdCourses[cIdx];
      const matchingStudents = createdStudents.filter((s) => s.department === courseObj.department);
      if (matchingStudents.length === 0) continue;

      for (const eType of examTypes) {
        const examDoc = await Exam.create({
          title: `${courseObj.courseCode} ${eType.toUpperCase()} Evaluation`,
          course: courseObj._id,
          examType: eType,
          examDate: new Date(),
          totalMarks: 100,
          passingMarks: 40,
          createdBy: adminUser._id,
        });

        for (const st of matchingStudents) {
          const score = 65 + Math.floor(Math.random() * 32); // 65-97 score range
          const pct = score;
          const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : 'D';

          await Mark.create({
            exam: examDoc._id,
            student: st._id,
            course: courseObj._id,
            marksObtained: score,
            totalMarks: 100,
            percentage: pct,
            grade,
            remarks: 'Strong performance in conceptual questions.',
            enteredBy: adminUser._id,
          });
        }
      }
    }
    console.log('✅ Exams & Student Marks seeded.');

    // ------------------------------------------------------------------------
    // 9. Create System Notifications (Task 6 & 12 Requirement)
    // ------------------------------------------------------------------------
    console.log('🔔 Seeding Notifications...');
    await Notification.create([
      {
        title: '🎉 Welcome to EduMentor AI Platform',
        message: 'Explore your student dashboard, daily timetable, AI assistant, and report cards.',
        type: 'announcement',
        targetRole: 'all',
      },
      {
        title: '📝 Midterm Exam Results Published',
        message: 'Midterm evaluation scores and calculated GPA have been updated.',
        type: 'marks_published',
        targetRole: 'student',
      },
      {
        title: '⏰ Attendance Warning',
        message: 'Maintain attendance above 85% to qualify for bonus internal marks.',
        type: 'attendance_warning',
        targetRole: 'student',
      },
    ]);
    console.log('✅ System Notifications seeded.');

    console.log('\n🎉 MASTER DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('─────────────────────────────────────────────────────────────────');
    console.log('🔑 ADMIN LOGIN CREDENTIALS:');
    console.log('   Email:    vishnuvishnu1727@gmail.com');
    console.log('   Password: Vishnu@2007');
    console.log('   Role:     admin');
    console.log('─────────────────────────────────────────────────────────────────');
    console.log('🔑 SAMPLE STUDENT LOGIN CREDENTIALS:');
    console.log('   Email:    student1@edumentor.edu');
    console.log('   Password: Password123!');
    console.log('─────────────────────────────────────────────────────────────────');
    console.log('🔑 SAMPLE TEACHER LOGIN CREDENTIALS:');
    console.log('   Email:    teacher1@edumentor.edu');
    console.log('   Password: Password123!');
    console.log('─────────────────────────────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding Error:', err);
    process.exit(1);
  }
}

seedMasterData();
