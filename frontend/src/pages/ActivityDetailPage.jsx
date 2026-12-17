import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  Wallet,
  Award,
  CheckCircle2,
  Trash2,
  Edit3,
  UserPlus,
  Star,
  MessageSquare,
  Check,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { formatDate } from '../utils/constants';

const ActivityDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();

  const [activity, setActivity] = useState(null);
  const [creatorRelationship, setCreatorRelationship] = useState('none');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Review Modal
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/activities/${id}`);
      setActivity(data.activity);
      setCreatorRelationship(data.creatorRelationship || 'none');
    } catch (err) {
      showError(err.response?.data?.message || 'Activity not found');
    } finally {
      setLoading(false);
    }
  }, [id, showError]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  if (loading) return <LoadingSpinner label="Loading activity details..." />;

  if (!activity) {
    return (
      <div className="container page-wrapper">
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Activity not found</h2>
          <Link to="/explore" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const isCreator = user && activity.creator?._id === user._id;
  const isParticipant =
    user && activity.participants?.some((p) => p._id === user._id);
  const spotsLeft = Math.max(
    0,
    activity.maxParticipants - (activity.participants?.length || 0)
  );

  const handleJoin = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setActionLoading(true);
    try {
      const { data } = await api.post(`/activities/${id}/join`);
      setActivity(data.activity);
      success(data.message);
    } catch (err) {
      showError(err.response?.data?.message || 'Could not join activity');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    setActionLoading(true);
    try {
      const { data } = await api.post(`/activities/${id}/leave`);
      setActivity(data.activity);
      success(data.message);
    } catch (err) {
      showError(err.response?.data?.message || 'Could not leave activity');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkCompleted = async () => {
    setActionLoading(true);
    try {
      const { data } = await api.put(`/activities/${id}`, { status: 'completed' });
      setActivity(data.activity);
      success('Activity marked as completed!');
    } catch (err) {
      showError(err.response?.data?.message || 'Could not update activity status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this activity?')) return;
    setActionLoading(true);
    try {
      await api.delete(`/activities/${id}`);
      success('Activity deleted');
      navigate('/explore');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete activity');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendPartnerRequest = async (targetUserId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await api.post('/requests', {
        receiverId: targetUserId,
        activityId: activity._id,
        message: `Hey! I saw your activity "${activity.title}" and would love to pair up.`,
      });
      setCreatorRelationship('pending_sent');
      success('Partner request sent!');
    } catch (err) {
      showError(err.response?.data?.message || 'Could not send request');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        revieweeId: reviewTarget._id,
        activityId: activity._id,
        rating,
        comment,
      });
      success(`Review submitted for ${reviewTarget.name}!`);
      setReviewTarget(null);
      setComment('');
      setRating(5);
      fetchActivity();
    } catch (err) {
      showError(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <Link to="/explore" className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Explore
        </Link>

        <div className="activity-detail-grid">
          {/* Main Column */}
          <div style={{ display: 'grid', gap: 24 }}>
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className="badge badge-purple">{activity.category}</span>
                  <span className="badge badge-grey">{activity.experienceLevel} Level</span>
                </div>
                <span
                  className={`badge ${
                    activity.status === 'completed' ? 'badge-grey' : 'badge-success'
                  }`}
                >
                  {activity.status.toUpperCase()}
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.1rem)', marginBottom: 14 }}>
                {activity.title}
              </h1>

              <p
                style={{
                  color: 'var(--grey-700)',
                  fontSize: '1rem',
                  lineHeight: 1.75,
                  whiteSpace: 'pre-line',
                  marginBottom: 24,
                }}
              >
                {activity.description}
              </p>

              <div
                className="form-grid-2"
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: 'var(--lavender-50)',
                  border: '1px solid var(--lavender-200)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <MapPin size={18} color="var(--purple-800)" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>Location</div>
                    <div style={{ fontWeight: 600 }}>{activity.location}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Calendar size={18} color="var(--purple-800)" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>Date</div>
                    <div style={{ fontWeight: 600 }}>{formatDate(activity.date)}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Clock size={18} color="var(--purple-800)" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>Time</div>
                    <div style={{ fontWeight: 600 }}>{activity.time}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Wallet size={18} color="var(--purple-800)" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>Budget</div>
                    <div style={{ fontWeight: 600 }}>{activity.budget}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Users size={18} color="var(--purple-800)" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>
                      Participants
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {activity.participants?.length || 0} / {activity.maxParticipants} (
                      {spotsLeft} left)
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Award size={18} color="var(--purple-800)" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>
                      Experience Level
                    </div>
                    <div style={{ fontWeight: 600 }}>{activity.experienceLevel}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Participants Card */}
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 16 }}>
                Participants ({activity.participants?.length || 0})
              </h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {activity.participants?.map((participant) => {
                  const isSelf = user && participant._id === user._id;
                  return (
                    <div
                      key={participant._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: 12,
                        borderRadius: 12,
                        border: '1px solid var(--grey-200)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Link
                        to={`/profile/${participant._id}`}
                        style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                      >
                        <Avatar
                          src={participant.profilePicture}
                          name={participant.name}
                          size={42}
                        />
                        <div>
                          <div style={{ fontWeight: 600 }}>
                            {participant.name}{' '}
                            {participant._id === activity.creator?._id && (
                              <span className="badge badge-purple" style={{ marginLeft: 6 }}>
                                Host
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--grey-500)' }}>
                            {participant.location || 'Community Member'} •{' '}
                            {participant.experienceLevel}
                          </div>
                        </div>
                      </Link>

                      <div style={{ display: 'flex', gap: 8 }}>
                        {!isSelf &&
                          isAuthenticated &&
                          isParticipant &&
                          activity.status === 'completed' && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setReviewTarget(participant)}
                            >
                              <Star size={14} /> Review
                            </button>
                          )}
                        {!isSelf && (
                          <Link
                            to={`/profile/${participant._id}`}
                            className="btn btn-outline btn-sm"
                          >
                            Profile
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', marginBottom: 14 }}>Activity Actions</h3>

              {isCreator ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  <Link
                    to={`/create-activity?edit=${activity._id}`}
                    className="btn btn-secondary"
                  >
                    <Edit3 size={16} /> Edit Activity
                  </Link>
                  {activity.status === 'upcoming' && (
                    <button
                      type="button"
                      onClick={handleMarkCompleted}
                      disabled={actionLoading}
                      className="btn btn-success"
                    >
                      <CheckCircle2 size={16} /> Mark as Completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={actionLoading}
                    className="btn btn-danger"
                  >
                    <Trash2 size={16} /> Delete Activity
                  </button>
                </div>
              ) : isParticipant ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  <div className="alert alert-info" style={{ marginBottom: 4 }}>
                    <CheckCircle2 size={18} /> You are joined in this activity!
                  </div>
                  {activity.status === 'upcoming' && (
                    <button
                      type="button"
                      onClick={handleLeave}
                      disabled={actionLoading}
                      className="btn btn-danger"
                    >
                      {actionLoading ? 'Updating...' : 'Leave Activity'}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleJoin}
                  disabled={
                    actionLoading || spotsLeft === 0 || activity.status !== 'upcoming'
                  }
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                >
                  {activity.status !== 'upcoming'
                    ? `Activity ${activity.status}`
                    : spotsLeft === 0
                      ? 'Activity Full'
                      : actionLoading
                        ? 'Joining...'
                        : 'Join Activity'}
                </button>
              )}
            </div>

            {activity.creator && (
              <div className="card">
                <h3 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Hosted By</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <Avatar
                    src={activity.creator.profilePicture}
                    name={activity.creator.name}
                    size={52}
                  />
                  <div>
                    <Link
                      to={`/profile/${activity.creator._id}`}
                      style={{ fontWeight: 700, fontSize: '1.02rem' }}
                    >
                      {activity.creator.name}
                    </Link>
                    <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)' }}>
                      {activity.creator.location}
                    </div>
                    <StarRating
                      rating={activity.creator.averageRating || 0}
                      count={activity.creator.reviewCount || 0}
                      size={13}
                    />
                  </div>
                </div>
                {activity.creator.bio && (
                  <p style={{ fontSize: '0.88rem', color: 'var(--grey-600)', marginBottom: 14 }}>
                    {activity.creator.bio}
                  </p>
                )}
                <div style={{ display: 'flex', gap: 10 }}>
                  <Link
                    to={`/profile/${activity.creator._id}`}
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                  >
                    View Profile
                  </Link>
                  {!isCreator &&
                    (creatorRelationship === 'accepted' ? (
                      <Link
                        to={`/chat?partner=${activity.creator._id}`}
                        className="btn btn-success btn-sm"
                        style={{ flex: 1 }}
                      >
                        <MessageSquare size={14} /> Chat
                      </Link>
                    ) : creatorRelationship === 'pending_sent' ? (
                      <button
                        type="button"
                        disabled
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1 }}
                      >
                        <Check size={14} /> Request Sent
                      </button>
                    ) : creatorRelationship === 'pending_received' ? (
                      <Link to="/requests" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                        Respond
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendPartnerRequest(activity.creator._id)}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                      >
                        <UserPlus size={14} /> Pair Up
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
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
            <label className="form-label" htmlFor="review-comment">
              Your Feedback
            </label>
            <textarea
              id="review-comment"
              className="form-textarea"
              placeholder="How was pairing up for this activity?"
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

export default ActivityDetailPage;
