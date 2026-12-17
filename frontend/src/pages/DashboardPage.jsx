import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Edit3,
  Bell,
  Check,
  X,
  Calendar,
  MapPin,
  Users,
  MessageSquare,
  CheckCheck,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, formatRelativeTime } from '../utils/constants';

const DashboardPage = () => {
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        if (!silent) showError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [showError]
  );

  useEffect(() => {
    fetchDashboard(false);
  }, [fetchDashboard]);

  const handleRespondRequest = async (requestId, status) => {
    try {
      const res = await api.put(`/requests/${requestId}`, { status });
      success(res.data.message);
      fetchDashboard(true);
    } catch (err) {
      showError(err.response?.data?.message || 'Could not update request');
    }
  };

  const handleMarkNotificationRead = async (notifId) => {
    try {
      await api.put(`/dashboard/notifications/${notifId}/read`);
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n._id === notifId ? { ...n, read: true } : n
        ),
      }));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/dashboard/notifications/read-all');
      success('All notifications marked as read');
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
        stats: { ...prev.stats, unreadNotificationsCount: 0 },
      }));
    } catch (err) {
      showError(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading || !data) return <LoadingSpinner label="Loading your dashboard..." />;

  const {
    stats,
    createdActivities,
    joinedActivities,
    sentRequests,
    receivedRequests,
    notifications,
  } = data;

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Welcome Banner */}
        <div
          className="card"
          style={{
            marginBottom: 24,
            background: 'linear-gradient(135deg, var(--deep-purple), var(--purple-800))',
            color: '#fff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <Avatar src={user?.profilePicture} name={user?.name} size={68} />
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.82rem',
                  color: 'var(--lavender-200)',
                  marginBottom: 4,
                }}
              >
                <Sparkles size={14} /> Personal Dashboard
              </div>
              <h1 style={{ color: '#fff', fontSize: 'clamp(1.45rem, 3vw, 1.95rem)' }}>
                Welcome back, {user?.name?.split(' ')[0]}!
              </h1>
              <p style={{ color: 'var(--lavender-100)', fontSize: '0.92rem' }}>
                {user?.location || 'Update your location'} • {user?.experienceLevel} •{' '}
                {stats.acceptedPartnersCount} Connected Partner
                {stats.acceptedPartnersCount === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/create-activity" className="btn btn-secondary">
              <PlusCircle size={16} /> Create Activity
            </Link>
            <Link to="/edit-profile" className="btn btn-outline">
              <Edit3 size={16} /> Edit Profile
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          <div className="card">
            <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)', marginBottom: 4 }}>
              Created Activities
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--purple-800)' }}>
              {stats.createdCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)', marginBottom: 4 }}>
              Joined Activities
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--purple-800)' }}>
              {stats.joinedCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)', marginBottom: 4 }}>
              Pending Incoming
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--purple-800)' }}>
              {stats.pendingReceivedCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)', marginBottom: 4 }}>
              Unread Messages
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--purple-800)' }}>
              {stats.unreadMessagesCount}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tabs">
          {[
            { id: 'overview', label: 'Overview & Profile' },
            { id: 'activities', label: `Activities (${createdActivities.length + joinedActivities.length})` },
            { id: 'requests', label: `Requests (${receivedRequests.length + sentRequests.length})` },
            {
              id: 'notifications',
              label: `Notifications (${notifications.filter((n) => !n.read).length} unread)`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Profile Summary */}
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <h2 style={{ fontSize: '1.2rem' }}>Profile Summary</h2>
                <Link to={`/profile/${user?._id}`} className="btn btn-ghost btn-sm">
                  View Public Profile
                </Link>
              </div>
              <div style={{ marginBottom: 12 }}>
                <StarRating
                  rating={user?.averageRating || 0}
                  count={user?.reviewCount || 0}
                  size={15}
                />
              </div>
              <p style={{ color: 'var(--grey-600)', fontSize: '0.92rem', marginBottom: 14 }}>
                {user?.bio || 'Add a bio to tell potential partners about your interests!'}
              </p>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  Interests
                </div>
                <div className="chip-list">
                  {(user?.interests || []).length > 0 ? (
                    user.interests.map((i) => (
                      <span key={i} className="badge badge-purple">
                        {i}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: 'var(--grey-500)', fontSize: '0.85rem' }}>
                      None selected yet
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                  Availability
                </div>
                <div className="chip-list">
                  {(user?.availability || []).map((slot) => (
                    <span key={slot} className="badge badge-grey">
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Notifications */}
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Bell size={18} color="var(--purple-700)" /> Notifications
                </h2>
                {notifications.some((n) => !n.read) && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="btn btn-ghost btn-sm"
                  >
                    <CheckCheck size={15} /> Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p style={{ color: 'var(--grey-500)', fontSize: '0.9rem' }}>
                  No notifications yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {notifications.slice(0, 5).map((n) => (
                    <Link
                      key={n._id}
                      to={n.link || '/dashboard'}
                      onClick={() => !n.read && handleMarkNotificationRead(n._id)}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        border: '1px solid var(--grey-200)',
                        background: n.read ? 'var(--white)' : 'var(--lavender-50)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{n.title}</div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--grey-600)' }}>
                          {n.message}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.76rem', color: 'var(--grey-500)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                Created Activities ({createdActivities.length})
              </h2>
              {createdActivities.length === 0 ? (
                <p style={{ color: 'var(--grey-500)' }}>
                  You haven’t created any activities yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {createdActivities.map((act) => (
                    <Link
                      key={act._id}
                      to={`/activities/${act._id}`}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid var(--grey-200)',
                        display: 'block',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <span className="badge badge-purple">{act.category}</span>
                        <span className="badge badge-grey">{act.status}</span>
                      </div>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{act.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)' }}>
                        <Calendar size={13} style={{ display: 'inline', marginRight: 4 }} />
                        {formatDate(act.date)} •{' '}
                        <Users size={13} style={{ display: 'inline', marginRight: 4 }} />
                        {act.participants?.length}/{act.maxParticipants}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                Joined Activities ({joinedActivities.length})
              </h2>
              {joinedActivities.length === 0 ? (
                <p style={{ color: 'var(--grey-500)' }}>
                  You haven’t joined any community activities yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {joinedActivities.map((act) => (
                    <Link
                      key={act._id}
                      to={`/activities/${act._id}`}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid var(--grey-200)',
                        display: 'block',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <span className="badge badge-purple">{act.category}</span>
                        <span className="badge badge-success">Joined</span>
                      </div>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{act.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--grey-500)' }}>
                        <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                        {act.location} • {formatDate(act.date)}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                Received Requests ({receivedRequests.length})
              </h2>
              {receivedRequests.length === 0 ? (
                <p style={{ color: 'var(--grey-500)' }}>No received requests yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {receivedRequests.map((reqItem) => (
                    <div
                      key={reqItem._id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid var(--grey-200)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                        }}
                      >
                        <Link
                          to={`/profile/${reqItem.sender?._id}`}
                          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                        >
                          <Avatar
                            src={reqItem.sender?.profilePicture}
                            name={reqItem.sender?.name}
                            size={36}
                          />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                              {reqItem.sender?.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)' }}>
                              {reqItem.sender?.location}
                            </div>
                          </div>
                        </Link>
                        <span
                          className={`badge ${
                            reqItem.status === 'accepted'
                              ? 'badge-success'
                              : reqItem.status === 'rejected'
                                ? 'badge-danger'
                                : 'badge-warning'
                          }`}
                        >
                          {reqItem.status}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--grey-700)', marginBottom: 10 }}>
                        {reqItem.message}
                      </p>
                      {reqItem.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => handleRespondRequest(reqItem._id, 'accepted')}
                            className="btn btn-primary btn-sm"
                          >
                            <Check size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondRequest(reqItem._id, 'rejected')}
                            className="btn btn-danger btn-sm"
                          >
                            <X size={14} /> Reject
                          </button>
                        </div>
                      )}
                      {reqItem.status === 'accepted' && (
                        <Link
                          to={`/chat?partner=${reqItem.sender?._id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <MessageSquare size={14} /> Open Chat
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                Sent Requests ({sentRequests.length})
              </h2>
              {sentRequests.length === 0 ? (
                <p style={{ color: 'var(--grey-500)' }}>You haven’t sent any requests yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {sentRequests.map((reqItem) => (
                    <div
                      key={reqItem._id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid var(--grey-200)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 6,
                        }}
                      >
                        <Link
                          to={`/profile/${reqItem.receiver?._id}`}
                          style={{ fontWeight: 700, fontSize: '0.95rem' }}
                        >
                          {reqItem.receiver?.name}
                        </Link>
                        <span
                          className={`badge ${
                            reqItem.status === 'accepted'
                              ? 'badge-success'
                              : reqItem.status === 'rejected'
                                ? 'badge-danger'
                                : 'badge-warning'
                          }`}
                        >
                          {reqItem.status}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.86rem', color: 'var(--grey-600)' }}>
                        {reqItem.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <h2 style={{ fontSize: '1.2rem' }}>All Notifications</h2>
              {notifications.some((n) => !n.read) && (
                <button type="button" onClick={handleMarkAllRead} className="btn btn-secondary btn-sm">
                  <CheckCheck size={15} /> Mark All Read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <p style={{ color: 'var(--grey-500)' }}>You are all caught up!</p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {notifications.map((n) => (
                  <Link
                    key={n._id}
                    to={n.link || '/dashboard'}
                    onClick={() => !n.read && handleMarkNotificationRead(n._id)}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid var(--grey-200)',
                      background: n.read ? 'var(--white)' : 'var(--lavender-50)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{n.title}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--grey-600)' }}>
                        {n.message}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--grey-500)', whiteSpace: 'nowrap' }}>
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
