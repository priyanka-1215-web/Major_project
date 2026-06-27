const express = require('express');
const router = express.Router();
const { getStudentProfile, updateStudentProfile } = require('../controllers/profileController');
const { protect, studentOnly } = require('../middleware/authMiddleware');

// Base route: /api/profile
router.route('/')
  .get(protect, studentOnly, getStudentProfile)
  .put(protect, studentOnly, updateStudentProfile);

module.exports = router;
