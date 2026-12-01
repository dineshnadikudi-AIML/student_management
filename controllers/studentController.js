const Student = require("../models/Student");
const { asyncHandler } = require("../utils/errorHandler");

// @desc    Get all students (with search, filter & pagination)
// @route   GET /api/students
// @access  Public
const getAllStudents = asyncHandler(async (req, res) => {
  const { department, year, status, search, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { rollNumber: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Student.countDocuments(filter);

  const students = await Student.find(filter)
    .sort("-createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / parseInt(limit)),
    count: students.length,
    students,
  });
});

// @desc    Get single student by ID
// @route   GET /api/students/:id
// @access  Public
const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);

  if (!student) {
    return res
      .status(404)
      .json({ success: false, message: "Student not found." });
  }

  res.status(200).json({ success: true, student });
});

// @desc    Create a new student
// @route   POST /api/students
// @access  Public
const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);

  res.status(201).json({
    success: true,
    message: "Student created successfully.",
    student,
  });
});

// @desc    Update a student by ID
// @route   PUT /api/students/:id
// @access  Public
const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!student) {
    return res
      .status(404)
      .json({ success: false, message: "Student not found." });
  }

  res.status(200).json({
    success: true,
    message: "Student updated successfully.",
    student,
  });
});

// @desc    Delete a student by ID
// @route   DELETE /api/students/:id
// @access  Public
const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    return res
      .status(404)
      .json({ success: false, message: "Student not found." });
  }

  res.status(200).json({
    success: true,
    message: "Student deleted successfully.",
  });
});

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
