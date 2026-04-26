import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Users, CheckCircle, XCircle, Clock, Trophy, UserCheck, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Players',
      value: stats?.totalPlayers || 0,
      icon: <Users className="w-8 h-8" />,
      color: 'bg-blue-500',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Approved',
      value: stats?.approvedPlayers || 0,
      icon: <CheckCircle className="w-8 h-8" />,
      color: 'bg-green-500',
      gradient: 'from-green-500 to-green-600'
    },
    {
      title: 'Pending',
      value: stats?.pendingPlayers || 0,
      icon: <Clock className="w-8 h-8" />,
      color: 'bg-yellow-500',
      gradient: 'from-yellow-500 to-yellow-600'
    },
    {
      title: 'Rejected',
      value: stats?.rejectedPlayers || 0,
      icon: <XCircle className="w-8 h-8" />,
      color: 'bg-red-500',
      gradient: 'from-red-500 to-red-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage players and teams for VC Cup</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <div className={`w-16 h-16 rounded-full ${stat.color} bg-opacity-10 flex items-center justify-center ${stat.color.replace('bg-', 'text-')}`}>
                  {stat.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Teams Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-secondary" />
            Teams Overview
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats?.teamsWithCounts?.map((team, index) => (
              <motion.div
                key={team._id || index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className="bg-gradient-to-br from-primary to-primary-dark text-white p-4 rounded-lg"
              >
                <h3 className="font-bold text-lg">{team.name}</h3>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm opacity-90">Players</span>
                  <span className="text-2xl font-bold">{team.playerCount || 0}</span>
                </div>
                <div className="mt-2 bg-white/20 rounded-full h-2">
                  <div 
                    className="bg-secondary h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((team.playerCount / 25) * 100, 100)}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="card"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" />
              Pending Approvals
            </h3>
            <p className="text-gray-600 mb-4">
              You have <span className="font-bold text-primary">{stats?.pendingPlayers || 0}</span> players waiting for approval
            </p>
            <a href="/admin/players" className="btn btn-primary">
              Review Players
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="card"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-secondary" />
              Registration Rate
            </h3>
            <p className="text-gray-600 mb-4">
              {stats?.approvedPlayers || 0} out of {stats?.totalPlayers || 0} players approved
            </p>
            <div className="bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-500"
                style={{ 
                  width: `${stats?.totalPlayers ? ((stats.approvedPlayers / stats.totalPlayers) * 100) : 0}%` 
                }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
