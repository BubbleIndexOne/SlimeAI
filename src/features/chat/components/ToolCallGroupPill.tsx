// src/features/chat/components/ToolCallGroupPill.tsx
// Collapsible compact tool-call bar inspired by Panegrip (img1).

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ChatToolCall } from '../schemas/chats.schemas';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ToolCallGroupPillProps {
  toolCalls: ChatToolCall[];
}

export function ToolCallGroupPill({ toolCalls }: ToolCallGroupPillProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.headerRow}
        onPress={() => setExpanded((prev) => !prev)}
        activeOpacity={0.78}
      >
        <Ionicons name="terminal-outline" size={14} color={colors.PRIMARY} />
        <Text style={styles.summaryText}>
          {toolCalls.length === 1 ? toolCalls[0].tool_name : `Ran ${toolCalls.length} tools`}
        </Text>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{toolCalls[0].status}</Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={15}
          color={colors.TEXT_MUTED}
        />
      </TouchableOpacity>

      {expanded ? (
        <View style={styles.detailList}>
          {toolCalls.map((tc) => (
            <View key={tc.id} style={styles.detailRow}>
              <Text style={styles.detailName}>{tc.tool_name}</Text>
              <Text style={styles.detailStatus}>{tc.status}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginTop: SPACING.SM,
      overflow: 'hidden',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
    },
    summaryText: {
      color: colors.TEXT_PRIMARY,
      fontSize: 12,
      fontWeight: '600',
      flex: 1,
    },
    chip: {
      backgroundColor: colors.PRIMARY_SOFT,
      borderRadius: RADII.SM,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    chipText: {
      color: colors.PRIMARY,
      fontSize: 10,
      fontWeight: '700',
    },
    detailList: {
      borderTopWidth: 1,
      borderTopColor: colors.BORDER_SUBTLE,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.XS,
      gap: 4,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 3,
    },
    detailName: { color: colors.TEXT_SECONDARY, fontSize: 12 },
    detailStatus: { color: colors.TEXT_MUTED, fontSize: 11, fontWeight: '600' },
  });
