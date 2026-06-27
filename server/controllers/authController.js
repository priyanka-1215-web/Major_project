const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// Helper to generate JWT
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret123', {
    expiresIn: '30d'
  });
};

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
exports.registerStudent = async (req, res) => {
  const { name, email, password, department } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Student with this email already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      department
    });

    if (user) {
      return res.status(201).json({
        success: true,
        token: generateToken(user._id, 'student'),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          department: user.department,
          role: 'student'
        }
      });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid student data' });
    }
  } catch (error) {
    console.error('Register Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth student & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginStudent = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    return res.json({
      success: true,
      token: generateToken(user._id, 'student'),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: 'student'
      }
    });
  } catch (error) {
    console.error('Student Login Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth admin & get token
// @route   POST /api/auth/admin/login
// @access  Public
exports.loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if admin exists
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid admin email or password' });
    }

    // Check password
    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin email or password' });
    }

    return res.json({
      success: true,
      token: generateToken(admin._id, 'admin'),
      user: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin Login Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
