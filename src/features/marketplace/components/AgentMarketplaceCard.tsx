// src/features/marketplace/components/AgentMarketplaceCard.tsx
// Pure declarative card for a Marketplace Agent in Explore.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MarketplaceAgentSummary } from '../schemas/marketplace.schemas';
import { BlobbieAvatar } from '../../../shared/components/BlobbieAvatar';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { normalizeBlobbieConfig } from '../../../shared/utils/blobbie.utils';
import { DEFAULT_BLOBBIE_CONFIG } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface AgentMarketplaceCardProps {
  agent: MarketplaceAgentSummary;
  isInstalling: boolean;
  onPress: (agent: MarketplaceAgentSummary) => void;
  onInstall: (agentId: string) => void;
}

export const AgentMarketplaceCard = React.memo(function AgentMarketplaceCard({
  agent,
  isInstalling,
  onPress,
  onInstall,
}: AgentMarketplaceCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const avatarConfig = normalizeBlobbieConfig(agent.avatar_json, DEFAULT_BLOBBIE_CONFIG);

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(agent)} activeOpacity={0.86}>
      <View style={styles.avatarTile}>
        <BlobbieAvatar config={avatarConfig} size={48} />
      </View>
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{agent.name}</Text>
          {agent.is_verified ? (
            <Ionicons name="checkmark-circle" size={15} color={colors.PRIMARY} />
          ) : null}
        </View>
        <Text style={styles.role} numberOfLines={2}>
          {agent.role || agent.description || 'Community AI Agent'}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.authorPill}>
            <Text style={styles.author} numberOfLines={1}>
              @{agent.author.handle || agent.author.display_name}
            </Text>
          </View>
          <View style={styles.statsPill}>
            <Text style={styles.stats}>{agent.install_count} installs</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.installBtn}
        onPress={() => onInstall(agent.id)}
        disabled={isInstalling}
        activeOpacity={0.8}
      >
        {isInstalling ? (
          <ActivityIndicator size="small" color={colors.PRIMARY_TEXT} />
        ) : (
          <Text style={styles.installText}>Install</Text>
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
});

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      marginBottom: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    avatarTile: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.XS },
    name: { color: colors.TEXT_PRIMARY, fontSize: 15, fontWeight: '700', flexShrink: 1 },
    role: { color: colors.TEXT_SECONDARY, fontSize: 13, lineHeight: 18, marginTop: 2 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.XS, marginTop: SPACING.SM },
    authorPill: {
      backgroundColor: colors.PRIMARY_SOFT,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.SM,
      paddingVertical: 2,
      maxWidth: 120,
    },
    statsPill: {
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.SM,
      paddingVertical: 2,
    },
    author: { color: colors.PRIMARY, fontSize: 11, fontWeight: '600' },
    stats: { color: colors.TEXT_SECONDARY, fontSize: 11, fontWeight: '600' },
    installBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
      minWidth: 72,
      alignItems: 'center',
    },
    installText: { color: colors.PRIMARY_TEXT, fontSize: 12, fontWeight: '700' },
  });
