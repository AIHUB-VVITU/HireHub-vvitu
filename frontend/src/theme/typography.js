/**
 * Design System - Typography Constants
 *
 * Standardized typography scale and styles
 */

/**
 * Typography Hierarchy
 * Consistent text styles across all pages
 */
export const TYPOGRAPHY_SCALE = {
  // Page title (main heading on each page)
  pageTitle: {
    variant: 'h4',
    fontWeight: 700,
    mb: 0.5
  },

  // Major section title
  sectionTitle: {
    variant: 'h5',
    fontWeight: 600,
    mb: 2
  },

  // Minor section title / subsection
  subsectionTitle: {
    variant: 'h6',
    fontWeight: 600,
    mb: 1.5
  },

  // Card title
  cardTitle: {
    variant: 'h6',
    fontWeight: 600,
    mb: 1
  },

  // Stat card value
  statValue: {
    variant: 'h4',
    fontWeight: 700
  },

  // Stat card label
  statLabel: {
    variant: 'caption',
    color: 'text.secondary'
  },

  // Body text (regular content)
  body: {
    variant: 'body1',
    lineHeight: 1.7
  },

  // Caption text (helper text, metadata)
  caption: {
    variant: 'body2',
    color: 'text.secondary'
  }
};

/**
 * Font Weight Scale
 */
export const FONT_WEIGHT = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700
};

/**
 * Line Height Scale
 */
export const LINE_HEIGHT = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
  loose: 2
};

/**
 * Text Truncation Styles
 * For long text that needs ellipsis
 */
export const TEXT_TRUNCATE = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
};

/**
 * Multi-line truncation
 * @param {number} lines - Number of lines before truncation
 */
export const getMultiLineTruncate = (lines = 2) => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
});

/**
 * Heading styles for rendering
 */
export const HEADINGS = {
  h1: {
    fontSize: { xs: '2rem', md: '2.5rem' },
    fontWeight: 700,
    lineHeight: 1.2
  },
  h2: {
    fontSize: { xs: '1.75rem', md: '2rem' },
    fontWeight: 700,
    lineHeight: 1.3
  },
  h3: {
    fontSize: { xs: '1.5rem', md: '1.75rem' },
    fontWeight: 600,
    lineHeight: 1.3
  },
  h4: {
    fontSize: { xs: '1.25rem', md: '1.5rem' },
    fontWeight: 600,
    lineHeight: 1.4
  },
  h5: {
    fontSize: { xs: '1.125rem', md: '1.25rem' },
    fontWeight: 600,
    lineHeight: 1.4
  },
  h6: {
    fontSize: { xs: '1rem', md: '1.125rem' },
    fontWeight: 600,
    lineHeight: 1.5
  }
};

/**
 * Text alignment helpers
 */
export const TEXT_ALIGN = {
  left: { textAlign: 'left' },
  center: { textAlign: 'center' },
  right: { textAlign: 'right' },
  justify: { textAlign: 'justify' }
};

/**
 * Responsive font size helper
 */
export const getResponsiveFontSize = (base = 14) => ({
  fontSize: {
    xs: base - 2,
    sm: base,
    md: base + 2
  }
});
