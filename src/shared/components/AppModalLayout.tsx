// src/shared/components/AppModalLayout.tsx
// Unified 100% opaque native modal workspace shared across all forms, pickers, connectors, and detail routes.

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../providers/ThemeProvider';
import { useAppModalPresenter } from './useAppModalPresenter';
import { SPACING, RADII, type ThemePalette } from '../constants/theme.constants';

interface AppModalLayoutProps {
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  scrollable?: boolean;
  onClose?: () => void;
  children: React.ReactNode;
}

export function AppModalLayout({
  title,
  subtitle,
  headerRight,
  footer,
  scrollable = true,
  onClose,
  children,
}: AppModalLayoutProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { onClosePress } = useAppModalPresenter(onClose);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {headerRight ? <View style={styles.headerRight}>{headerRight}</View> : null}
        <TouchableOpacity style={styles.closeBtn} onPress={onClosePress} hitSlop={8}>
          <Ionicons name="close" size={20} color={colors.TEXT_PRIMARY} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        {scrollable ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.body}>{children}</View>
        )}

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.BACKGROUND },
    flex: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      paddingHorizontal: SPACING.LG,
      paddingVertical: SPACING.MD,
      borderBottomWidth: 1,
      borderBottomColor: colors.BORDER_SUBTLE,
      backgroundColor: colors.BACKGROUND,
    },
    headerText: { flex: 1 },
    title: { color: colors.TEXT_PRIMARY, fontSize: 19, fontWeight: '700' },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    headerRight: { alignItems: 'center', justifyContent: 'center' },
    closeBtn: {
      width: 34,
      height: 34,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE_ELEVATED,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrollContent: { padding: SPACING.LG, paddingBottom: SPACING.XXL },
    body: { flex: 1, paddingHorizontal: SPACING.LG, paddingTop: SPACING.MD },
    footer: {
      paddingHorizontal: SPACING.LG,
      paddingVertical: SPACING.MD,
      borderTopWidth: 1,
      borderTopColor: colors.BORDER_SUBTLE,
      backgroundColor: colors.BACKGROUND,
      gap: SPACING.SM,
    },
  });
