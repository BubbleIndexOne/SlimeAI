// src/features/chat/components/MessageBubble.tsx
// Memoized pure declarative message bubble for FlashList chat feeds.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ChatDisplayMessage } from '../schemas/chats.schemas';
import { ToolCallGroupPill } from './ToolCallGroupPill';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { CHAT_UX } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface MessageBubbleProps {
  message: ChatDisplayMessage;
  isStreamingTurn?: boolean;
  onPressError?: (message: ChatDisplayMessage) => void;
}

export const MessageBubble = React.memo(function MessageBubble({
  message,
  isStreamingTurn = false,
  onPressError,
}: MessageBubbleProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isUser = message.role === 'user';
  const showThinking = isStreamingTurn && !message.content;
  const hasError = Boolean(message.error_heading || message.error);

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View style={[styles.stack, isUser ? styles.stackUser : styles.stackAssistant]}>
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
          {showThinking ? (
            <View style={styles.thinkingCard}>
              <ActivityIndicator size="small" color={colors.PRIMARY} />
              <View style={styles.thinkingMeta}>
                <Text style={styles.thinkingTitle}>Working on it</Text>
                <Text style={styles.thinkingText}>
                  {message.status_label ?? CHAT_UX.THINKING_MESSAGES[0]}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={[styles.text, isUser ? styles.textUser : styles.textAssistant]} selectable>
              {message.content}
            </Text>
          )}

          {message.tool_calls.length > 0 ? (
            <ToolCallGroupPill toolCalls={message.tool_calls} />
          ) : null}
        </View>

        {hasError ? (
          <TouchableOpacity
            style={styles.errorRow}
            onPress={() => onPressError?.(message)}
            activeOpacity={0.75}
          >
            <Ionicons name="alert-circle" size={16} color={colors.DANGER} />
            <Text style={styles.errorHeading}>
              {message.error_heading ?? CHAT_UX.SEND_ERROR_HEADING}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
});

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    row: { paddingHorizontal: SPACING.LG, marginVertical: SPACING.XS, flexDirection: 'row' },
    rowUser: { justifyContent: 'flex-end' },
    rowAssistant: { justifyContent: 'flex-start' },
    stack: { maxWidth: '84%' },
    stackUser: { alignItems: 'flex-end' },
    stackAssistant: { alignItems: 'flex-start' },
    bubble: {
      borderRadius: RADII.LG,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.MD,
    },
    bubbleUser: {
      backgroundColor: colors.USER_BUBBLE,
      borderBottomRightRadius: SPACING.XS,
    },
    bubbleAssistant: {
      backgroundColor: colors.ASSISTANT_BUBBLE,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      borderBottomLeftRadius: SPACING.XS,
    },
    text: { fontSize: 15, lineHeight: 21 },
    textUser: { color: colors.PRIMARY_TEXT },
    textAssistant: { color: colors.TEXT_PRIMARY },
    thinkingCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.MD },
    thinkingMeta: { gap: 2 },
    thinkingTitle: { color: colors.TEXT_PRIMARY, fontSize: 13, fontWeight: '700' },
    thinkingText: { color: colors.TEXT_SECONDARY, fontSize: 12 },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.XS,
      marginTop: SPACING.XS,
      paddingHorizontal: SPACING.XS,
    },
    errorHeading: {
      color: colors.DANGER,
      fontSize: 12,
      fontWeight: '600',
    },
  });
