import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PlusCircle, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import ActivityCard from '../components/ActivityCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { CATEGORIES } from '../utils/constants';

const ExploreActivitiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'All');

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (location.trim()) params.set('location', location.trim());
      if (date) params.set('date', date);
      if (status !== 'All') params.set('status', status);

      const { data } = await api.get(`/activities?${params.toString()}`);
      setActivities(data.activities || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load activities');
    } finally {
      setLoading(false);
    }
  }, [search, category, location, date, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchActivities();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchActivities]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setLocation('');
    setDate('');
    setStatus('All');
    setSearchParams({});
  };

  return (
    <div>
      <div className="page-header">
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <h1>Explore Activities</h1>
            <p>
              Discover sports games, treks, fitness sessions, gaming nights, study jams, and more
              happening around you.
            </p>
          </div>
          <Link to="/create-activity" className="btn btn-secondary">
            <PlusCircle size={18} /> Host an Activity
          </Link>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 72 }}>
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
                placeholder="Search title, description, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <input
              type="text"
              className="form-input"
              placeholder="Filter by location (e.g. Bengaluru)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <div style={{ display: 'flex', gap: 10 }}>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Filter by date"
              />
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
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
                  className={`chip ${category === cat ? 'selected' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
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

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <LoadingSpinner label="Searching activities..." />
        ) : activities.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 52 }}>
            <h3 style={{ marginBottom: 8 }}>No activities match your filters</h3>
            <p style={{ color: 'var(--grey-600)', marginBottom: 20 }}>
              Try clearing a filter or create a new activity for the community.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button type="button" onClick={resetFilters} className="btn btn-outline">
                Clear Filters
              </button>
              <Link to="/create-activity" className="btn btn-primary">
                Create Activity
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p style={{ marginBottom: 16, fontSize: '0.9rem', color: 'var(--grey-600)' }}>
              Showing <strong>{activities.length}</strong> activit
              {activities.length === 1 ? 'y' : 'ies'}
            </p>
            <div className="grid-3">
              {activities.map((activity) => (
                <ActivityCard key={activity._id} activity={activity} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ExploreActivitiesPage;
