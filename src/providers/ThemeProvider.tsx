// src/providers/ThemeProvider.tsx
// Pure context provider exposing active ThemePalette and memoized style factory hook.

import React, { createContext, useContext, useMemo } from 'react';
import { DARK_THEME_COLORS, type ThemePalette } from '../shared/constants/theme.constants';
import {
  useThemeProviderPresenter,
  type ThemeState,
} from './useThemeProviderPresenter';

const ThemeContext = createContext<ThemeState>({
  themePreference: 'system',
  isDark: true,
  colors: DARK_THEME_COLORS,
  setThemePreference: () => {},
});

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps): React.JSX.Element {
  const value = useThemeProviderPresenter();
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  return useContext(ThemeContext);
}

export function useThemedStyles<T>(factory: (colors: ThemePalette) => T): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [factory, colors]);
}
