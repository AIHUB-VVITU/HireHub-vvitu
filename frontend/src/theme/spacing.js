/**
 * Design System - Spacing Constants
 *
 * Standardized spacing values to ensure consistency across all pages
 */

export const SPACING = {
  // Page-level spacing
  page: {
    py: 4,  // 32px vertical padding
    px: 3   // 24px horizontal padding
  },

  // Section spacing
  section: {
    mb: 4   // 32px margin bottom
  },

  // Hero section spacing
  hero: {
    p: 4,          // 32px padding
    mb: 4,         // 32px margin bottom
    borderRadius: 3 // 12px border radius
  },

  // Card spacing
  card: {
    p: 2    // 16px padding
  },

  // Card grid spacing
  cardGrid: 3,  // 24px gap between cards

  // Button group spacing
  buttonGroup: 2,  // 16px gap between buttons

  // Filter bar spacing
  filterBar: {
    mb: 3,   // 24px margin bottom
    gap: 2   // 16px gap between elements
  },

  // Table spacing
  table: {
    mb: 3,   // 24px margin bottom
    p: 3     // 24px padding
  },

  // Empty state spacing
  emptyState: {
    p: 6,    // 48px padding
    mb: 3    // 24px margin bottom
  }
};

/**
 * Responsive padding helper
 * Returns object with responsive padding values
 */
export const getResponsivePadding = (base = 3) => ({
  p: { xs: base - 1, md: base }
});

/**
 * Responsive spacing for different breakpoints
 */
export const RESPONSIVE_SPACING = {
  hero: {
    p: { xs: 3, md: 4 },
    mb: { xs: 3, md: 4 }
  },
  page: {
    py: { xs: 3, md: 4 },
    px: { xs: 2, md: 3 }
  }
};
