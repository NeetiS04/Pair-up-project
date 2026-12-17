import { Link } from 'react-router-dom';
import { MapPin, Clock, Sparkles, UserPlus, Check, MessageSquare } from 'lucide-react';
import Avatar from './Avatar';
import StarRating from './StarRating';

const PartnerCard = ({ partner, onSendRequest, sendingId }) => {
  const status = partner.relationshipStatus || 'none';

  return (
    <article
      className="card card-hover"
      style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <Link
            to={`/profile/${partner._id}`}
            style={{ display: 'flex', alignItems: 'center', gap: 12 }}
          >
            <Avatar src={partner.profilePicture} name={partner.name} size={52} />
            <div>
              <h3 style={{ fontSize: '1.08rem' }}>{partner.name}</h3>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: '0.84rem',
                  color: 'var(--grey-500)',
                  marginTop: 2,
                }}
              >
                <MapPin size={13} />
                <span>{partner.location || 'Remote / Flexible'}</span>
              </div>
            </div>
          </Link>

          {typeof partner.matchScore === 'number' && (
            <span className="badge badge-purple">
              <Sparkles size={12} /> {partner.matchScore}% Match
            </span>
          )}
        </div>

        <div style={{ marginBottom: 12 }}>
          <StarRating
            rating={partner.averageRating || 0}
            count={partner.reviewCount || 0}
            size={14}
          />
          <span
            className="badge badge-grey"
            style={{ marginLeft: 8, fontSize: '0.75rem' }}
          >
            {partner.experienceLevel}
          </span>
        </div>

        <p
          style={{
            color: 'var(--grey-600)',
            fontSize: '0.9rem',
            marginBottom: 14,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {partner.bio || 'Ready to discover new activities and meet passionate partners!'}
        </p>

        {partner.interests?.length > 0 && (
          <div className="chip-list" style={{ marginBottom: 12 }}>
            {partner.interests.slice(0, 5).map((interest) => {
              const isShared = partner.sharedInterests?.some(
                (s) => s.toLowerCase() === interest.toLowerCase()
              );
              return (
                <span
                  key={interest}
                  className={`badge ${isShared ? 'badge-purple' : 'badge-grey'}`}
                >
                  {interest}
                </span>
              );
            })}
          </div>
        )}

        {partner.availability?.length > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.82rem',
              color: 'var(--grey-500)',
            }}
          >
            <Clock size={14} color="var(--purple-700)" />
            <span>Available: {partner.availability.join(', ')}</span>
          </div>
        )}
      </div>

      <div
        style={{
          paddingTop: 14,
          borderTop: '1px solid var(--grey-100)',
          display: 'flex',
          gap: 10,
        }}
      >
        <Link to={`/profile/${partner._id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
          View Profile
        </Link>

        {status === 'accepted' ? (
          <Link
            to={`/chat?partner=${partner._id}`}
            className="btn btn-success btn-sm"
            style={{ flex: 1 }}
          >
            <MessageSquare size={14} /> Message
          </Link>
        ) : status === 'pending_sent' ? (
          <button type="button" disabled className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            <Check size={14} /> Request Sent
          </button>
        ) : status === 'pending_received' ? (
          <Link to="/requests" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            Respond
          </Link>
        ) : status === 'rejected_by_them' ? (
          <button type="button" disabled className="btn btn-outline btn-sm" style={{ flex: 1 }}>
            Declined
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            disabled={sendingId === partner._id}
            onClick={() => onSendRequest(partner)}
          >
            <UserPlus size={14} />
            {sendingId === partner._id ? 'Sending...' : 'Pair Up'}
          </button>
        )}
      </div>
    </article>
  );
};

export default PartnerCard;
