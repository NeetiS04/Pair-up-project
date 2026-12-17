import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PartnerCard from '../components/PartnerCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { CATEGORIES, AVAILABILITY_OPTIONS, EXPERIENCE_LEVELS } from '../utils/constants';

const FindPartnerPage = () => {
  const { isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();

  const [search, setSearch] = useState('');
  const [interest, setInterest] = useState('All');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('All');
  const [experienceLevel, setExperienceLevel] = useState('All');

  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);

  // Request Modal
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [requestMsg, setRequestMsg] = useState('');

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (interest !== 'All') params.set('interest', interest);
      if (location.trim()) params.set('location', location.trim());
      if (availability !== 'All') params.set('availability', availability);
      if (experienceLevel !== 'All') params.set('experienceLevel', experienceLevel);

      if (isAuthenticated) {
        const { data } = await api.get(`/users/matches?${params.toString()}`);
        setPartners(data.matches || []);
      } else {
        const { data } = await api.get(`/users?${params.toString()}`);
        setPartners(data.users || []);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load partners');
    } finally {
      setLoading(false);
    }
  }, [search, interest, location, availability, experienceLevel, isAuthenticated, showError]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPartners();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchPartners]);

  const openRequestModal = (partner) => {
    if (!isAuthenticated) {
      showError('Please log in to send partner requests');
      return;
    }
    setSelectedPartner(partner);
    setRequestMsg(
      `Hey ${partner.name.split(' ')[0]}! We share similar interests and availability—would love to pair up!`
    );
  };

  const submitPartnerRequest = async (e) => {
    e.preventDefault();
    if (!selectedPartner) return;
    setSendingId(selectedPartner._id);
    try {
      await api.post('/requests', {
        receiverId: selectedPartner._id,
        message: requestMsg,
      });
      success(`Partner request sent to ${selectedPartner.name}!`);
      setPartners((prev) =>
        prev.map((p) =>
          p._id === selectedPartner._id ? { ...p, relationshipStatus: 'pending_sent' } : p
        )
      );
      setSelectedPartner(null);
    } catch (err) {
      showError(err.response?.data?.message || 'Could not send partner request');
    } finally {
      setSendingId(null);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setInterest('All');
    setLocation('');
    setAvailability('All');
    setExperienceLevel('All');
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Sparkles size={20} color="#DDD6FE" />
            <span style={{ fontSize: '0.88rem', color: '#DDD6FE', fontWeight: 600 }}>
              {isAuthenticated
                ? 'Personalized compatibility ranking active'
                : 'Log in to unlock personalized match scores'}
            </span>
          </div>
          <h1>Find a Partner</h1>
          <p>
            Connect with people matched by shared interests, neighborhood, experience level, and
            weekly availability.
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 72 }}>
        {!isAuthenticated && (
          <div
            className="alert alert-info"
            style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
          >
            <span>
              Sign in to see your compatibility percentage with each user and send partner requests.
            </span>
            <Link to="/login" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          </div>
        )}

        <div className="filter-bar">
          <div className="form-grid-3" style={{ marginBottom: 14 }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={17}
                color="var(--grey-400)"
                style={{ position: 'absolute', left: 13, top: 13 }}
              />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Search by name, skill, or bio..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <input
              type="text"
              className="form-input"
              placeholder="Filter by city or area..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <div style={{ display: 'flex', gap: 10 }}>
              <select
                className="form-select"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              >
                <option value="All">Any Availability</option>
                {AVAILABILITY_OPTIONS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>

              <select
                className="form-select"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="All">All Levels</option>
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div className="chip-list">
              {['All', ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${interest === cat ? 'selected' : ''}`}
                  onClick={() => setInterest(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Finding compatible partners..." />
        ) : partners.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <h3 style={{ marginBottom: 8 }}>No partners match those filters</h3>
            <p style={{ color: 'var(--grey-600)', marginBottom: 18 }}>
              Try broadening your location or interest filter.
            </p>
            <button type="button" onClick={resetFilters} className="btn btn-outline">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {partners.map((partner) => (
              <PartnerCard
                key={partner._id}
                partner={partner}
                onSendRequest={openRequestModal}
                sendingId={sendingId}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedPartner)}
        onClose={() => setSelectedPartner(null)}
        title={`Send Partner Request to ${selectedPartner?.name || ''}`}
      >
        <form onSubmit={submitPartnerRequest}>
          <div className="form-group">
            <label className="form-label" htmlFor="req-message">
              Personalize Your Message
            </label>
            <textarea
              id="req-message"
              className="form-textarea"
              value={requestMsg}
              onChange={(e) => setRequestMsg(e.target.value)}
              placeholder="Introduce yourself and suggest an activity..."
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              onClick={() => setSelectedPartner(null)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" disabled={Boolean(sendingId)} className="btn btn-primary">
              {sendingId ? 'Sending...' : 'Send Partner Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FindPartnerPage;
