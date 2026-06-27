const express = require('express');
const router = express.Router();
const { getDashboardData, updateStatus, updatePriority } = require('../controllers/adminController');
const { deleteComplaint } = require('../controllers/complaintController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Base route: /api/admin
router.get('/dashboard', protect, adminOnly, getDashboardData);
router.put('/complaints/:id/status', protect, adminOnly, updateStatus);
router.put('/complaints/:id/priority', protect, adminOnly, updatePriority);
router.delete('/complaints/:id', protect, adminOnly, deleteComplaint);

module.exports = router;
