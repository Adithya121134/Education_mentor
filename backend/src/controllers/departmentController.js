const Department = require('../models/Department');

exports.getAllDepartments = async (req, res) => {
  const departments = await Department.find().sort({ code: 1 });

  // If DB empty, seed defaults
  if (departments.length === 0) {
    const defaultDepts = [
      { code: 'CS', name: 'Computer Science', headOfDepartment: 'Dr. Robert Vance', description: 'Computing, Software Engineering & AI' },
      { code: 'IT', name: 'Information Technology', headOfDepartment: 'Dr. Sarah Connor', description: 'Network Security & Web Tech' },
      { code: 'ECE', name: 'Electronics & Communication', headOfDepartment: 'Prof. Alan Turing', description: 'Embedded Systems & Microprocessors' },
      { code: 'ME', name: 'Mechanical Engineering', headOfDepartment: 'Dr. Grace Hopper', description: 'Robotics & Thermal Systems' },
      { code: 'CE', name: 'Civil Engineering', headOfDepartment: 'Dr. Nikola Tesla', description: 'Structural Engineering & Geotech' },
    ];
    const seeded = await Department.insertMany(defaultDepts);
    return res.status(200).json({ success: true, count: seeded.length, departments: seeded });
  }

  res.status(200).json({
    success: true,
    count: departments.length,
    departments,
  });
};

exports.createDepartment = async (req, res) => {
  const { code, name, headOfDepartment, description } = req.body;

  if (!code || !name) {
    return res.status(400).json({ success: false, message: 'Department code and name are required.' });
  }

  const existing = await Department.findOne({ $or: [{ code: code.toUpperCase() }, { name }] });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Department code or name already exists.' });
  }

  const department = await Department.create({
    code: code.toUpperCase(),
    name,
    headOfDepartment: headOfDepartment || 'To Be Assigned',
    description: description || '',
  });

  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    department,
  });
};

exports.updateDepartment = async (req, res) => {
  const department = await Department.findByIdAndUpdate(
    req.params.id,
    req.body,
    { returnDocument: 'after', runValidators: true }
  );

  if (!department) {
    return res.status(404).json({ success: false, message: 'Department not found.' });
  }

  res.status(200).json({
    success: true,
    message: 'Department updated successfully.',
    department,
  });
};

exports.deleteDepartment = async (req, res) => {
  const department = await Department.findByIdAndDelete(req.params.id);

  if (!department) {
    return res.status(404).json({ success: false, message: 'Department not found.' });
  }

  res.status(200).json({
    success: true,
    message: 'Department deleted successfully.',
  });
};
