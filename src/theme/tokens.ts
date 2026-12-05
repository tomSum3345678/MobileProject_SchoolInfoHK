export interface AppColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  border: string;
  borderSubtle: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  heart: string;
  heartSoft: string;
  compare: string;
  compareSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  diffHighlight: string;
  tabBar: string;
  tabBarBorder: string;
  overlay: string;
}

export const LIGHT_COLORS: AppColors = {
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F7',
  surfaceElevated: '#FFFFFF',
  border: '#E2E8F0',
  borderSubtle: '#F1F5F9',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#2563EB',
  primarySoft: '#EFF6FF',
  primaryText: '#FFFFFF',
  heart: '#E11D48',
  heartSoft: '#FFF1F2',
  compare: '#7C3AED',
  compareSoft: '#F5F3FF',
  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  diffHighlight: '#FEF9C3',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  overlay: 'rgba(15, 23, 42, 0.48)',
};

export const DARK_COLORS: AppColors = {
  background: '#0B1120',
  surface: '#111827',
  surfaceAlt: '#1E293B',
  surfaceElevated: '#172033',
  border: '#273549',
  borderSubtle: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#60A5FA',
  primarySoft: 'rgba(96, 165, 250, 0.16)',
  primaryText: '#0B1120',
  heart: '#FB7185',
  heartSoft: 'rgba(251, 113, 133, 0.16)',
  compare: '#A78BFA',
  compareSoft: 'rgba(167, 139, 250, 0.18)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.16)',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  diffHighlight: 'rgba(250, 204, 21, 0.14)',
  tabBar: '#0F172A',
  tabBarBorder: '#1E293B',
  overlay: 'rgba(0, 0, 0, 0.68)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;
