const Complaint = require('../models/Complaint');

// @desc    Get admin dashboard metrics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
exports.getDashboardData = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const urgentComplaints = await Complaint.countDocuments({ priority: 'Urgent' });

    // Find the complaint with the highest voteCount
    const mostVoted = await Complaint.findOne()
      .sort({ voteCount: -1, createdAt: -1 })
      .populate('createdBy', 'name email department');

    return res.json({
      success: true,
      data: {
        totalComplaints,
        pendingComplaints,
        resolvedComplaints,
        urgentComplaints,
        mostVoted: mostVoted || null
      }
    });
  } catch (error) {
    console.error('Admin Dashboard Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update complaint status and record to timeline
// @route   PUT /api/admin/complaints/:id/status
// @access  Private (Admin only)
exports.updateStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.status = status;
    
    // Add timeline log
    complaint.timeline.push({
      status: status,
      remarks: remarks || `Complaint status set to "${status}"`
    });

    const updatedComplaint = await complaint.save();

    return res.json({
      success: true,
      message: 'Status updated successfully',
      data: updatedComplaint
    });
  } catch (error) {
    console.error('Update Status Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update complaint priority
// @route   PUT /api/admin/complaints/:id/priority
// @access  Private (Admin only)
exports.updatePriority = async (req, res) => {
  try {
    const { priority } = req.body;

    if (!['Low', 'Medium', 'High', 'Urgent'].includes(priority)) {
      return res.status(400).json({ success: false, message: 'Invalid priority value' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.priority = priority;

    // Log priority update to timeline for history tracking
    complaint.timeline.push({
      status: complaint.status,
      remarks: `Priority level updated to "${priority}" by Admin`
    });

    const updatedComplaint = await complaint.save();

    return res.json({
      success: true,
      message: 'Priority updated successfully',
      data: updatedComplaint
    });
  } catch (error) {
    console.error('Update Priority Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
