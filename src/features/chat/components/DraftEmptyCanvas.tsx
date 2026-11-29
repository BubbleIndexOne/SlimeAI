// src/features/chat/components/DraftEmptyCanvas.tsx
// Pure declarative empty draft chat state inspired by Runable AI (centered orb/avatar + horizontal prompt pills).

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { AgentResponse } from '../../agents/schemas/agents.schemas';
import { BlobbieAvatar } from '../../../shared/components/BlobbieAvatar';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { CHAT_UX } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface DraftEmptyCanvasProps {
  agent?: AgentResponse;
  onSelectStarter: (prompt: string) => void;
}

export function DraftEmptyCanvas({ agent, onSelectStarter }: DraftEmptyCanvasProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.centerHero}>
        <View style={styles.heroAvatarWrap}>
          {agent ? (
            <BlobbieAvatar config={agent.avatar} size={100} mode="hero" />
          ) : (
            <View style={styles.orbInner}>
              <Ionicons name="sparkles" size={38} color={colors.PRIMARY} />
            </View>
          )}
        </View>

        <Text style={styles.greeting}>
          {agent ? agent.name : CHAT_UX.DRAFT_GREETING}
        </Text>
        <Text style={styles.subtitle}>
          {agent?.description || CHAT_UX.DRAFT_SUBTITLE}
        </Text>
      </View>

      <View style={styles.startersWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.startersRow}
        >
          {CHAT_UX.DRAFT_STARTERS.map((prompt) => (
            <TouchableOpacity
              key={prompt}
              style={styles.starterPill}
              onPress={() => onSelectStarter(prompt)}
              activeOpacity={0.8}
            >
              <Ionicons name="sparkles-outline" size={14} color={colors.PRIMARY} />
              <Text style={styles.starterText}>{prompt}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: { flex: 1, justifyContent: 'space-between', paddingTop: SPACING.XXL },
    centerHero: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: SPACING.XL,
    },
    heroAvatarWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.LG,
    },
    orbInner: {
      width: 86,
      height: 86,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    greeting: {
      color: colors.TEXT_PRIMARY,
      fontSize: 22,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: SPACING.XS,
    },
    subtitle: {
      color: colors.TEXT_SECONDARY,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      maxWidth: 280,
    },
    startersWrap: { paddingBottom: SPACING.MD },
    startersRow: {
      paddingHorizontal: SPACING.LG,
      gap: SPACING.SM,
    },
    starterPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    starterText: {
      color: colors.TEXT_PRIMARY,
      fontSize: 13,
      fontWeight: '500',
    },
  });
