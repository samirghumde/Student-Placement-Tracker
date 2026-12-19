export const APPLICATION_STATUSES = [
  'Applied',
  'Online Assessment',
  'Technical Interview',
  'HR Interview',
  'Selected',
  'Rejected',
];

export const JOB_TYPES = ['Full-time', 'Internship', 'PPO / Internship + FT'];

export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];

export const STATUS_META = {
  Applied: {
    label: 'Applied',
    shortLabel: 'Applied',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
    chartColor: '#3b82f6',
  },
  'Online Assessment': {
    label: 'Online Assessment',
    shortLabel: 'OA',
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
    chartColor: '#7c3aed',
  },
  'Technical Interview': {
    label: 'Technical Interview',
    shortLabel: 'Tech Int.',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    chartColor: '#d97706',
  },
  'HR Interview': {
    label: 'HR Interview',
    shortLabel: 'HR Int.',
    bg: 'bg-cyan-50',
    text: 'text-cyan-800',
    border: 'border-cyan-200',
    dot: 'bg-cyan-500',
    chartColor: '#0891b2',
  },
  Selected: {
    label: 'Selected',
    shortLabel: 'Selected',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    chartColor: '#059669',
  },
  Rejected: {
    label: 'Rejected',
    shortLabel: 'Rejected',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
    chartColor: '#e11d48',
  },
};

export const formatDate = (dateValue, includeTime = false) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  const options = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };

  if (includeTime) {
    options.hour = 'numeric';
    options.minute = '2-digit';
  }

  return date.toLocaleString('en-IN', options);
};

export const toInputDate = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const toInputDateTime = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

export const getRelativeDayLabel = (dateValue) => {
  if (!dateValue) return '';
  const target = new Date(dateValue);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );
  const diffDays = Math.round((startTarget - startToday) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1) return `In ${diffDays} days`;
  return `${Math.abs(diffDays)} days ago`;
};

export const formatPackage = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return `${num.toFixed(num % 1 === 0 ? 0 : 1)} LPA`;
};
