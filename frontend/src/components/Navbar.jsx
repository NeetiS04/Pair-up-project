import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  Users,
  PlusCircle,
  MessageSquare,
  LayoutDashboard,
  UserCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    success('Logged out successfully');
    setMobileOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMobile}>
          <span className="brand-mark">
            <Sparkles size={20} />
          </span>
          <span>PairUp</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Compass size={16} /> Explore
          </NavLink>
          <NavLink
            to="/find-partner"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Users size={16} /> Find Partners
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink
                to="/create-activity"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <PlusCircle size={16} /> Create
              </NavLink>
              <NavLink
                to="/requests"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <UserCheck size={16} /> Requests
              </NavLink>
              <NavLink
                to="/chat"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <MessageSquare size={16} /> Chat
              </NavLink>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <LayoutDashboard size={16} /> Dashboard
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated && user ? (
            <>
              <Link
                to={`/profile/${user._id}`}
                className="nav-link"
                style={{ padding: '4px 10px 4px 4px', border: '1px solid var(--grey-200)' }}
              >
                <Avatar src={user.profilePicture} name={user.name} size={30} />
                <span style={{ fontWeight: 600, color: 'var(--grey-900)' }}>
                  {user.name.split(' ')[0]}
                </span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <NavLink to="/explore" className="nav-link" onClick={closeMobile}>
          <Compass size={16} /> Explore Activities
        </NavLink>
        <NavLink to="/find-partner" className="nav-link" onClick={closeMobile}>
          <Users size={16} /> Find a Partner
        </NavLink>
        {isAuthenticated && user ? (
          <>
            <NavLink to="/create-activity" className="nav-link" onClick={closeMobile}>
              <PlusCircle size={16} /> Create Activity
            </NavLink>
            <NavLink to="/requests" className="nav-link" onClick={closeMobile}>
              <UserCheck size={16} /> Partner Requests
            </NavLink>
            <NavLink to="/chat" className="nav-link" onClick={closeMobile}>
              <MessageSquare size={16} /> Chat
            </NavLink>
            <NavLink to="/dashboard" className="nav-link" onClick={closeMobile}>
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            <NavLink to={`/profile/${user._id}`} className="nav-link" onClick={closeMobile}>
              <Avatar src={user.profilePicture} name={user.name} size={24} /> My Profile
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-danger btn-sm"
              style={{ marginTop: 8 }}
            >
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMobile} style={{ flex: 1 }}>
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMobile} style={{ flex: 1 }}>
              Sign up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
