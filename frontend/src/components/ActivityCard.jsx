import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, Wallet, ArrowRight } from 'lucide-react';
import Avatar from './Avatar';
import StarRating from './StarRating';
import { formatDate } from '../utils/constants';

const ActivityCard = ({ activity }) => {
  const spotsLeft = Math.max(0, activity.maxParticipants - (activity.participants?.length || 0));

  return (
    <article
      className="card card-hover"
      style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <span className="badge badge-purple">{activity.category}</span>
          <span
            className={`badge ${
              activity.status === 'completed'
                ? 'badge-grey'
                : spotsLeft === 0
                  ? 'badge-warning'
                  : 'badge-success'
            }`}
          >
            {activity.status === 'completed'
              ? 'Completed'
              : spotsLeft === 0
                ? 'Full'
                : `${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left`}
          </span>
        </div>

        <Link to={`/activities/${activity._id}`}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: 8 }}>{activity.title}</h3>
        </Link>

        <p
          style={{
            color: 'var(--grey-600)',
            fontSize: '0.9rem',
            marginBottom: 16,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {activity.description}
        </p>

        <div
          style={{
            display: 'grid',
            gap: 8,
            fontSize: '0.86rem',
            color: 'var(--grey-600)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={15} color="var(--purple-700)" />
            <span>{activity.location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={15} color="var(--purple-700)" />
            <span>{formatDate(activity.date)}</span>
            <Clock size={14} color="var(--purple-700)" style={{ marginLeft: 4 }} />
            <span>{activity.time}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Users size={15} color="var(--purple-700)" />
              {activity.participants?.length || 0}/{activity.maxParticipants} joined
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Wallet size={15} color="var(--purple-700)" />
              {activity.budget}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          paddingTop: 14,
          borderTop: '1px solid var(--grey-100)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        {activity.creator ? (
          <Link
            to={`/profile/${activity.creator._id}`}
            style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}
          >
            <Avatar src={activity.creator.profilePicture} name={activity.creator.name} size={34} />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: 'var(--grey-900)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {activity.creator.name}
              </div>
              <StarRating
                rating={activity.creator.averageRating || 0}
                count={activity.creator.reviewCount || 0}
                size={12}
              />
            </div>
          </Link>
        ) : (
          <span />
        )}

        <Link to={`/activities/${activity._id}`} className="btn btn-secondary btn-sm">
          Details <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
};

export default ActivityCard;
