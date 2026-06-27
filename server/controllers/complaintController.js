const Complaint = require('../models/Complaint');
const Vote = require('../models/Vote');
const fs = require('fs');
const path = require('path');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Student only)
exports.createComplaint = async (req, res) => {
  try {
    const { title, description, department, category, isAnonymous } = req.body;

    // Check file upload
    let imagePath = '';
    if (req.file) {
      // Store relative path
      imagePath = `/uploads/${req.file.filename}`;
    }

    const complaint = new Complaint({
      title,
      description,
      department,
      category,
      isAnonymous: isAnonymous === 'true' || isAnonymous === true,
      createdBy: req.user._id,
      image: imagePath,
      status: 'Pending',
      priority: 'Medium', // Default priority
      timeline: [
        {
          status: 'Pending',
          remarks: 'Complaint registered successfully'
        }
      ]
    });

    const savedComplaint = await complaint.save();
    return res.status(201).json({ success: true, data: savedComplaint });
  } catch (error) {
    console.error('Create Complaint Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all complaints with search and filters
// @route   GET /api/complaints
// @access  Private (Student & Admin)
exports.getComplaints = async (req, res) => {
  try {
    const { search, department, category, status, priority, sort } = req.query;

    let query = {};

    // 1. Search filter (title, description, department, category)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // 2. Exact match filters
    if (department) query.department = department;
    if (category) query.category = category;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    // Build query builder
    let complaintsQuery = Complaint.find(query);

    // 3. Sorting (default: newest first, can sort by voteCount for "most voted")
    if (sort === 'votes') {
      complaintsQuery = complaintsQuery.sort({ voteCount: -1, createdAt: -1 });
    } else {
      complaintsQuery = complaintsQuery.sort({ createdAt: -1 });
    }

    // Populate creator (only select name, email, department)
    complaintsQuery = complaintsQuery.populate('createdBy', 'name email department');

    let complaints = await complaintsQuery;

    // Mask creator information for anonymous complaints if requested by someone else
    complaints = complaints.map(complaint => {
      const isCreator = req.user.role === 'student' && complaint.createdBy && complaint.createdBy._id.toString() === req.user._id.toString();
      const isAdmin = req.user.role === 'admin';

      if (complaint.isAnonymous && !isCreator && !isAdmin) {
        // Clone and mask
        const complaintObj = complaint.toObject();
        complaintObj.createdBy = { name: 'Anonymous Student', email: '', department: complaint.department };
        return complaintObj;
      }
      return complaint;
    });

    return res.json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    console.error('Get Complaints Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      'createdBy',
      'name email department'
    );

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check if the current user has voted
    const hasVoted = await Vote.findOne({
      studentId: req.user._id,
      complaintId: complaint._id
    });

    const complaintObj = complaint.toObject();
    complaintObj.hasVoted = !!hasVoted;

    // Mask creator if anonymous
    const isCreator = req.user.role === 'student' && complaint.createdBy && complaint.createdBy._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (complaint.isAnonymous && !isCreator && !isAdmin) {
      complaintObj.createdBy = { name: 'Anonymous Student', email: '', department: complaint.department };
    }

    return res.json({ success: true, data: complaintObj });
  } catch (error) {
    console.error('Get Complaint By ID Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update complaint details (priority / status updated separately by admin, but can also have general update if needed)
// @route   PUT /api/complaints/:id
// @access  Private
exports.updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check authorization: only admin or the student creator (if pending) can edit
    if (req.user.role === 'student' && complaint.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this complaint' });
    }

    const { title, description, department, category } = req.body;

    complaint.title = title || complaint.title;
    complaint.description = description || complaint.description;
    complaint.department = department || complaint.department;
    complaint.category = category || complaint.category;

    const updated = await complaint.save();
    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update Complaint Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a complaint
// @route   DELETE /api/complaints/:id
// @access  Private
exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check authorization: only admin or the student creator can delete
    if (req.user.role === 'student' && complaint.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this complaint' });
    }

    // Delete uploaded image file if exists
    if (complaint.image) {
      const filePath = path.join(__dirname, '..', complaint.image);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Delete all votes associated with this complaint
    await Vote.deleteMany({ complaintId: complaint._id });

    // Delete complaint
    await Complaint.findByIdAndDelete(req.params.id);

    return res.json({ success: true, message: 'Complaint and associated votes deleted successfully' });
  } catch (error) {
    console.error('Delete Complaint Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Vote for a complaint
// @route   POST /api/complaints/:id/vote
// @access  Private (Student only)
exports.voteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Enforce student only voting
    if (req.user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can vote' });
    }

    // Check if user already voted
    const existingVote = await Vote.findOne({
      studentId: req.user._id,
      complaintId: complaint._id
    });

    if (existingVote) {
      return res.status(400).json({ success: false, message: 'You have already voted for this complaint' });
    }

    // Create Vote
    await Vote.create({
      studentId: req.user._id,
      complaintId: complaint._id
    });

    // Increment vote count in Complaint
    complaint.voteCount += 1;
    await complaint.save();

    return res.json({
      success: true,
      message: 'Vote added successfully',
      voteCount: complaint.voteCount,
      hasVoted: true
    });
  } catch (error) {
    console.error('Vote Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove vote from a complaint
// @route   DELETE /api/complaints/:id/vote
// @access  Private (Student only)
exports.removeVote = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (req.user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can remove votes' });
    }

    // Find and delete Vote
    const deletedVote = await Vote.findOneAndDelete({
      studentId: req.user._id,
      complaintId: complaint._id
    });

    if (!deletedVote) {
      return res.status(400).json({ success: false, message: 'You have not voted for this complaint' });
    }

    // Decrement vote count (avoid negative vote count)
    complaint.voteCount = Math.max(0, complaint.voteCount - 1);
    await complaint.save();

    return res.json({
      success: true,
      message: 'Vote removed successfully',
      voteCount: complaint.voteCount,
      hasVoted: false
    });
  } catch (error) {
    console.error('Remove Vote Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
