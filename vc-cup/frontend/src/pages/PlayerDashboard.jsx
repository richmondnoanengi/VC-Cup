import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { User, Mail, Shield, CheckCircle, XCircle, Clock, Users, Trophy } from 'lucide-react';

const PlayerDashboard = () => {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.team?._id) {
      fetchTeamMembers();
    }
    setLoading(false);
  }, [user]);

  const fetchTeamMembers = async () => {
    try {
      const response = await axios.get(`/api/teams/${user.team._id}`);
      setTeamMembers(response.data.players || []);
    } catch (error) {
      console.error('Error fetching team members:', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge badge-success"><CheckCircle className="w-4 h-4 inline mr-1" /> Approved</span>;
      case 'rejected':
        return <span className="badge badge-danger"><XCircle className="w-4 h-4 inline mr-1" /> Rejected</span>;
      default:
        return <span className="badge badge-warning"><Clock className="w-4 h-4 inline mr-1" /> Pending</span>;
    }
  };

  const getPositionIcon = (position) => {
    const colors = {
      'GK': 'bg-yellow-100 text-yellow-800',
      'DF': 'bg-blue-100 text-blue-800',
      'MF': 'bg-green-100 text-green-800',
      'FW': 'bg-red-100 text-red-800'
    };
    return colors[position] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Welcome, {user?.fullName}!
          </h1>
          <p className="text-gray-600">Your VC Cup Player Dashboard</p>
        </motion.div>

        {/* Profile Card */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="card">
              <div className="text-center">
                {user?.profilePicture ? (
                  <img
                    src={`/api${user.profilePicture}`}
                    alt={user.fullName}
                    className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-primary mb-4"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full mx-auto bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center mb-4">
                    <User className="w-16 h-16 text-white" />
                  </div>
                )}
                
                <h2 className="text-2xl font-bold text-gray-800">{user?.fullName}</h2>
                <p className="text-gray-600 mb-4">{user?.email}</p>
                
                <div className={`inline-block px-4 py-2 rounded-full ${getPositionIcon(user?.position)} font-semibold mb-4`}>
                  {user?.position}
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-500 mb-2">Verification Status</p>
                  {getStatusBadge(user?.verificationStatus)}
                </div>

                {user?.verificationStatus === 'rejected' && user?.rejectionReason && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    <strong>Reason:</strong> {user.rejectionReason}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Team Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="card h-full">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-secondary" />
                Team Information
              </h3>

              {user?.team ? (
                <>
                  <div className="bg-gradient-to-r from-primary to-primary-dark text-white p-6 rounded-lg mb-6">
                    <h4 className="text-3xl font-bold">{user.team.name}</h4>
                    <p className="opacity-90 mt-2">Team #{user.team.teamNumber}</p>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Team Members ({teamMembers.length})
                    </h4>
                    
                    {teamMembers.length > 0 ? (
                      <div className="grid sm:grid-cols-2 gap-4">
                        {teamMembers.map((member, index) => (
                          <motion.div
                            key={member._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center gap-3 p-3 rounded-lg ${member._id === user._id ? 'bg-primary/10 border-2 border-primary' : 'bg-gray-50'}`}
                          >
                            {member.profilePicture ? (
                              <img
                                src={`/api${member.profilePicture}`}
                                alt={member.fullName}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                                <User className="w-6 h-6 text-gray-600" />
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-semibold text-gray-800">{member.fullName}</p>
                              <p className="text-sm text-gray-500">{member.position}</p>
                            </div>
                            {member._id === user._id && (
                              <span className="text-xs bg-primary text-white px-2 py-1 rounded">You</span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No other team members yet</p>
                        <p className="text-sm">More players will appear here once they join your team</p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <Trophy className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h4 className="text-xl font-semibold text-gray-700 mb-2">No Team Assigned Yet</h4>
                  <p className="text-gray-500">
                    {user?.verificationStatus === 'pending' 
                      ? 'Please wait for admin approval. Once approved, you will be assigned to a team.'
                      : 'The admin will assign you to a team soon.'}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold text-gray-800 truncate">{user?.email}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Position</p>
                <p className="font-semibold text-gray-800">{user?.position}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Teammates</p>
                <p className="font-semibold text-gray-800">{teamMembers.length - 1 || 0} other players</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PlayerDashboard;
