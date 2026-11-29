// src/providers/useThemeProviderPresenter.ts
// Headless presenter resolving active light/dark palette from user preference + OS color scheme.

import { useState, useMemo, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { USER_THEMES } from '../shared/constants/constants';
import {
  DARK_THEME_COLORS,
  LIGHT_THEME_COLORS,
  type ThemePalette,
} from '../shared/constants/theme.constants';
import { useUserSettings } from '../features/settings/hooks/useUserSettings';

export type UserTheme = typeof USER_THEMES[number];

export interface ThemeState {
  themePreference: UserTheme;
  isDark: boolean;
  colors: ThemePalette;
  setThemePreference: (theme: UserTheme) => void;
}

export function useThemeProviderPresenter(): ThemeState {
  const systemScheme = useColorScheme();
  const { settings } = useUserSettings();
  const [localOverride, setLocalOverride] = useState<UserTheme | null>(null);

  const themePreference: UserTheme = localOverride ?? settings?.theme ?? 'system';

  const isDark = useMemo(() => {
    if (themePreference === 'dark') return true;
    if (themePreference === 'light') return false;
    return systemScheme === 'dark';
  }, [themePreference, systemScheme]);

  const colors = useMemo(
    () => (isDark ? DARK_THEME_COLORS : LIGHT_THEME_COLORS),
    [isDark],
  );

  const setThemePreference = useCallback((theme: UserTheme) => {
    setLocalOverride(theme);
  }, []);

  return { themePreference, isDark, colors, setThemePreference };
}
