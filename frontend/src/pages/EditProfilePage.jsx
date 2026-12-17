import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import Modal from '../components/Modal';
import { CATEGORIES, EXPERIENCE_LEVELS, AVAILABILITY_OPTIONS } from '../utils/constants';

const EditProfilePage = () => {
  const { user, updateUserState, logout } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    profilePicture: user?.profilePicture || '',
    location: user?.location || '',
    bio: user?.bio || '',
    experienceLevel: user?.experienceLevel || 'Beginner',
    interests: user?.interests || [],
    skillsText: (user?.skills || []).join(', '),
    availability: user?.availability || ['Weekends'],
    preferences: {
      groupSize: user?.preferences?.groupSize || 'Any',
      partnerVibe: user?.preferences?.partnerVibe || 'Friendly & Consistent',
      lookingFor: user?.preferences?.lookingFor || 'Activity partners & new friends',
    },
  });
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      profilePicture: user.profilePicture || '',
      location: user.location || '',
      bio: user.bio || '',
      experienceLevel: user.experienceLevel || 'Beginner',
      interests: user.interests || [],
      skillsText: (user.skills || []).join(', '),
      availability: user.availability || ['Weekends'],
      preferences: {
        groupSize: user.preferences?.groupSize || 'Any',
        partnerVibe: user.preferences?.partnerVibe || 'Friendly & Consistent',
        lookingFor: user.preferences?.lookingFor || 'Activity partners & new friends',
      },
    });
  }, [user]);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete('/users/profile');
      await logout();
      success('Your account has been deleted');
      navigate('/');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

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
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        profilePicture: form.profilePicture,
        location: form.location,
        bio: form.bio,
        experienceLevel: form.experienceLevel,
        interests: form.interests,
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        availability: form.availability,
        preferences: form.preferences,
      };
      const { data } = await api.put('/users/profile', payload);
      updateUserState(data.user);
      success('Profile updated successfully!');
      navigate(`/profile/${data.user._id}`);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Edit Your Profile</h1>
          <p>Keep your interests, skills, and availability up to date for better matches.</p>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 780, paddingBottom: 72 }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 16 }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                marginBottom: 24,
                paddingBottom: 20,
                borderBottom: '1px solid var(--grey-200)',
              }}
            >
              <Avatar src={form.profilePicture} name={form.name || 'User'} size={72} />
              <div style={{ flex: 1 }}>
                <label className="form-label" htmlFor="edit-pic">
                  Profile Picture URL (optional)
                </label>
                <input
                  id="edit-pic"
                  type="url"
                  className="form-input"
                  placeholder="https://example.com/avatar.jpg"
                  value={form.profilePicture}
                  onChange={(e) => setForm({ ...form, profilePicture: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="edit-name">
                  Full Name *
                </label>
                <input
                  id="edit-name"
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-loc">
                  Location
                </label>
                <input
                  id="edit-loc"
                  type="text"
                  className="form-input"
                  placeholder="City, Neighborhood"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-bio">
                Bio
              </label>
              <textarea
                id="edit-bio"
                className="form-textarea"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share a bit about yourself and your hobbies..."
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="edit-lvl">
                  Overall Experience Level
                </label>
                <select
                  id="edit-lvl"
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
                <label className="form-label" htmlFor="edit-skills">
                  Skills (comma-separated)
                </label>
                <input
                  id="edit-skills"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Badminton, Guitar, React"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Interests & Hobbies</label>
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
              <label className="form-label">Availability</label>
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

            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="pref-size">
                  Preferred Group Size
                </label>
                <select
                  id="pref-size"
                  className="form-select"
                  value={form.preferences.groupSize}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: { ...form.preferences, groupSize: e.target.value },
                    })
                  }
                >
                  <option value="Any">Any</option>
                  <option value="1-on-1">1-on-1</option>
                  <option value="Small Group (2-5)">Small Group (2-5)</option>
                  <option value="Large Group (6+)">Large Group (6+)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pref-vibe">
                  Partner Vibe
                </label>
                <input
                  id="pref-vibe"
                  type="text"
                  className="form-input"
                  value={form.preferences.partnerVibe}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: { ...form.preferences, partnerVibe: e.target.value },
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pref-looking">
                  Looking For
                </label>
                <input
                  id="pref-looking"
                  type="text"
                  className="form-input"
                  value={form.preferences.lookingFor}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: { ...form.preferences, lookingFor: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 14,
              }}
            >
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="btn btn-danger btn-sm"
              >
                <Trash2 size={15} /> Delete Account
              </button>

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => navigate(-1)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
                  <Save size={18} />
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Account"
      >
        <p style={{ color: 'var(--grey-700)', marginBottom: 20 }}>
          Are you sure you want to permanently delete your PairUp account? All your created
          activities, partner requests, messages, and reviews will be removed.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            onClick={() => setShowDeleteModal(false)}
            className="btn btn-outline"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDeleteAccount}
            className="btn btn-danger"
          >
            {deleting ? 'Deleting...' : 'Confirm Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default EditProfilePage;
