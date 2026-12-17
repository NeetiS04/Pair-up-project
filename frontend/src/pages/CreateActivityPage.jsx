import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PlusCircle, Save } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { CATEGORIES, ACTIVITY_LEVELS, BUDGET_OPTIONS } from '../utils/constants';

const CreateActivityPage = () => {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Sports',
    location: '',
    date: '',
    time: '',
    maxParticipants: 4,
    experienceLevel: 'Any',
    budget: 'Free',
  });
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editId));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editId) return;
    const loadActivity = async () => {
      try {
        const { data } = await api.get(`/activities/${editId}`);
        const act = data.activity;
        if (user && act.creator?._id && act.creator._id !== user._id) {
          showError('Only the creator can edit this activity');
          navigate(`/activities/${editId}`, { replace: true });
          return;
        }
        setForm({
          title: act.title || '',
          description: act.description || '',
          category: act.category || 'Sports',
          location: act.location || '',
          date: act.date ? new Date(act.date).toISOString().split('T')[0] : '',
          time: act.time || '',
          maxParticipants: act.maxParticipants || 4,
          experienceLevel: act.experienceLevel || 'Any',
          budget: act.budget || 'Free',
        });
      } catch (err) {
        showError(err.response?.data?.message || 'Unable to load activity for editing');
      } finally {
        setLoadingEdit(false);
      }
    };
    loadActivity();
  }, [editId, showError, navigate, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      showError('Activity title must be at least 3 characters');
      return;
    }
    if (form.description.trim().length < 10) {
      showError('Please provide a description of at least 10 characters');
      return;
    }
    if (!form.location.trim() || !form.date || !form.time.trim()) {
      showError('Please fill in location, date, and time');
      return;
    }
    const maxP = Number(form.maxParticipants);
    if (Number.isNaN(maxP) || maxP < 2 || maxP > 100) {
      showError('Participants must be between 2 and 100');
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      time: form.time.trim(),
      maxParticipants: maxP,
    };

    setSubmitting(true);
    try {
      if (editId) {
        const { data } = await api.put(`/activities/${editId}`, payload);
        success('Activity updated successfully!');
        navigate(`/activities/${data.activity._id}`);
      } else {
        const { data } = await api.post('/activities', payload);
        success('Activity published to PairUp!');
        navigate(`/activities/${data.activity._id}`);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to save activity');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingEdit) return <LoadingSpinner label="Loading activity..." />;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>{editId ? 'Edit Activity' : 'Create a New Activity'}</h1>
          <p>
            Host a local session, set your preferences, and let compatible partners join you.
          </p>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 760, paddingBottom: 72 }}>
        <div className="card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="act-title">
                Activity Title *
              </label>
              <input
                id="act-title"
                type="text"
                className="form-input"
                placeholder="e.g. Saturday Morning Badminton Doubles"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="act-desc">
                Description *
              </label>
              <textarea
                id="act-desc"
                className="form-textarea"
                rows={4}
                placeholder="Describe what you will do, what to bring, and who would be a great fit..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="act-cat">
                  Category *
                </label>
                <select
                  id="act-cat"
                  className="form-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="act-location">
                  Location *
                </label>
                <input
                  id="act-location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Bengaluru, Indiranagar"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="act-date">
                  Date *
                </label>
                <input
                  id="act-date"
                  type="date"
                  className="form-input"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="act-time">
                  Time *
                </label>
                <input
                  id="act-time"
                  type="text"
                  className="form-input"
                  placeholder="e.g. 07:30 AM"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="act-max">
                  Number of Participants *
                </label>
                <input
                  id="act-max"
                  type="number"
                  min={2}
                  max={100}
                  className="form-input"
                  value={form.maxParticipants}
                  onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="act-level">
                  Experience Level
                </label>
                <select
                  id="act-level"
                  className="form-select"
                  value={form.experienceLevel}
                  onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                >
                  {ACTIVITY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="act-budget">
                  Budget *
                </label>
                <select
                  id="act-budget"
                  className="form-select"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                >
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
              <button type="button" onClick={() => navigate(-1)} className="btn btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn btn-primary btn-lg">
                {editId ? <Save size={18} /> : <PlusCircle size={18} />}
                {submitting ? 'Saving...' : editId ? 'Save Changes' : 'Publish Activity'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateActivityPage;
