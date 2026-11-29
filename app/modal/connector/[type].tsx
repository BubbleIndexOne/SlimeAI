// app/modal/connector/[type].tsx
// Full opaque External Connector configuration page (PostgreSQL & Slack).

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppModalLayout } from '../../../src/shared/components/AppModalLayout';
import { PostgresConnectorForm } from '../../../src/features/connectors/components/PostgresConnectorForm';
import { SlackConnectorForm } from '../../../src/features/connectors/components/SlackConnectorForm';
import {
  usePostgresSheetPresenter,
  useSlackSheetPresenter,
} from '../../../src/features/connectors/presenters/useConnectorSheetPresenter';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function ConnectorModalScreen(): React.JSX.Element {
  const { type } = useLocalSearchParams<{ type: 'postgres' | 'slack' }>();
  const isSlack = type === 'slack';
  const pg = usePostgresSheetPresenter();
  const slack = useSlackSheetPresenter();
  const active = isSlack ? slack : pg;
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title={isSlack ? 'Slack Connector' : 'PostgreSQL Connector'}
      subtitle={active.hasExisting ? `Connected: ${active.preview ?? 'Active'}` : 'Not connected'}
      footer={
        <>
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
        </>
      }
    >
      {isSlack ? (
        <SlackConnectorForm
          botToken={slack.botToken}
          signingSecret={slack.signingSecret}
          showToken={slack.showToken}
          feedback={slack.feedback}
          onBotTokenChange={slack.onBotTokenChange}
          onSigningSecretChange={slack.onSigningSecretChange}
          onToggleShowToken={slack.onToggleShowToken}
          onSmartPasteToken={slack.onSmartPasteToken}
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
          onHostChange={pg.onHostChange}
          onPortChange={pg.onPortChange}
          onDatabaseChange={pg.onDatabaseChange}
          onUserChange={pg.onUserChange}
          onPasswordChange={pg.onPasswordChange}
          onToggleSsl={pg.onToggleSsl}
          onToggleShowPassword={pg.onToggleShowPassword}
          onSmartPasteUrl={pg.onSmartPasteUrl}
        />
      )}
    </AppModalLayout>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    primaryBtn: { backgroundColor: colors.PRIMARY, borderRadius: RADII.MD, paddingVertical: 15, alignItems: 'center' },
    primaryText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
    row: { flexDirection: 'row', gap: SPACING.SM },
    secondaryBtn: { flex: 1, backgroundColor: colors.SURFACE_ELEVATED, borderRadius: RADII.MD, paddingVertical: 13, alignItems: 'center' },
    secondaryText: { color: colors.TEXT_PRIMARY, fontWeight: '600', fontSize: 14 },
    deleteBtn: { width: 48, backgroundColor: colors.DANGER_SOFT, borderRadius: RADII.MD, alignItems: 'center', justifyContent: 'center' },
  });
