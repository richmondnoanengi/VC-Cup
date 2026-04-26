const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'vc-cup-secret-key';

// In-memory "database"
const db = {
  users: [],
  profiles: [],
  teams: Array.from({ length: 16 }, (_, i) => ({
    _id: `team-${i + 1}`,
    name: `Team ${i + 1}`,
    maxPlayers: 11,
    currentPlayers: 0
  }))
};

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Helper functions
const generateId = () => Math.random().toString(36).substr(2, 9);
const generateToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, role = 'player' } = req.body;
    
    if (db.users.find(u => u.email === email)) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: generateId(),
      email,
      password: hashedPassword,
      role,
      isVerified: false,
      profileComplete: false,
      createdAt: new Date()
    };
    
    db.users.push(user);
    const token = generateToken(user._id);
    
    res.status(201).json({
      _id: user._id,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = db.users.find(u => u.email === email);
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = generateToken(user._id);
    
    res.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      profileComplete: user.profileComplete,
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Auth middleware
const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.users.find(u => u._id === decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token failed' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' });
  }
};

// Player Routes
app.get('/api/players/profile', protect, (req, res) => {
  const profile = db.profiles.find(p => p.userId === req.user._id);
  if (!profile) return res.status(404).json({ message: 'Profile not found' });
  
  const user = db.users.find(u => u._id === profile.userId);
  const team = db.teams.find(t => t._id === profile.teamId);
  
  res.json({ ...profile, userId: { email: user.email }, teamId: team });
});

app.put('/api/players/profile', protect, (req, res) => {
  const { fullName, position, teamId, profilePicture } = req.body;
  
  let profile = db.profiles.find(p => p.userId === req.user._id);
  
  if (profile) {
    profile.fullName = fullName || profile.fullName;
    profile.position = position || profile.position;
    profile.teamId = teamId || profile.teamId;
    if (profilePicture) profile.profilePicture = profilePicture;
    profile.verificationStatus = 'pending';
  } else {
    profile = {
      _id: generateId(),
      userId: req.user._id,
      fullName,
      position,
      teamId,
      profilePicture,
      verificationStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    db.profiles.push(profile);
    
    const user = db.users.find(u => u._id === req.user._id);
    user.profileComplete = true;
  }
  
  const user = db.users.find(u => u._id === profile.userId);
  const team = db.teams.find(t => t._id === profile.teamId);
  
  res.json({ ...profile, userId: { email: user.email }, teamId: team });
});

app.get('/api/players/team-members', protect, (req, res) => {
  const profile = db.profiles.find(p => p.userId === req.user._id);
  if (!profile || !profile.teamId) {
    return res.status(404).json({ message: 'No team assigned' });
  }
  
  const members = db.profiles.filter(p => 
    p.teamId === profile.teamId && p.verificationStatus === 'approved'
  );
  
  res.json(members.map(m => {
    const user = db.users.find(u => u._id === m.userId);
    return { ...m, userId: { email: user.email } };
  }));
});

app.get('/api/teams', (req, res) => {
  res.json(db.teams);
});

// Admin Routes
app.get('/api/admin/players', protect, admin, (req, res) => {
  const players = db.profiles.map(p => {
    const user = db.users.find(u => u._id === p.userId);
    const team = db.teams.find(t => t._id === p.teamId);
    return { ...p, userId: { email: user.email }, teamId: team };
  });
  res.json(players);
});

app.put('/api/admin/approve/:playerId', protect, admin, (req, res) => {
  const profile = db.profiles.find(p => p._id === req.params.playerId);
  if (!profile) return res.status(404).json({ message: 'Player not found' });
  
  profile.verificationStatus = 'approved';
  const user = db.users.find(u => u._id === profile.userId);
  user.isVerified = true;
  
  res.json(profile);
});

app.put('/api/admin/reject/:playerId', protect, admin, (req, res) => {
  const profile = db.profiles.find(p => p._id === req.params.playerId);
  if (!profile) return res.status(404).json({ message: 'Player not found' });
  
  profile.verificationStatus = 'rejected';
  res.json({ message: 'Player rejected' });
});

app.get('/api/admin/stats', protect, admin, (req, res) => {
  res.json({
    totalPlayers: db.profiles.length,
    approvedPlayers: db.profiles.filter(p => p.verificationStatus === 'approved').length,
    pendingPlayers: db.profiles.filter(p => p.verificationStatus === 'pending').length,
    rejectedPlayers: db.profiles.filter(p => p.verificationStatus === 'rejected').length,
    totalTeams: db.teams.length
  });
});

// Create admin endpoint (for initial setup)
app.post('/api/create-admin', async (req, res) => {
  const { email, password } = req.body;
  
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = {
    _id: generateId(),
    email,
    password: hashedPassword,
    role: 'admin',
    isVerified: true,
    profileComplete: true,
    createdAt: new Date()
  };
  
  db.users.push(admin);
  res.json({ message: 'Admin created successfully', email: admin.email });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 Using in-memory storage (data resets on restart)`);
  console.log(`🔧 Create admin: POST /api/create-admin with {email, password}`);
});
