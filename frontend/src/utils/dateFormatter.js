import { format, formatDistanceToNow, isToday, isTomorrow, isPast } from 'date-fns';

/**
 * Format date to readable format
 * @param {string|Date} date
 * @returns {string} - e.g., "December 18, 2025"
 */
export const formatDate = (date) => {
  if (!date) return '';
  // Full readable date: e.g., "16 February 2026"
  return format(new Date(date), 'd MMMM yyyy');
};

/**
 * Format date in DD/MM/YYYY format
 * @param {string|Date} date
 * @returns {string} - e.g., "18/12/2025"
 */
export const formatDateShort = (date) => {
  if (!date) return '';
  // Compact readable date: e.g., "16 Feb 2026"
  return format(new Date(date), 'dd MMM yyyy');
};

/**
 * Format date with time
 * @param {string|Date} date
 * @returns {string} - e.g., "December 18, 2025 at 10:00 AM"
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'PPP p');
};

/**
 * Format time only
 * @param {string|Date} date
 * @returns {string} - e.g., "10:00 AM"
 */
export const formatTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'p');
};

/**
 * Format date as relative time
 * @param {string|Date} date
 * @returns {string} - e.g., "2 hours ago"
 */
export const formatTimeAgo = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

/**
 * Format deadline with urgency
 * @param {string|Date} deadline
 * @returns {Object} - { text: string, color: string, urgent: boolean }
 */
export const formatDeadline = (deadline) => {
  if (!deadline) return { text: '', color: 'default', urgent: false };

  const deadlineDate = new Date(deadline);
  const now = new Date();
  const diff = deadlineDate - now;
  const msPerDay = 1000 * 60 * 60 * 24;
  const days = Math.floor(diff / msPerDay);
  const daysLeft = Math.ceil(diff / msPerDay);
  const hours = Math.floor(diff / (1000 * 60 * 60));

  if (isPast(deadlineDate)) {
    return { text: 'Expired', color: 'error', urgent: false, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
  }

  if (isToday(deadlineDate)) {
    if (hours <= 3) {
      return { text: `${hours} hours left`, color: 'error', urgent: true, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
    }
    return { text: 'Today', color: 'warning', urgent: true, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
  }

  if (isTomorrow(deadlineDate)) {
    return { text: 'Tomorrow', color: 'warning', urgent: true, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
  }

  if (days === 1) {
    return { text: '1 day left', color: 'warning', urgent: true, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
  }

  if (days <= 3) {
    return { text: `${days} days left`, color: 'warning', urgent: true, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
  }

  if (days <= 7) {
    return { text: `${days} days left`, color: 'info', urgent: false, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
  }

  return { text: formatDate(deadlineDate), color: 'default', urgent: false, daysLeft: daysLeft, date: formatDate(deadlineDate), dateFormatted: formatDateShort(deadlineDate) };
};

/**
 * Format date for form inputs
 * @param {string|Date} date
 * @returns {string} - YYYY-MM-DD
 */
export const formatDateForInput = (date) => {
  if (!date) return '';
  return format(new Date(date), 'yyyy-MM-dd');
};

/**
 * Format date range
 * @param {string|Date} startDate
 * @param {string|Date} endDate
 * @returns {string} - e.g., "Dec 18 - Dec 25, 2025"
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (start.getFullYear() === end.getFullYear()) {
    if (start.getMonth() === end.getMonth()) {
      return `${format(start, 'MMM d')} - ${format(end, 'd, yyyy')}`;
    }
    return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
  }
  
  return `${format(start, 'MMM d, yyyy')} - ${format(end, 'MMM d, yyyy')}`;
};

/**
 * Check if date is in the past
 * @param {string|Date} date
 * @returns {boolean}
 */
export const isDatePast = (date) => {
  if (!date) return false;
  return isPast(new Date(date));
};

/**
 * Check if date is today
 * @param {string|Date} date
 * @returns {boolean}
 */
export const isDateToday = (date) => {
  if (!date) return false;
  return isToday(new Date(date));
};
