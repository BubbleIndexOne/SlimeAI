// app/modal/marketplace/[id].tsx
// Full opaque Marketplace Agent Detail, Install, and Reviews modal page.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppModalLayout } from '../../../src/shared/components/AppModalLayout';
import { BlobbieAvatar } from '../../../src/shared/components/BlobbieAvatar';
import { ToolPill } from '../../../src/shared/components/ToolPill';
import { ReviewSection } from '../../../src/features/marketplace/components/ReviewSection';
import { ConnectorSetupSheet } from '../../../src/features/marketplace/components/ConnectorSetupSheet';
import { ConnectorBottomSheet } from '../../../src/features/connectors/components/ConnectorBottomSheet';
import { ReportAgentSheet } from '../../../src/features/marketplace/components/ReportAgentSheet';
import { useMarketplaceDetailModalPresenter } from '../../../src/features/marketplace/presenters/useMarketplaceDetailModalPresenter';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { normalizeBlobbieConfig } from '../../../src/shared/utils/blobbie.utils';
import { DEFAULT_BLOBBIE_CONFIG } from '../../../src/shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function MarketplaceDetailModalScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useMarketplaceDetailModalPresenter(id ?? null);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title={p.detail?.name ?? 'Agent Details'}
      subtitle={p.detail ? `by ${p.detail.author.display_name} · ${p.detail.install_count} installs` : undefined}
      headerRight={
        p.detail ? (
          <TouchableOpacity onPress={p.onOpenReport} style={styles.reportBtn}>
            <Ionicons name="flag-outline" size={18} color={colors.TEXT_MUTED} />
          </TouchableOpacity>
        ) : undefined
      }
      footer={
        p.detail ? (
          <TouchableOpacity style={styles.installBtn} onPress={p.onInstall} disabled={p.isInstalling}>
            {p.isInstalling ? (
              <ActivityIndicator color={colors.PRIMARY_TEXT} />
            ) : (
              <Text style={styles.installText}>Install &amp; Chat</Text>
            )}
          </TouchableOpacity>
        ) : undefined
      }
    >
      {p.isLoading || !p.detail ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      ) : (
        <>
          <View style={styles.heroCard}>
            <BlobbieAvatar
              config={normalizeBlobbieConfig(p.detail.avatar_json, DEFAULT_BLOBBIE_CONFIG)}
              size={68}
              mode="hero"
            />
            <View style={styles.meta}>
              <Text style={styles.name}>{p.detail.name}</Text>
              {p.detail.recommended_model_id ? (
                <Text style={styles.model}>
                  {p.detail.recommended_provider} · {p.detail.recommended_model_id}
                </Text>
              ) : null}
              <Text style={styles.desc}>{p.detail.description || p.detail.role}</Text>
            </View>
          </View>

          {p.detail.tool_dependencies && p.detail.tool_dependencies.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Capabilities</Text>
              <View style={styles.pillRow}>
                {p.detail.tool_dependencies.map((t) => (
                  <ToolPill key={t.tool_id} name={t.tool_name} type={t.type} />
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.card}>
            <ReviewSection
              ratingSummary={p.ratingSummary}
              reviews={p.reviews}
              showForm={p.showReviewForm}
              rating={p.reviewRating}
              title={p.reviewTitle}
              comment={p.reviewComment}
              error={p.reviewError}
              isSubmitting={p.isSubmittingReview}
              commentRef={p.commentRef}
              onFocusComment={p.onFocusComment}
              onToggleForm={p.onToggleReviewForm}
              onSelectRating={p.onSelectRating}
              onTitleChange={p.onReviewTitleChange}
              onCommentChange={p.onReviewCommentChange}
              onSubmit={p.onSubmitReview}
            />
          </View>
        </>
      )}

      <ConnectorSetupSheet
        sheetRef={p.connectorSetupSheetRef}
        installResult={p.postInstallResult}
        onConfigureConnectors={p.onGoToConnectorSettings}
        onChatNow={p.onChatAfterConnectorPrompt}
      />
      <ConnectorBottomSheet
        sheetRef={p.connectorConfigSheetRef}
        connectorType={p.activeConnectorType}
        onClose={p.onCloseConnectorConfigSheet}
        onDismiss={p.onDismissConnectorConfigSheet}
      />

      <ReportAgentSheet
        sheetRef={p.reportSheetRef}
        agentId={p.detail?.id ?? null}
        onClose={p.onCloseReport}
      />
    </AppModalLayout>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    centered: { paddingVertical: SPACING.XXL, alignItems: 'center' },
    reportBtn: { padding: SPACING.XS },
    heroCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.MD,
    },
    meta: { flex: 1 },
    name: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    model: { color: colors.PRIMARY, fontSize: 12, fontWeight: '600', marginTop: 2 },
    desc: { color: colors.TEXT_SECONDARY, fontSize: 13, lineHeight: 19, marginTop: 6 },
    card: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.MD,
    },
    sectionLabel: { color: colors.TEXT_MUTED, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: SPACING.SM },
    pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM },
    installBtn: { backgroundColor: colors.PRIMARY, borderRadius: RADII.MD, paddingVertical: 15, alignItems: 'center' },
    installText: { color: colors.PRIMARY_TEXT, fontSize: 15, fontWeight: '700' },
  });
