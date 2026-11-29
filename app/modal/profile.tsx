// app/modal/profile.tsx
// Full opaque Edit Profile modal page inside unified AppModalLayout.

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { AppModalLayout } from '../../src/shared/components/AppModalLayout';
import { useProfileModalPresenter } from '../../src/features/settings/presenters/useProfileModalPresenter';
import { useTheme, useThemedStyles } from '../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../src/shared/constants/theme.constants';

export default function ProfileModalScreen(): React.JSX.Element {
  const p = useProfileModalPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title="Edit Profile"
      subtitle={p.email || 'Account details'}
      footer={
        <TouchableOpacity style={styles.saveBtn} onPress={p.onSave} disabled={p.isSaving}>
          {p.isSaving ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.saveText}>Save Profile</Text>
          )}
        </TouchableOpacity>
      }
    >
      <View style={styles.card}>
        <Text style={styles.label}>Account Email</Text>
        <Text style={styles.emailValue}>{p.email || 'Not signed in'}</Text>

        <Text style={styles.label}>Display Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Display name"
          placeholderTextColor={colors.TEXT_MUTED}
          value={p.displayName}
          onChangeText={p.onChangeDisplayName}
        />
      </View>
    </AppModalLayout>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    label: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600', marginBottom: SPACING.XS },
    emailValue: { color: colors.TEXT_MUTED, fontSize: 14, marginBottom: SPACING.LG },
    input: {
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      fontSize: 15,
    },
    saveBtn: { backgroundColor: colors.PRIMARY, borderRadius: RADII.MD, paddingVertical: 15, alignItems: 'center' },
    saveText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
  });
