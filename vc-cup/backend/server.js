const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const teamRoutes = require('./routes/teamRoutes');
const Team = require('./models/Team');
const User = require('./models/User');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    initializeTeams();
  })
  .catch(err => console.error('MongoDB connection error:', err));

// Initialize 16 teams if they don't exist
async function initializeTeams() {
  try {
    const count = await Team.countDocuments();
    if (count === 0) {
      const teams = [];
      for (let i = 1; i <= 16; i++) {
        teams.push({
          name: `Team ${i}`,
          teamNumber: i,
          maxPlayers: 25
        });
      }
      await Team.insertMany(teams);
      console.log('16 teams created successfully');
      
      // Create default admin if not exists
      const bcrypt = require('bcryptjs');
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount === 0) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
          fullName: 'Admin User',
          email: 'admin@vccup.com',
          password: hashedPassword,
          role: 'admin'
        });
        console.log('Default admin created: admin@vccup.com / admin123');
      }
    }
  } catch (error) {
    console.error('Error initializing teams:', error);
  }
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/teams', teamRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'VC Cup API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
