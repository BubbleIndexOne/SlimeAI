// src/features/settings/components/ProfileBottomSheet.tsx
// Compact blurred-backdrop sheet for editing user display name & viewing account identity.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetScrollView, BottomSheetTextInput, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { useProfileModalPresenter } from '../presenters/useProfileModalPresenter';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ProfileBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  onClose: () => void;
}

export function ProfileBottomSheet({ sheetRef, onClose }: ProfileBottomSheetProps): React.JSX.Element {
  const p = useProfileModalPresenter(onClose);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet sheetRef={sheetRef} snapPoints={[...SHEET_SNAP_POINTS.PROFILE_EDIT]} onDismiss={onClose}>
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={26} color={colors.PRIMARY} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.title}>Edit Profile</Text>
            <Text style={styles.email}>{p.email}</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={18} color={colors.TEXT_SECONDARY} />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Display Name</Text>
        <BottomSheetTextInput
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="done"
          onSubmitEditing={p.onSave}
          value={p.displayName}
          onChangeText={p.onChangeDisplayName}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={p.onSave} disabled={p.isSaving}>
          {p.isSaving ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.saveText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </BottomSheetScrollView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.LG, paddingBottom: SPACING.XXL },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      marginTop: SPACING.SM,
      marginBottom: SPACING.LG,
    },
    avatarCircle: {
      width: 52,
      height: 52,
      borderRadius: RADII.FULL,
      backgroundColor: colors.PRIMARY_SOFT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    email: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE_ELEVATED,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      color: colors.TEXT_MUTED,
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: SPACING.SM,
    },
    input: {
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 13,
      color: colors.TEXT_PRIMARY,
      fontSize: 15,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.LG,
    },
    saveBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      alignItems: 'center',
    },
    saveText: { color: colors.PRIMARY_TEXT, fontSize: 15, fontWeight: '700' },
  });
