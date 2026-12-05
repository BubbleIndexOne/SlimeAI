// src/features/connectors/components/ConnectorBottomSheet.tsx
// Compact blurred-backdrop sheet for configuring PostgreSQL & Slack integrations.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetScrollView, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { PostgresConnectorForm } from './PostgresConnectorForm';
import { SlackConnectorForm } from './SlackConnectorForm';
import { usePostgresSheetPresenter, useSlackSheetPresenter } from '../presenters/useConnectorSheetPresenter';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ConnectorBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  connectorType: 'postgres' | 'slack' | null;
  onClose: () => void;
  onDismiss?: () => void;
}

export function ConnectorBottomSheet({
  sheetRef,
  connectorType,
  onClose,
  onDismiss,
}: ConnectorBottomSheetProps): React.JSX.Element {
  const isSlack = connectorType === 'slack';
  const pg = usePostgresSheetPresenter(undefined, onClose);
  const slack = useSlackSheetPresenter(undefined, onClose);
  const active = isSlack ? slack : pg;
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet
      sheetRef={sheetRef}
      snapPoints={SHEET_SNAP_POINTS.CONNECTOR_SETUP}
      keyboardBehavior="extend"
      onDismiss={onDismiss ?? onClose}
    >
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.title}>
              {isSlack ? 'Slack Connector' : 'PostgreSQL Connector'}
            </Text>
            <Text style={styles.subtitle}>
              {active.hasExisting ? `Connected: ${active.preview ?? 'Active'}` : 'Not connected'}
            </Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={18} color={colors.TEXT_SECONDARY} />
          </TouchableOpacity>
        </View>

        {isSlack ? (
          <SlackConnectorForm
            botToken={slack.botToken}
            signingSecret={slack.signingSecret}
            showToken={slack.showToken}
            feedback={slack.feedback}
            signingSecretRef={slack.signingSecretRef}
            onFocusSigningSecret={slack.onFocusSigningSecret}
            onBotTokenChange={slack.onBotTokenChange}
            onSigningSecretChange={slack.onSigningSecretChange}
            onToggleShowToken={slack.onToggleShowToken}
            onSmartPasteToken={slack.onSmartPasteToken}
            onSubmit={slack.onSave}
          />
        ) : (
          <PostgresConnectorForm
            host={pg.host}
            port={pg.port}
            database={pg.database}
            user={pg.user}
            password={pg.password}
            ssl={pg.ssl}
            showPassword={pg.showPassword}
            feedback={pg.feedback}
            portRef={pg.portRef}
            databaseRef={pg.databaseRef}
            userRef={pg.userRef}
            passwordRef={pg.passwordRef}
            onFocusPort={pg.onFocusPort}
            onFocusDatabase={pg.onFocusDatabase}
            onFocusUser={pg.onFocusUser}
            onFocusPassword={pg.onFocusPassword}
            onHostChange={pg.onHostChange}
            onPortChange={pg.onPortChange}
            onDatabaseChange={pg.onDatabaseChange}
            onUserChange={pg.onUserChange}
            onPasswordChange={pg.onPasswordChange}
            onToggleSsl={pg.onToggleSsl}
            onToggleShowPassword={pg.onToggleShowPassword}
            onSmartPasteUrl={pg.onSmartPasteUrl}
            onSubmit={pg.onSave}
          />
        )}

        <TouchableOpacity style={styles.primaryBtn} onPress={active.onSave} disabled={active.isBusy}>
          {active.isBusy ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.primaryText}>Verify &amp; Save</Text>
          )}
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={active.onTest} disabled={active.isBusy}>
            <Text style={styles.secondaryText}>Test Connection</Text>
          </TouchableOpacity>
          {active.hasExisting ? (
            <TouchableOpacity style={styles.deleteBtn} onPress={active.onDelete} disabled={active.isBusy}>
              <Ionicons name="trash-outline" size={18} color={colors.DANGER} />
            </TouchableOpacity>
          ) : null}
        </View>
      </BottomSheetScrollView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.LG, paddingBottom: SPACING.XXL },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: SPACING.SM,
      marginBottom: SPACING.MD,
    },
    title: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE_ELEVATED,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: SPACING.MD,
      marginBottom: SPACING.SM,
    },
    primaryText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
    row: { flexDirection: 'row', gap: SPACING.SM },
    secondaryBtn: {
      flex: 1,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingVertical: 13,
      alignItems: 'center',
    },
    secondaryText: { color: colors.TEXT_PRIMARY, fontWeight: '600', fontSize: 14 },
    deleteBtn: {
      width: 48,
      backgroundColor: colors.DANGER_SOFT,
      borderRadius: RADII.MD,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
