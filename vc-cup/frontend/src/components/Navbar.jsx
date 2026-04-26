import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Trophy, Shield, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-gradient-to-r from-primary to-primary-dark text-white shadow-lg sticky top-0 z-50"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
            <Trophy className="w-8 h-8 text-secondary animate-pulse-slow" />
            <span className="bg-gradient-to-r from-secondary to-yellow-300 bg-clip-text text-transparent">
              VC Cup
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/player/dashboard'}
                  className="flex items-center gap-2 hover:text-secondary transition-colors"
                >
                  {isAdmin ? (
                    <><Shield className="w-5 h-5" /> <span className="hidden sm:inline">Admin</span></>
                  ) : (
                    <><User className="w-5 h-5" /> <span className="hidden sm:inline">Dashboard</span></>
                  )}
                </Link>
                
                {isAdmin && (
                  <Link
                    to="/admin/players"
                    className="flex items-center gap-2 hover:text-secondary transition-colors"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    <span className="hidden sm:inline">Players</span>
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hover:text-secondary transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-secondary"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
