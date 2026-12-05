import { useColorScheme } from 'react-native';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { DARK_COLORS, LIGHT_COLORS, type AppColors } from '@/theme/tokens';

export interface AppTheme {
  isDark: boolean;
  colors: AppColors;
}

export function useAppTheme(): AppTheme {
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const systemScheme = useColorScheme();

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  return {
    isDark,
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
  };
}
