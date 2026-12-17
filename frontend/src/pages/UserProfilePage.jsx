import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Award,
  Edit3,
  UserPlus,
  MessageSquare,
  Star,
  Check,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import ActivityCard from '../components/ActivityCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { formatDate } from '../utils/constants';

const UserProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();

  const [profile, setProfile] = useState(null);
  const [createdActivities, setCreatedActivities] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [relationshipStatus, setRelationshipStatus] = useState('none');
  const [loading, setLoading] = useState(true);

  // Partner request modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMsg, setRequestMsg] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);

  // Review modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${id}`);
      setProfile(data.user);
      setCreatedActivities(data.createdActivities || []);
      setReviews(data.reviews || []);
      setRelationshipStatus(data.relationshipStatus || 'none');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [id, showError]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) return <LoadingSpinner label="Loading user profile..." />;

  if (!profile) {
    return (
      <div className="container page-wrapper">
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Profile not found</h2>
          <Link to="/find-partner" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to Find Partners
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser._id === profile._id;

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setSendingRequest(true);
    try {
      await api.post('/requests', {
        receiverId: profile._id,
        message:
          requestMsg ||
          `Hey ${profile.name.split(' ')[0]}! Would love to connect as activity partners.`,
      });
      success(`Partner request sent to ${profile.name}!`);
      setRelationshipStatus('pending_sent');
      setShowRequestModal(false);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingRequest(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        revieweeId: profile._id,
        rating,
        comment,
      });
      success('Review submitted!');
      setShowReviewModal(false);
      setComment('');
      setRating(5);
      fetchProfile();
    } catch (err) {
      showError(err.response?.data?.message || 'Unable to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Profile Header Card */}
        <div
          className="card"
          style={{
            marginBottom: 28,
            background: 'linear-gradient(135deg, #FFFFFF 60%, #F5F3FF 100%)',
            borderColor: 'var(--lavender-200)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 20,
            }}
          >
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
              <Avatar src={profile.profilePicture} name={profile.name} size={92} />
              <div>
                <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.1rem)', marginBottom: 6 }}>
                  {profile.name}
                </h1>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 14,
                    color: 'var(--grey-600)',
                    fontSize: '0.92rem',
                    marginBottom: 10,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={15} color="var(--purple-700)" />
                    {profile.location || 'Location not set'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Award size={15} color="var(--purple-700)" />
                    {profile.experienceLevel} Level
                  </span>
                </div>
                <StarRating
                  rating={profile.averageRating || 0}
                  count={profile.reviewCount || 0}
                  size={16}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {isOwnProfile ? (
                <Link to="/edit-profile" className="btn btn-primary">
                  <Edit3 size={16} /> Edit Profile
                </Link>
              ) : isAuthenticated ? (
                <>
                  {relationshipStatus === 'accepted' ? (
                    <>
                      <Link to={`/chat?partner=${profile._id}`} className="btn btn-primary">
                        <MessageSquare size={16} /> Message Partner
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShowReviewModal(true)}
                        className="btn btn-secondary"
                      >
                        <Star size={16} /> Leave Review
                      </button>
                    </>
                  ) : relationshipStatus === 'pending_sent' ? (
                    <button type="button" disabled className="btn btn-secondary">
                      <Check size={16} /> Request Pending
                    </button>
                  ) : relationshipStatus === 'pending_received' ? (
                    <Link to="/requests" className="btn btn-primary">
                      Respond to Request
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowRequestModal(true)}
                      className="btn btn-primary"
                    >
                      <UserPlus size={16} /> Send Partner Request
                    </button>
                  )}
                </>
              ) : (
                <Link to="/login" className="btn btn-primary">
                  Log in to Connect
                </Link>
              )}
            </div>
          </div>

          {profile.bio && (
            <p
              style={{
                marginTop: 20,
                paddingTop: 18,
                borderTop: '1px solid var(--grey-200)',
                color: 'var(--grey-700)',
                maxWidth: 820,
              }}
            >
              {profile.bio}
            </p>
          )}
        </div>

        {/* Details Grid */}
        <div className="grid-3" style={{ marginBottom: 32 }}>
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Interests & Hobbies</h3>
            {profile.interests?.length > 0 ? (
              <div className="chip-list">
                {profile.interests.map((item) => (
                  <span key={item} className="badge badge-purple">
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--grey-500)', fontSize: '0.9rem' }}>No interests listed yet.</p>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Skills</h3>
            {profile.skills?.length > 0 ? (
              <div className="chip-list">
                {profile.skills.map((skill) => (
                  <span key={skill} className="badge badge-grey">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--grey-500)', fontSize: '0.9rem' }}>No skills listed yet.</p>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Availability & Preferences</h3>
            <div style={{ display: 'grid', gap: 8, fontSize: '0.9rem', color: 'var(--grey-700)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={15} color="var(--purple-700)" />
                <span>
                  {profile.availability?.length > 0
                    ? profile.availability.join(', ')
                    : 'Flexible'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={15} color="var(--purple-700)" />
                <span>Group size: {profile.preferences?.groupSize || 'Any'}</span>
              </div>
              <div>
                <strong>Vibe:</strong> {profile.preferences?.partnerVibe || 'Friendly & Consistent'}
              </div>
              <div>
                <strong>Looking for:</strong>{' '}
                {profile.preferences?.lookingFor || 'Activity partners'}
              </div>
            </div>
          </div>
        </div>

        {/* Hosted Activities */}
        <section style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: 16 }}>
            Hosted Activities ({createdActivities.length})
          </h2>
          {createdActivities.length === 0 ? (
            <div className="card" style={{ color: 'var(--grey-500)' }}>
              No activities hosted yet.
            </div>
          ) : (
            <div className="grid-3">
              {createdActivities.map((act) => (
                <ActivityCard key={act._id} activity={act} />
              ))}
            </div>
          )}
        </section>

        {/* Reviews */}
        <section>
          <h2 style={{ fontSize: '1.4rem', marginBottom: 16 }}>
            Partner Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="card" style={{ color: 'var(--grey-500)' }}>
              No reviews yet. Accepted partners can share feedback after pairing up!
            </div>
          ) : (
            <div className="grid-2">
              {reviews.map((rev) => (
                <div key={rev._id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                    }}
                  >
                    <Link
                      to={`/profile/${rev.reviewer?._id}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <Avatar
                        src={rev.reviewer?.profilePicture}
                        name={rev.reviewer?.name}
                        size={38}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                          {rev.reviewer?.name}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>
                          {formatDate(rev.createdAt)}
                        </div>
                      </div>
                    </Link>
                    <StarRating rating={rev.rating} size={15} />
                  </div>
                  {rev.activity && (
                    <span className="badge badge-purple" style={{ marginBottom: 10 }}>
                      {rev.activity.title}
                    </span>
                  )}
                  <p style={{ color: 'var(--grey-700)', fontSize: '0.93rem' }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Send Partner Request Modal */}
      <Modal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        title={`Pair Up with ${profile.name}`}
      >
        <form onSubmit={handleSendRequest}>
          <div className="form-group">
            <label className="form-label" htmlFor="prof-req-msg">
              Intro Message
            </label>
            <textarea
              id="prof-req-msg"
              className="form-textarea"
              placeholder="Say hello and mention what activities you'd like to do together..."
              value={requestMsg}
              onChange={(e) => setRequestMsg(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              onClick={() => setShowRequestModal(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" disabled={sendingRequest} className="btn btn-primary">
              {sendingRequest ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title={`Review ${profile.name}`}
      >
        <form onSubmit={handleReviewSubmit}>
          <div className="form-group">
            <label className="form-label">Your Rating</label>
            <StarRating rating={rating} interactive onChange={setRating} size={24} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="prof-rev-comment">
              Review Feedback
            </label>
            <textarea
              id="prof-rev-comment"
              className="form-textarea"
              placeholder="Share what it was like partnering up..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              className="btn btn-outline"
            >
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

export default UserProfilePage;
