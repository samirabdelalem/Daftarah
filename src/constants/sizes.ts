export const Typography = {
  // Sizes
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 19,
  xl: 22,
  '2xl': 26,
  '3xl': 32,
  '4xl': 40,

  // Weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,

  // Font Family
  fontFamily: 'System', // Changed to System for offline compatibility
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
};

export const Radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16, // Reduced for card style
  '2xl': 24,
  full: 9999,
};

export const Layout = {
  tabBarHeight: 80, // Custom Floating Tab
  headerHeight: 60,
  cardElevation: 8,
  containerPadding: 20,
};
