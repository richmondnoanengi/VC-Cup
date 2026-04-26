const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All routes require admin authentication
router.use(authMiddleware);
router.use(adminMiddleware);

// Get all players with filters
router.get('/players', adminController.getAllPlayers);

// Approve player
router.put('/players/:playerId/approve', adminController.approvePlayer);

// Reject player
router.put('/players/:playerId/reject', adminController.rejectPlayer);

// Get dashboard stats
router.get('/stats', adminController.getStats);

// Get team members
router.get('/teams/:teamId/members', adminController.getTeamMembers);

module.exports = router;
