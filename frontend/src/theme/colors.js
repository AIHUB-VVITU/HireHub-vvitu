/**
 * Design System - Color Constants
 *
 * Standardized color mappings for consistent theming
 */

/**
 * Status Colors
 * Consistent color mapping for application/placement status across all pages
 */
export const STATUS_COLORS = {
  // Application status
  pending: 'warning',
  shortlisted: 'info',
  selected: 'success',
  rejected: 'error',
  withdrawn: 'default',

  // Placement status
  active: 'info',
  placed: 'success',
  unplaced: 'warning',

  // Drive status
  draft: 'default',
  published: 'info',
  ongoing: 'primary',
  completed: 'success',
  cancelled: 'error'
};

/**
 * Get status color
 * @param {string} status - Status value
 * @returns {string} MUI color variant
 */
export const getStatusColor = (status) => {
  const normalizedStatus = status?.toLowerCase();
  return STATUS_COLORS[normalizedStatus] || 'default';
};

/**
 * Priority Colors
 */
export const PRIORITY_COLORS = {
  low: 'info',
  medium: 'warning',
  high: 'error',
  urgent: 'error'
};

/**
 * Semantic Colors (use theme palette)
 */
export const SEMANTIC_COLORS = {
  primary: 'primary.main',
  secondary: 'secondary.main',
  success: 'success.main',
  error: 'error.main',
  warning: 'warning.main',
  info: 'info.main',
  text: {
    primary: 'text.primary',
    secondary: 'text.secondary',
    disabled: 'text.disabled'
  }
};

/**
 * Background Colors (theme-aware)
 */
export const getBackgroundColor = (theme, variant = 'paper') => {
  const colors = {
    paper: theme.palette.background.paper,
    default: theme.palette.background.default,
    primary: theme.palette.mode === 'dark'
      ? 'rgba(96, 165, 250, 0.1)'
      : 'rgba(27, 54, 93, 0.05)',
    success: theme.palette.mode === 'dark'
      ? 'rgba(52, 211, 153, 0.1)'
      : 'rgba(40, 167, 69, 0.05)',
    error: theme.palette.mode === 'dark'
      ? 'rgba(248, 113, 113, 0.1)'
      : 'rgba(220, 53, 69, 0.05)',
    warning: theme.palette.mode === 'dark'
      ? 'rgba(251, 191, 36, 0.1)'
      : 'rgba(255, 193, 7, 0.05)'
  };

  return colors[variant] || colors.paper;
};

/**
 * Gradient helpers (theme-aware)
 */
export const GRADIENTS = {
  primary: (theme) => theme.palette.mode === 'dark'
    ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
    : 'linear-gradient(135deg, #1B365D 0%, #2C5F8D 100%)',

  success: (theme) => theme.palette.mode === 'dark'
    ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.15) 0%, rgba(16, 185, 129, 0.15) 100%)'
    : 'linear-gradient(135deg, #28A745 0%, #1E7E34 100%)',

  info: (theme) => theme.palette.mode === 'dark'
    ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)'
    : 'linear-gradient(135deg, #0056B3 0%, #0070C0 100%)',

  warning: (theme) => theme.palette.mode === 'dark'
    ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.15) 100%)'
    : 'linear-gradient(135deg, #FFC107 0%, #FF9800 100%)'
};

/**
 * Chart Colors (for data visualization)
 */
export const CHART_COLORS = [
  '#1B365D', // Primary blue
  '#28A745', // Success green
  '#0056B3', // Info blue
  '#FFC107', // Warning yellow
  '#DC3545', // Error red
  '#2C5F8D', // Secondary blue
  '#6C757D', // Gray
  '#17A2B8'  // Teal
];

/**
 * Shadow colors (theme-aware)
 */
export const getShadowColor = (theme, color = 'primary') => {
  const baseColor = {
    primary: theme.palette.mode === 'dark'
      ? 'rgba(96, 165, 250, 0.2)'
      : 'rgba(27, 54, 93, 0.2)',
    success: theme.palette.mode === 'dark'
      ? 'rgba(52, 211, 153, 0.2)'
      : 'rgba(40, 167, 69, 0.2)',
    error: theme.palette.mode === 'dark'
      ? 'rgba(248, 113, 113, 0.2)'
      : 'rgba(220, 53, 69, 0.2)'
  };

  return baseColor[color] || baseColor.primary;
};
