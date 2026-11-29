// src/features/agents/components/AgentCard.tsx
// Pure declarative card inspired by Multi-Agent Directory (img2):
// rounded-square avatar badge, title, 2-line description, status + model pills, and quick chat trigger.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { AgentResponse } from '../schemas/agents.schemas';
import { BlobbieAvatar } from '../../../shared/components/BlobbieAvatar';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface AgentCardProps {
  agent: AgentResponse;
  onPressInfo: (agent: AgentResponse) => void;
  onPressChat: (agent: AgentResponse) => void;
}

export const AgentCard = React.memo(function AgentCard({
  agent,
  onPressInfo,
  onPressChat,
}: AgentCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPressInfo(agent)}
      activeOpacity={0.86}
    >
      <View style={styles.avatarTile}>
        <BlobbieAvatar config={agent.avatar} size={50} />
      </View>

      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={1}>
          {agent.name}
        </Text>
        <Text style={styles.desc} numberOfLines={2}>
          {agent.description || 'Custom AI assistant ready to collaborate.'}
        </Text>

        <View style={styles.pillRow}>
          <View style={styles.readyPill}>
            <View style={styles.readyDot} />
            <Text style={styles.readyText}>Ready</Text>
          </View>
          <View style={styles.modelPill}>
            <Text style={styles.modelText} numberOfLines={1}>
              {agent.model_id}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => onPressChat(agent)}
        activeOpacity={0.82}
      >
        <Ionicons name="chatbubble-ellipses" size={17} color={colors.PRIMARY_TEXT} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
});

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      marginBottom: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      gap: SPACING.MD,
    },
    avatarTile: {
      width: 52,
      height: 52,
      alignItems: 'center',
      justifyContent: 'center',
    },
    meta: { flex: 1 },
    name: {
      color: colors.TEXT_PRIMARY,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 2,
    },
    desc: {
      color: colors.TEXT_SECONDARY,
      fontSize: 13,
      lineHeight: 18,
    },
    pillRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.XS,
      marginTop: SPACING.SM,
    },
    readyPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.SUCCESS_SOFT,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.SM,
      paddingVertical: 2,
    },
    readyDot: {
      width: 6,
      height: 6,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SUCCESS,
    },
    readyText: {
      color: colors.SUCCESS,
      fontSize: 11,
      fontWeight: '700',
    },
    modelPill: {
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.SM,
      paddingVertical: 2,
      maxWidth: 140,
    },
    modelText: {
      color: colors.TEXT_SECONDARY,
      fontSize: 11,
      fontWeight: '600',
    },
    chatButton: {
      width: 40,
      height: 40,
      borderRadius: RADII.FULL,
      backgroundColor: colors.PRIMARY,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
