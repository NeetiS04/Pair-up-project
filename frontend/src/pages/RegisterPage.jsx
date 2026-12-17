import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, EXPERIENCE_LEVELS, AVAILABILITY_OPTIONS } from '../utils/constants';

const RegisterPage = () => {
  const { register, isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    location: '',
    bio: '',
    experienceLevel: 'Beginner',
    interests: [],
    availability: ['Weekends'],
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((i) => i !== value) : [...prev[field], value],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (form.name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters)');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    if (form.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        location: form.location.trim(),
      });
      success('Account created! Welcome to PairUp.');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setErrorMsg(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="card" style={{ padding: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="brand-mark" style={{ margin: '0 auto 14px', width: 46, height: 46 }}>
              <Sparkles size={22} />
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: 6 }}>Create your PairUp account</h1>
            <p style={{ color: 'var(--grey-600)', fontSize: '0.94rem' }}>
              Tell us what you love doing so we can recommend the best partners for you.
            </p>
          </div>

          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Priya Menon"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  placeholder="priya@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password (min 6 chars) *
                </label>
                <input
                  id="reg-password"
                  type="password"
                  className="form-input"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-location">
                  City / Neighborhood
                </label>
                <input
                  id="reg-location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Bengaluru, Indiranagar"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-level">
                Experience Level
              </label>
              <select
                id="reg-level"
                className="form-select"
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select Your Interests</label>
              <div className="chip-list">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${form.interests.includes(cat) ? 'selected' : ''}`}
                    onClick={() => toggleItem('interests', cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">When Are You Usually Available?</label>
              <div className="chip-list">
                {AVAILABILITY_OPTIONS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`chip ${form.availability.includes(slot) ? 'selected' : ''}`}
                    onClick={() => toggleItem('availability', slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-bio">
                Short Bio
              </label>
              <textarea
                id="reg-bio"
                className="form-textarea"
                rows={3}
                placeholder="Tell potential partners what hobbies or goals you are excited about..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 8 }}
              disabled={submitting}
            >
              <UserPlus size={18} />
              {submitting ? 'Creating Account...' : 'Join PairUp'}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: 22,
              fontSize: '0.92rem',
              color: 'var(--grey-600)',
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--purple-700)', fontWeight: 600 }}>
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
