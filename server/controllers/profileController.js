const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Vote = require('../models/Vote');

// @desc    Get student profile stats and details
// @route   GET /api/profile
// @access  Private (Student only)
exports.getStudentProfile = async (req, res) => {
  try {
    const studentId = req.user._id;

    // Fetch the User details
    const student = await User.findById(studentId).select('-password');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Count total complaints submitted by this student
    const totalComplaints = await Complaint.countDocuments({ createdBy: studentId });

    // Count total votes cast by this student
    const totalVotes = await Vote.countDocuments({ studentId });

    return res.json({
      success: true,
      data: {
        _id: student._id,
        name: student.name,
        email: student.email,
        department: student.department,
        totalComplaints,
        totalVotes,
        createdAt: student.createdAt
      }
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update student profile details
// @route   PUT /api/profile
// @access  Private (Student only)
exports.updateStudentProfile = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const { name, department, password } = req.body;

    if (name) student.name = name;
    if (department) student.department = department;
    if (password) student.password = password; // Hashing is handled by the pre-save hook in User model

    const updatedStudent = await student.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: updatedStudent._id,
        name: updatedStudent.name,
        email: updatedStudent.email,
        department: updatedStudent.department
      }
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
