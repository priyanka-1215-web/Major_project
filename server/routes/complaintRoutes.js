const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  voteComplaint,
  removeVote
} = require('../controllers/complaintController');
const { protect, studentOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Base route: /api/complaints
router.route('/')
  .post(protect, studentOnly, upload.single('image'), createComplaint)
  .get(protect, getComplaints);

router.route('/:id')
  .get(protect, getComplaintById)
  .put(protect, updateComplaint)
  .delete(protect, deleteComplaint);

router.route('/:id/vote')
  .post(protect, studentOnly, voteComplaint)
  .delete(protect, studentOnly, removeVote);

module.exports = router;
