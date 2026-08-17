/** Hermes has no Intl.RelativeTimeFormat; keep formatting engine-safe. */

function trimDecimal(value: number): string {
  return value.toFixed(1).replace(/\.0$/, '');
}

export function formatCount(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs >= 1_000_000_000) {
    return `${sign}${trimDecimal(abs / 1_000_000_000)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${trimDecimal(abs / 1_000_000)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${trimDecimal(abs / 1_000)}k`;
  }
  return String(value);
}

export function formatAbsoluteCount(value: number): string {
  const [whole, fraction] = String(value).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

function plural(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'} ago`;
}

export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) {
    return iso;
  }

  const diffSec = Math.max(0, Math.round((Date.now() - then) / 1000));

  if (diffSec < 60) {
    return 'just now';
  }
  if (diffSec < 3600) {
    return plural(Math.round(diffSec / 60), 'minute');
  }
  if (diffSec < 86_400) {
    return plural(Math.round(diffSec / 3600), 'hour');
  }
  if (diffSec < 86_400 * 30) {
    return plural(Math.round(diffSec / 86_400), 'day');
  }
  if (diffSec < 86_400 * 365) {
    return plural(Math.round(diffSec / (86_400 * 30)), 'month');
  }
  return plural(Math.round(diffSec / (86_400 * 365)), 'year');
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  const month = MONTHS[date.getMonth()];
  if (month === undefined) {
    return iso;
  }
  return `${month} ${date.getDate()}, ${date.getFullYear()}`;
}
