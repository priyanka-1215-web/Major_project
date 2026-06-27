const mongoose = require('mongoose');

const VoteSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Enforce compound index to prevent duplicate voting
VoteSchema.index({ studentId: 1, complaintId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', VoteSchema);
