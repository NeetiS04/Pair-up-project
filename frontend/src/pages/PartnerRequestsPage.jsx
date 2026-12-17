import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, MessageSquare, Clock, Star, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { formatRelativeTime } from '../utils/constants';

const PartnerRequestsPage = () => {
  const { success, error: showError } = useToast();

  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('received');
  const [statusFilter, setStatusFilter] = useState('all');
  const [processingId, setProcessingId] = useState(null);

  // Review Modal for accepted partners
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/requests');
      setReceived(data.received || []);
      setSent(data.sent || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load partner requests');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleRespond = async (requestId, status) => {
    setProcessingId(requestId);
    try {
      const { data } = await api.put(`/requests/${requestId}`, { status });
      success(data.message);
      setReceived((prev) => prev.map((r) => (r._id === requestId ? data.request : r)));
    } catch (err) {
      showError(err.response?.data?.message || 'Action failed');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (requestId) => {
    setProcessingId(requestId);
    try {
      await api.delete(`/requests/${requestId}`);
      success('Request cancelled');
      setSent((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      showError(err.response?.data?.message || 'Could not cancel request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        revieweeId: reviewTarget._id,
        rating,
        comment,
      });
      success(`Review submitted for ${reviewTarget.name}!`);
      setReviewTarget(null);
      setComment('');
      setRating(5);
    } catch (err) {
      showError(err.response?.data?.message || 'Unable to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const list = activeTab === 'received' ? received : sent;
  const filtered =
    statusFilter === 'all' ? list : list.filter((item) => item.status === statusFilter);

  const statusBadge = (status) => {
    if (status === 'accepted') return 'badge-success';
    if (status === 'rejected') return 'badge-danger';
    return 'badge-warning';
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Partner Requests</h1>
          <p>
            Manage incoming and outgoing requests. Once accepted, unlock direct chat and partner
            reviews.
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 72 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`}
              onClick={() => setActiveTab('received')}
            >
              Received ({received.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`}
              onClick={() => setActiveTab('sent')}
            >
              Sent ({sent.length})
            </button>
          </div>

          <div className="chip-list">
            {['all', 'pending', 'accepted', 'rejected'].map((st) => (
              <button
                key={st}
                type="button"
                className={`chip ${statusFilter === st ? 'selected' : ''}`}
                onClick={() => setStatusFilter(st)}
                style={{ textTransform: 'capitalize' }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading requests..." />
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <h3 style={{ marginBottom: 8 }}>No {statusFilter === 'all' ? '' : statusFilter} requests</h3>
            <p style={{ color: 'var(--grey-600)', marginBottom: 18 }}>
              Discover compatible partners and start building your activity network.
            </p>
            <Link to="/find-partner" className="btn btn-primary">
              Find Partners
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {filtered.map((reqItem) => {
              const person = activeTab === 'received' ? reqItem.sender : reqItem.receiver;
              return (
                <div
                  key={reqItem._id}
                  className="card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 20,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flex: 1 }}>
                    <Link to={`/profile/${person?._id}`}>
                      <Avatar src={person?.profilePicture} name={person?.name} size={54} />
                    </Link>
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          flexWrap: 'wrap',
                          marginBottom: 4,
                        }}
                      >
                        <Link
                          to={`/profile/${person?._id}`}
                          style={{ fontWeight: 700, fontSize: '1.05rem' }}
                        >
                          {person?.name}
                        </Link>
                        <span
                          className={`badge ${statusBadge(reqItem.status)}`}
                          style={{ textTransform: 'capitalize' }}
                        >
                          {reqItem.status}
                        </span>
                        <span
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--grey-500)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Clock size={13} /> {formatRelativeTime(reqItem.createdAt)}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)', marginBottom: 8 }}>
                        {person?.location || 'Community Member'} • {person?.experienceLevel}
                      </div>

                      {reqItem.activity && (
                        <div style={{ marginBottom: 8 }}>
                          <Link
                            to={`/activities/${reqItem.activity._id}`}
                            className="badge badge-purple"
                          >
                            Activity: {reqItem.activity.title}
                          </Link>
                        </div>
                      )}

                      <p style={{ color: 'var(--grey-700)', fontSize: '0.94rem' }}>
                        “{reqItem.message}”
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {activeTab === 'received' && reqItem.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={processingId === reqItem._id}
                          onClick={() => handleRespond(reqItem._id, 'accepted')}
                          className="btn btn-primary btn-sm"
                        >
                          <Check size={15} /> Accept
                        </button>
                        <button
                          type="button"
                          disabled={processingId === reqItem._id}
                          onClick={() => handleRespond(reqItem._id, 'rejected')}
                          className="btn btn-danger btn-sm"
                        >
                          <X size={15} /> Reject
                        </button>
                      </>
                    )}

                    {activeTab === 'sent' && reqItem.status === 'pending' && (
                      <button
                        type="button"
                        disabled={processingId === reqItem._id}
                        onClick={() => handleCancel(reqItem._id)}
                        className="btn btn-outline btn-sm"
                      >
                        <Trash2 size={14} /> Cancel
                      </button>
                    )}

                    {reqItem.status === 'accepted' && person && (
                      <>
                        <Link
                          to={`/chat?partner=${person._id}`}
                          className="btn btn-primary btn-sm"
                        >
                          <MessageSquare size={14} /> Chat
                        </Link>
                        <button
                          type="button"
                          onClick={() => setReviewTarget(person)}
                          className="btn btn-secondary btn-sm"
                        >
                          <Star size={14} /> Review
                        </button>
                      </>
                    )}

                    {person && (
                      <Link to={`/profile/${person._id}`} className="btn btn-outline btn-sm">
                        Profile
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Review ${reviewTarget?.name || ''}`}
      >
        <form onSubmit={handleReviewSubmit}>
          <div className="form-group">
            <label className="form-label">Rating</label>
            <StarRating rating={rating} interactive onChange={setRating} size={24} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="req-rev-comment">
              Feedback
            </label>
            <textarea
              id="req-rev-comment"
              className="form-textarea"
              placeholder="Share your experience partnering up..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" onClick={() => setReviewTarget(null)} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={submittingReview} className="btn btn-primary">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PartnerRequestsPage;
