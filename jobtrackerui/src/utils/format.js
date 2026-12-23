export const enumLabel = (value = '') => value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, options).format(new Date(`${value}`.length === 10 ? `${value}T12:00:00` : value));
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export function relativeDay(value) {
  if (!value) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(`${value}T12:00:00`);
  const difference = Math.round((date - today) / 86400000);
  if (difference === 0) return 'Today';
  if (difference === 1) return 'Tomorrow';
  if (difference === -1) return 'Yesterday';
  if (difference > 1) return `In ${difference} days`;
  return `${Math.abs(difference)} days ago`;
}

export function formatSalary(salary, unit) {
  if (salary == null || salary === '') return '—';
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(salary)}${unit ? ` / ${enumLabel(unit)}` : ''}`;
}

export function initials(value = '') {
  return value.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'U';
}
