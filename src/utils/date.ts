import {
  format,
  formatDistanceToNowStrict,
  isThisYear,
  isToday,
  isTomorrow,
  isValid,
  isYesterday,
  parse,
  parseISO,
} from 'date-fns';

const DATE_INPUT_FORMAT = 'yyyy-MM-dd';

/** ISO timestamp -> value for `<input type="date">` (local time). */
export const toDateInputValue = (iso: string | null): string =>
  iso ? format(parseISO(iso), DATE_INPUT_FORMAT) : '';

/** `<input type="date">` value -> ISO timestamp at local midnight, or null. */
export const fromDateInputValue = (value: string): string | null => {
  if (!value) return null;
  const date = parse(value, DATE_INPUT_FORMAT, new Date());
  return isValid(date) ? date.toISOString() : null;
};

export const formatShortDate = (iso: string): string => {
  const date = parseISO(iso);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, isThisYear(date) ? 'MMM d' : 'MMM d, yyyy');
};

export const formatDateTime = (iso: string): string =>
  format(parseISO(iso), "MMM d, yyyy 'at' h:mm a");

export const formatTime = (iso: string): string => format(parseISO(iso), 'h:mm a');

export const formatRelative = (iso: string): string =>
  formatDistanceToNowStrict(parseISO(iso), { addSuffix: true });

export const formatDayHeading = (iso: string): string => {
  const date = parseISO(iso);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, isThisYear(date) ? 'EEEE, MMM d' : 'EEEE, MMM d, yyyy');
};

export const getGreeting = (date = new Date()): string => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};
