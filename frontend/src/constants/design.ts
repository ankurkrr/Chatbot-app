import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Color Palette - Based on the original CSS variables
export const Colors = {
  // Background colors
  background: '#202123', // --background
  foreground: '#FFFFFF', // --foreground
  
  // Card colors
  card: '#2A2B32', // --card
  cardForeground: '#FFFFFF', // --card-foreground
  
  // Popover colors
  popover: '#2A2B32', // --popover
  popoverForeground: '#FFFFFF', // --popover-foreground
  
  // Primary colors
  primary: '#8B5CF6', // --primary (purple)
  primaryForeground: '#FFFFFF', // --primary-foreground
  
  // Secondary colors
  secondary: '#343541', // --secondary
  secondaryForeground: '#9CA3AF', // --secondary-foreground
  
  // Muted colors
  muted: '#9CA3AF', // --muted
  mutedForeground: '#D1D5DB', // --muted-foreground
  
  // Accent colors
  accent: '#8B5CF6', // --accent (purple)
  accentForeground: '#FFFFFF', // --accent-foreground
  
  // Destructive colors
  destructive: '#EF4444', // --destructive
  destructiveForeground: '#FFFFFF', // --destructive-foreground
  
  // Border and input colors
  border: '#343541', // --border
  input: '#2A2B32', // --input
  ring: '#8B5CF6', // --ring (purple)
  
  // Sidebar colors
  sidebar: {
    background: '#343541', // --sidebar-background
    foreground: '#FFFFFF', // --sidebar-foreground
    primary: '#8B5CF6', // --sidebar-primary
    primaryForeground: '#FFFFFF', // --sidebar-primary-foreground
    accent: '#8B5CF6', // --sidebar-accent
    accentForeground: '#FFFFFF', // --sidebar-accent-foreground
    border: '#3A3B40', // --sidebar-border
    ring: '#8B5CF6', // --sidebar-ring
  },
  
  // Sweeny AI specific colors
  hover: '#3A3B40', // --hover-bg
  textPrimary: '#FFFFFF', // --text-primary
  textSecondary: '#D1D5DB', // --text-secondary
  textMuted: '#9CA3AF', // --text-muted
  
  // Success, warning, info
  success: '#10B981',
  successForeground: '#FFFFFF',
  warning: '#F59E0B',
  warningForeground: '#000000',
  info: '#3B82F6',
  infoForeground: '#FFFFFF',
  
  // Transparent colors
  overlay: 'rgba(0, 0, 0, 0.5)',
  white10: 'rgba(255, 255, 255, 0.1)',
  white20: 'rgba(255, 255, 255, 0.2)',
  white30: 'rgba(255, 255, 255, 0.3)',
  
  // Status colors
  online: '#10B981',
  offline: '#6B7280',
  typing: '#8B5CF6',
};

// Typography
export const Typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  fontWeights: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
  fontFamilies: {
    primary: 'System', // Will use system font for better React Native compatibility
    heading: 'System',
    mono: 'Courier',
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 80,
  '5xl': 96,
};

// Border Radius
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

// Shadows
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 25,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 8,
  },
};

// Layout
export const Layout = {
  window: {
    width,
    height,
  },
  isSmallDevice: width < 375,
  isTablet: width >= 768,
  headerHeight: 60,
  tabBarHeight: 80,
  drawerWidth: 280,
  maxContentWidth: 768,
};

// Z-Index
export const ZIndex = {
  base: 0,
  modal: 1000,
  overlay: 999,
  dropdown: 50,
  header: 40,
  sidebar: 30,
  fab: 20,
  tooltip: 60,
};

// Animation durations
export const Animation = {
  fast: 150,
  normal: 200,
  slow: 300,
  slower: 500,
};

// Common style combinations
export const CommonStyles = {
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.md,
  },
  button: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  buttonPrimary: {
    backgroundColor: Colors.primary,
  },
  buttonSecondary: {
    backgroundColor: Colors.secondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  text: {
    color: Colors.foreground,
    fontSize: Typography.fontSizes.base,
    fontFamily: Typography.fontFamilies.primary,
  },
  textSecondary: {
    color: Colors.textSecondary,
    fontSize: Typography.fontSizes.sm,
    fontFamily: Typography.fontFamilies.primary,
  },
  textMuted: {
    color: Colors.textMuted,
    fontSize: Typography.fontSizes.sm,
    fontFamily: Typography.fontFamilies.primary,
  },
  input: {
    backgroundColor: Colors.input,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.foreground,
    fontSize: Typography.fontSizes.base,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.white10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
};
