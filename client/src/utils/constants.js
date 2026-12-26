export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time'];

export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

export const STATUS_FILTER_OPTIONS = ['All', ...APPLICATION_STATUSES];

export const STATUS_STYLES = {
  Applied: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200/80',
    dot: 'bg-blue-600',
    statBg: 'bg-blue-50 text-blue-600',
    ring: 'hover:border-blue-300',
  },
  Interview: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
    statBg: 'bg-amber-50 text-amber-600',
    ring: 'hover:border-amber-300',
  },
  Selected: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
    statBg: 'bg-emerald-50 text-emerald-600',
    ring: 'hover:border-emerald-300',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
    statBg: 'bg-rose-50 text-rose-600',
    ring: 'hover:border-rose-300',
  },
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) {
    return new Date().toISOString().split('T')[0];
  }
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
};
