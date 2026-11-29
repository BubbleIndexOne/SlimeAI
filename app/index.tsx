// app/index.tsx
// Pure declarative root loading view — redirect logic lives in useRootRedirectPresenter.

import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRootRedirectPresenter } from '../src/features/auth/presenters/useRootRedirectPresenter';
import { useTheme, useThemedStyles } from '../src/providers/ThemeProvider';
import type { ThemePalette } from '../src/shared/constants/theme.constants';

export default function RootIndex(): React.JSX.Element {
  useRootRedirectPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.PRIMARY} />
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.BACKGROUND,
    },
  });
