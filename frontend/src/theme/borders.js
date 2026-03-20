/**
 * Design System - Border Constants
 *
 * Standardized border styles for consistency and theme support
 */

/**
 * Border Radius Scale
 * Consistent rounding across components
 */
export const BORDER_RADIUS = {
  none: 0,
  small: 1,    // 4px - buttons, small chips
  medium: 2,   // 8px - cards, papers, inputs
  large: 3,    // 12px - hero sections, major containers
  xl: 4,       // 16px - modals, dialogs
  round: '50%' // circular elements
};

/**
 * Theme-aware border color helper
 * Returns appropriate border color based on theme mode
 */
export const getBorderColor = (theme) => {
  return theme.palette.mode === 'dark'
    ? 'rgba(255, 255, 255, 0.12)'
    : 'rgba(0, 0, 0, 0.12)';
};

/**
 * Border style object for use in sx prop
 */
export const getBorder = (theme, width = 1) => ({
  border: `${width}px solid ${getBorderColor(theme)}`
});

/**
 * Standard border styles
 */
export const BORDERS = {
  // Width
  width: {
    thin: '1px',
    medium: '2px',
    thick: '3px'
  },

  // Complete border objects (use with theme callback)
  standard: (theme) => ({
    border: `1px solid ${getBorderColor(theme)}`
  }),

  thick: (theme) => ({
    border: `2px solid ${getBorderColor(theme)}`
  }),

  // Border radius presets
  radius: BORDER_RADIUS,

  // Card border style (most common)
  card: (theme) => ({
    border: `1px solid ${getBorderColor(theme)}`,
    borderRadius: BORDER_RADIUS.medium
  }),

  // Input border style
  input: (theme) => ({
    border: `1px solid ${getBorderColor(theme)}`,
    borderRadius: BORDER_RADIUS.small
  }),

  // Hero/major section border style
  hero: (theme) => ({
    border: `1px solid ${getBorderColor(theme)}`,
    borderRadius: BORDER_RADIUS.large
  })
};

/**
 * Focus outline for accessibility
 * Visible focus indicator on all interactive elements
 */
export const FOCUS_OUTLINE = {
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'primary.main',
    outlineOffset: '2px'
  }
};

/**
 * Divider color helper
 */
export const getDividerColor = (theme) => {
  return theme.palette.mode === 'dark'
    ? 'rgba(255, 255, 255, 0.08)'
    : 'rgba(0, 0, 0, 0.08)';
};
