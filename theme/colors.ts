export const lightTheme = {
  background: '#F8F9FA', surface: '#FFFFFF', surfaceSecondary: '#F1F3F5', text: '#1A1A2E', textSecondary: '#6B7280', textTertiary: '#9CA3AF',
  primary: '#8B5CF6', primaryLight: '#EDE9FE', primaryDark: '#6D28D9', secondary: '#06B6D4', secondaryLight: '#CFFAFE',
  danger: '#EF4444', dangerLight: '#FEE2E2', warning: '#F59E0B', warningLight: '#FEF3C7', success: '#10B981', successLight: '#D1FAE5',
  border: '#E5E7EB', borderLight: '#F3F4F6', shadow: 'rgba(0,0,0,0.08)', disabled: '#D1D5DB', card: '#FFFFFF', overlay: 'rgba(0,0,0,0.5)',
};
export const darkTheme = {
  background: '#0F0F1A', surface: '#1A1A2E', surfaceSecondary: '#252540', text: '#F1F5F9', textSecondary: '#94A3B8', textTertiary: '#64748B',
  primary: '#A78BFA', primaryLight: '#2E1065', primaryDark: '#C4B5FD', secondary: '#22D3EE', secondaryLight: '#083344',
  danger: '#F87171', dangerLight: '#450A0A', warning: '#FBBF24', warningLight: '#451A03', success: '#34D399', successLight: '#064E3B',
  border: '#2D2D4A', borderLight: '#1F1F38', shadow: 'rgba(0,0,0,0.3)', disabled: '#4B5563', card: '#1A1A2E', overlay: 'rgba(0,0,0,0.7)',
};
export type ThemeColors = typeof lightTheme;
