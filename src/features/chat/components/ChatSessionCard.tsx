// src/features/chat/components/ChatSessionCard.tsx
// Pure declarative card for a chat session in the Chats list.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { EnrichedChatSession } from '../presenters/useChatsScreenPresenter';
import { BlobbieAvatar } from '../../../shared/components/BlobbieAvatar';
import { formatRelativeTime } from '../../../shared/utils/date.utils';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { DEFAULT_BLOBBIE_CONFIG } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ChatSessionCardProps {
  session: EnrichedChatSession;
  onPress: (session: EnrichedChatSession) => void;
  onLongPress: (session: EnrichedChatSession) => void;
}

export const ChatSessionCard = React.memo(function ChatSessionCard({
  session,
  onPress,
  onLongPress,
}: ChatSessionCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const avatarConfig = session.agent?.avatar ?? DEFAULT_BLOBBIE_CONFIG;
  const agentName = session.agent?.name ?? 'Agent';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(session)}
      onLongPress={() => onLongPress(session)}
      activeOpacity={0.82}
    >
      <View style={styles.avatarTile}>
        <BlobbieAvatar config={avatarConfig} size={46} />
      </View>
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>
            {session.title || agentName}
          </Text>
          <Text style={styles.time}>{formatRelativeTime(session.updated_at)}</Text>
        </View>
        <Text style={styles.agentLabel} numberOfLines={1}>
          {agentName}
        </Text>
        <Text style={styles.preview} numberOfLines={1}>
          {session.last_message_preview || 'No messages yet — tap to start'}
        </Text>
      </View>
      <TouchableOpacity onPress={() => onLongPress(session)} hitSlop={8}>
        <Ionicons name="ellipsis-vertical" size={16} color={colors.TEXT_MUTED} />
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
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: { flex: 1 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.SM },
    title: { flex: 1, color: colors.TEXT_PRIMARY, fontSize: 15, fontWeight: '700' },
    time: { color: colors.TEXT_MUTED, fontSize: 11 },
    agentLabel: { color: colors.PRIMARY, fontSize: 12, fontWeight: '600', marginTop: 2 },
    preview: { color: colors.TEXT_SECONDARY, fontSize: 13, marginTop: 3 },
  });
