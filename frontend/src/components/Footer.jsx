import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link
              to="/"
              className="brand-logo"
              style={{ color: '#FFFFFF', marginBottom: 14, display: 'inline-flex' }}
            >
              <span className="brand-mark">
                <Sparkles size={20} />
              </span>
              <span>PairUp</span>
            </Link>
            <p style={{ color: 'var(--lavender-200)', fontSize: '0.92rem', maxWidth: 300 }}>
              Find Your People. Share Your Passion. Connect with verified hobbyists, sports
              partners, study buddies, and weekend explorers near you.
            </p>
          </div>

          <div>
            <h4>Platform</h4>
            <Link to="/explore" className="footer-link">
              Explore Activities
            </Link>
            <Link to="/find-partner" className="footer-link">
              Find a Partner
            </Link>
            <Link to="/create-activity" className="footer-link">
              Host an Activity
            </Link>
            <Link to="/dashboard" className="footer-link">
              Dashboard
            </Link>
          </div>

          <div>
            <h4>Categories</h4>
            {CATEGORIES.slice(0, 5).map((cat) => (
              <Link key={cat} to={`/explore?category=${cat}`} className="footer-link">
                {cat}
              </Link>
            ))}
          </div>

          <div>
            <h4>Community</h4>
            <Link to="/requests" className="footer-link">
              Partner Requests
            </Link>
            <Link to="/chat" className="footer-link">
              Partner Chat
            </Link>
            <Link to="/register" className="footer-link">
              Join PairUp
            </Link>
            <Link to="/login" className="footer-link">
              Member Login
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PairUp. Built with the MERN Stack.</span>
          <span>Deep Purple • Lavender • Community First</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
