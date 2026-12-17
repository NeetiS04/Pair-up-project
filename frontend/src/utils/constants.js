export const CATEGORIES = [
  'Sports',
  'Travel',
  'Fitness',
  'Gaming',
  'Learning',
  'Music',
  'Entertainment',
];

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Pro'];
export const ACTIVITY_LEVELS = ['Any', 'Beginner', 'Intermediate', 'Advanced'];

export const AVAILABILITY_OPTIONS = [
  'Early Mornings',
  'Weekdays',
  'Weekday Evenings',
  'Weekends',
  'Flexible',
];

export const BUDGET_OPTIONS = [
  'Free',
  'Low ($5 - $15)',
  'Moderate ($15 - $35)',
  'Premium ($35+)',
  'Split Equally',
];

export const formatDate = (dateStr) => {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
