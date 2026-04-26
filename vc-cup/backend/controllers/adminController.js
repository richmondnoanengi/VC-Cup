const User = require('../models/User');
const Team = require('../models/Team');

// Get all players (admin only)
exports.getAllPlayers = async (req, res) => {
  try {
    const { team, status, search } = req.query;
    
    let query = { role: 'player' };
    
    if (team) {
      query.team = team;
    }
    
    if (status) {
      query.verificationStatus = status;
    }
    
    if (search) {
      query.fullName = { $regex: search, $options: 'i' };
    }

    const players = await User.find(query)
      .populate('team', 'name teamNumber')
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(players);
  } catch (error) {
    console.error('Get all players error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Approve player (admin only)
exports.approvePlayer = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { teamId } = req.body;

    const player = await User.findById(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    if (teamId) {
      // Assign to team
      const team = await Team.findById(teamId);
      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }

      if (team.players.length >= team.maxPlayers) {
        return res.status(400).json({ message: 'Team is full' });
      }

      player.team = teamId;
      team.players.push(playerId);
      await team.save();
    }

    player.verificationStatus = 'approved';
    player.rejectionReason = '';
    await player.save();

    res.json({
      message: 'Player approved successfully',
      player
    });
  } catch (error) {
    console.error('Approve player error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reject player (admin only)
exports.rejectPlayer = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { reason } = req.body;

    const player = await User.findByIdAndUpdate(
      playerId,
      {
        verificationStatus: 'rejected',
        rejectionReason: reason || 'No reason provided'
      },
      { new: true }
    ).select('-password');

    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    res.json({
      message: 'Player rejected',
      player
    });
  } catch (error) {
    console.error('Reject player error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get dashboard stats (admin only)
exports.getStats = async (req, res) => {
  try {
    const totalPlayers = await User.countDocuments({ role: 'player' });
    const approvedPlayers = await User.countDocuments({ role: 'player', verificationStatus: 'approved' });
    const pendingPlayers = await User.countDocuments({ role: 'player', verificationStatus: 'pending' });
    const rejectedPlayers = await User.countDocuments({ role: 'player', verificationStatus: 'rejected' });
    const totalTeams = await Team.countDocuments();
    
    const teamsWithCounts = await Team.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: 'team',
          as: 'players'
        }
      },
      {
        $project: {
          name: 1,
          teamNumber: 1,
          playerCount: { $size: '$players' }
        }
      }
    ]);

    res.json({
      totalPlayers,
      approvedPlayers,
      pendingPlayers,
      rejectedPlayers,
      totalTeams,
      teamsWithCounts
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get team members
exports.getTeamMembers = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId)
      .populate('players', 'fullName position profilePicture verificationStatus');

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(team);
  } catch (error) {
    console.error('Get team members error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
