// app/(tabs)/settings/index.tsx
// Pure declarative Settings Hub inspired by Runable AI Profile (img4) + Argonz grouped cards + blurred sheets.

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsPresenter } from '../../../src/features/settings/presenters/useSettingsPresenter';
import { ApiKeyBottomSheet } from '../../../src/features/credentials/components/ApiKeyBottomSheet';
import { CustomProviderSheet } from '../../../src/features/credentials/components/CustomProviderSheet';
import { ConnectorBottomSheet } from '../../../src/features/connectors/components/ConnectorBottomSheet';
import { ProfileBottomSheet } from '../../../src/features/settings/components/ProfileBottomSheet';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { USER_THEMES } from '../../../src/shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function SettingsScreen(): React.JSX.Element {
  const p = useSettingsPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile &amp; Settings</Text>

        <TouchableOpacity style={styles.profileHero} onPress={p.onOpenProfileSheet} activeOpacity={0.85}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={32} color={colors.PRIMARY} />
            </View>
            <View style={styles.editBadge}>
              <Ionicons name="pencil" size={12} color={colors.PRIMARY_TEXT} />
            </View>
          </View>
          <Text style={styles.profileName}>{p.displayName}</Text>
          <Text style={styles.profileEmail}>{p.user?.email ?? ''}</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.themeGroup}>
          {USER_THEMES.map((theme) => {
            const isActive = p.currentTheme === theme;
            return (
              <TouchableOpacity
                key={theme}
                style={[styles.themeChip, isActive && styles.themeChipActive]}
                onPress={() => p.onSelectTheme(theme)}
                activeOpacity={0.82}
              >
                <Text style={[styles.themeText, isActive && styles.themeTextActive]}>
                  {theme}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>AI Provider API Keys</Text>
        <View style={styles.groupCard}>
          {p.providers.map((cfg) => {
            const summary = p.getProviderKeySummary(cfg.id);
            return (
              <TouchableOpacity
                key={cfg.id}
                style={styles.row}
                onPress={() => p.onOpenApiKeySheet(cfg.id)}
                onLongPress={
                  cfg.isCustom
                    ? () => p.onRemoveCustomProvider(cfg.id, cfg.label)
                    : undefined
                }
                activeOpacity={0.8}
              >
                <View style={styles.rowIconTile}>
                  <Ionicons name="key-outline" size={17} color={colors.PRIMARY} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    {cfg.label}
                    {cfg.isCustom ? ' · Custom' : ''}
                  </Text>
                  <Text style={styles.rowSub}>{summary.subtitle}</Text>
                </View>
                <Ionicons
                  name={
                    summary.isAlert
                      ? 'alert-circle'
                      : summary.isConfigured
                        ? 'checkmark-circle'
                        : 'chevron-forward'
                  }
                  size={18}
                  color={
                    summary.isAlert
                      ? colors.DANGER
                      : summary.isConfigured
                        ? colors.SUCCESS
                        : colors.TEXT_MUTED
                  }
                />
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[styles.row, styles.rowLast]}
            onPress={p.onOpenCustomProviderSheet}
            activeOpacity={0.8}
          >
            <View style={styles.rowIconTile}>
              <Ionicons name="add-circle-outline" size={18} color={colors.PRIMARY} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>Add Custom Provider</Text>
              <Text style={styles.rowSub}>Ollama, OpenRouter, vLLM, or compatible endpoint</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.TEXT_MUTED} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>External Connectors</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity style={styles.row} onPress={p.onOpenPostgresSheet} activeOpacity={0.8}>
            <View style={styles.rowIconTile}>
              <Ionicons name="server-outline" size={17} color={colors.INFO} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>PostgreSQL</Text>
              <Text style={styles.rowSub}>
                {p.connectorsMap.get('postgres')?.preview ?? 'Not connected'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.TEXT_MUTED} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.row, styles.rowLast]} onPress={p.onOpenSlackSheet} activeOpacity={0.8}>
            <View style={styles.rowIconTile}>
              <Ionicons name="logo-slack" size={17} color={colors.INFO} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>Slack</Text>
              <Text style={styles.rowSub}>
                {p.connectorsMap.get('slack')?.preview ?? 'Not connected'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.TEXT_MUTED} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={p.onLogout} activeOpacity={0.82}>
          <Ionicons name="log-out-outline" size={18} color={colors.DANGER} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <ApiKeyBottomSheet
        sheetRef={p.apiKeySheetRef}
        provider={p.activeApiKeyProvider}
        onClose={p.onCloseApiKeySheet}
        onDismiss={p.onDismissApiKeySheet}
      />
      <CustomProviderSheet
        sheetRef={p.customProviderSheetRef}
        onClose={p.onCloseCustomProviderSheet}
      />
      <ConnectorBottomSheet
        sheetRef={p.connectorSheetRef}
        connectorType={p.activeConnectorType}
        onClose={p.onCloseConnectorSheet}
        onDismiss={p.onDismissConnectorSheet}
      />
      <ProfileBottomSheet
        sheetRef={p.profileSheetRef}
        onClose={p.onCloseProfileSheet}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.BACKGROUND },
    scrollContent: { paddingHorizontal: SPACING.LG, paddingBottom: SPACING.XXL },
    title: { fontSize: 22, fontWeight: '700', color: colors.TEXT_PRIMARY, marginTop: SPACING.MD, textAlign: 'center' },
    flex: { flex: 1 },
    profileHero: {
      alignItems: 'center',
      paddingVertical: SPACING.LG,
    },
    avatarOuter: { position: 'relative', marginBottom: SPACING.SM },
    avatarCircle: {
      width: 76,
      height: 76,
      borderRadius: RADII.FULL,
      backgroundColor: colors.PRIMARY_SOFT,
      borderWidth: 2,
      borderColor: colors.GLASS_BORDER,
      alignItems: 'center',
      justifyContent: 'center',
    },
    editBadge: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      width: 26,
      height: 26,
      borderRadius: RADII.FULL,
      backgroundColor: colors.PRIMARY,
      borderWidth: 2,
      borderColor: colors.BACKGROUND,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileName: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    profileEmail: { color: colors.TEXT_SECONDARY, fontSize: 13, marginTop: 2 },
    sectionTitle: {
      color: colors.TEXT_MUTED,
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: SPACING.SM,
      marginTop: SPACING.SM,
    },
    themeGroup: {
      flexDirection: 'row',
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.MD,
      gap: 4,
    },
    themeChip: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: RADII.MD,
      alignItems: 'center',
    },
    themeChipActive: { backgroundColor: colors.PRIMARY },
    themeText: { color: colors.TEXT_SECONDARY, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
    themeTextActive: { color: colors.PRIMARY_TEXT, fontWeight: '700' },
    groupCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.MD,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.BORDER_SUBTLE,
    },
    rowLast: { borderBottomWidth: 0 },
    rowIconTile: {
      width: 34,
      height: 34,
      borderRadius: RADII.SM,
      backgroundColor: colors.SURFACE_ELEVATED,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowTitle: { color: colors.TEXT_PRIMARY, fontSize: 15, fontWeight: '600' },
    rowSub: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 1 },
    logoutBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.DANGER_SOFT,
      borderRadius: RADII.LG,
      paddingVertical: 14,
      marginTop: SPACING.SM,
    },
    logoutText: { color: colors.DANGER, fontSize: 15, fontWeight: '700' },
  });
