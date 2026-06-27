const mongoose = require('mongoose');

const TimelineEntrySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'],
    required: true
  },
  changedAt: {
    type: Date,
    default: Date.now
  },
  remarks: {
    type: String,
    default: ''
  }
});

const ComplaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  department: {
    type: String,
    required: [true, 'Please select a department'],
    enum: [
      'Hostel',
      'Academic',
      'Transport',
      'Library',
      'Laboratory',
      'Sports',
      'Canteen',
      'Electricity',
      'Internet',
      'Others'
    ]
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Water',
      'Electricity',
      'Internet',
      'Furniture',
      'Food',
      'Washroom',
      'Cleaning',
      'Security',
      'Maintenance',
      'Others'
    ]
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending'
  },
  image: {
    type: String, // Path to local file in uploads folder
    default: ''
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  voteCount: {
    type: Number,
    default: 0
  },
  timeline: [TimelineEntrySchema]
}, {
  timestamps: true // Automatically manages createdAt and updatedAt
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
