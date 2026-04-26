import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Search, Filter, CheckCircle, XCircle, Clock, User, Shield } from 'lucide-react';

const AdminPlayers = () => {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    team: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    fetchPlayers();
    fetchTeams();
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchPlayers();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [filters]);

  const fetchPlayers = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status) params.append('status', filters.status);
      if (filters.team) params.append('team', filters.team);

      const response = await axios.get(`/api/admin/players?${params}`);
      setPlayers(response.data);
    } catch (error) {
      console.error('Error fetching players:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await axios.get('/api/teams');
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const handleApprove = (player) => {
    setSelectedPlayer(player);
    setSelectedTeam(player.team?._id || '');
    setShowModal(true);
  };

  const handleReject = (player) => {
    setSelectedPlayer(player);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const submitApproval = async () => {
    try {
      await axios.put(`/api/admin/players/${selectedPlayer._id}/approve`, {
        teamId: selectedTeam || undefined
      });
      setShowModal(false);
      fetchPlayers();
    } catch (error) {
      console.error('Error approving player:', error);
      alert('Failed to approve player');
    }
  };

  const submitRejection = async () => {
    try {
      await axios.put(`/api/admin/players/${selectedPlayer._id}/reject`, {
        reason: rejectionReason
      });
      setShowRejectModal(false);
      fetchPlayers();
    } catch (error) {
      console.error('Error rejecting player:', error);
      alert('Failed to reject player');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge badge-success"><CheckCircle className="w-3 h-3 inline mr-1" /> Approved</span>;
      case 'rejected':
        return <span className="badge badge-danger"><XCircle className="w-3 h-3 inline mr-1" /> Rejected</span>;
      default:
        return <span className="badge badge-warning"><Clock className="w-3 h-3 inline mr-1" /> Pending</span>;
    }
  };

  const getPositionColor = (position) => {
    const colors = {
      'GK': 'bg-yellow-100 text-yellow-800',
      'DF': 'bg-blue-100 text-blue-800',
      'MF': 'bg-green-100 text-green-800',
      'FW': 'bg-red-100 text-red-800'
    };
    return colors[position] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Player Management</h1>
          <p className="text-gray-600">Review and manage player registrations</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card mb-6"
        >
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input pl-10"
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="select"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={filters.team}
              onChange={(e) => setFilters({ ...filters, team: e.target.value })}
              className="select"
            >
              <option value="">All Teams</option>
              {teams.map(team => (
                <option key={team._id} value={team._id}>{team.name}</option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* Players List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : players.length === 0 ? (
          <div className="card text-center py-12">
            <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No players found</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {players.map((player, index) => (
              <motion.div
                key={player._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card"
              >
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                  {/* Profile Picture */}
                  {player.profilePicture ? (
                    <img
                      src={`/api${player.profilePicture}`}
                      alt={player.fullName}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
                      <User className="w-8 h-8 text-white" />
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-gray-800">{player.fullName}</h3>
                      {getStatusBadge(player.verificationStatus)}
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getPositionColor(player.position)}`}>
                        {player.position}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm">{player.email}</p>
                    {player.team && (
                      <p className="text-sm text-primary mt-1">
                        <Shield className="w-4 h-4 inline mr-1" />
                        {player.team.name}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {player.verificationStatus === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(player)}
                          className="btn btn-primary"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(player)}
                          className="btn btn-outline border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </>
                    )}
                    {player.verificationStatus === 'approved' && !player.team && (
                      <button
                        onClick={() => handleApprove(player)}
                        className="btn btn-secondary"
                      >
                        <Shield className="w-4 h-4" />
                        Assign Team
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Approval Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="card max-w-md w-full"
          >
            <h3 className="text-xl font-bold mb-4">Approve Player</h3>
            <p className="text-gray-600 mb-4">
              Approving <strong>{selectedPlayer?.fullName}</strong>
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assign to Team (Optional)
              </label>
              <select
                value={selectedTeam}
                onChange={(e) => setSelectedTeam(e.target.value)}
                className="select"
              >
                <option value="">No team assignment</option>
                {teams.map(team => (
                  <option key={team._id} value={team._id}>{team.name}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={submitApproval}
                className="flex-1 btn btn-primary"
              >
                Approve Player
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="card max-w-md w-full"
          >
            <h3 className="text-xl font-bold mb-4 text-red-600">Reject Player</h3>
            <p className="text-gray-600 mb-4">
              Rejecting <strong>{selectedPlayer?.fullName}</strong>
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Rejection
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                rows={4}
                className="input resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={submitRejection}
                className="flex-1 btn btn-outline border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
              >
                Reject Player
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminPlayers;
