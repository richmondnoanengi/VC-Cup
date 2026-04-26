const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const { authMiddleware } = require('../middleware/auth');

// Get all teams
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().sort({ teamNumber: 1 });
    res.json(teams);
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single team with members
router.get('/:teamId', async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId)
      .populate('players', 'fullName position profilePicture verificationStatus email');
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    
    res.json(team);
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
