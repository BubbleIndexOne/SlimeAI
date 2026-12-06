// src/features/chat/components/ToolCallGroupPill.tsx
// Collapsible tool-call inspector pill showing status, duration, input, output, and errors.

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import type { ChatToolCall } from '../schemas/chats.schemas';
import { formatToolJson } from '../utils/toolCallParser.utils';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { triggerLightHaptic } from '../../../shared/utils/haptics.utils';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ToolCallGroupPillProps {
  toolCalls: ChatToolCall[];
}

export function ToolCallGroupPill({ toolCalls }: ToolCallGroupPillProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const leadStatus = toolCalls[0]?.status ?? 'completed';

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.headerRow}
        onPress={() => {
          triggerLightHaptic();
          setExpanded((prev) => !prev);
        }}
        activeOpacity={0.78}
      >
        <Ionicons name="terminal-outline" size={14} color={colors.PRIMARY} />
        <Text style={styles.summaryText}>
          {toolCalls.length === 1 ? toolCalls[0].tool_name : `Ran ${toolCalls.length} tools`}
        </Text>
        <View
          style={[
            styles.chip,
            leadStatus === 'failed' && styles.chipError,
            leadStatus === 'unavailable' && styles.chipWarn,
          ]}
        >
          <Text
            style={[
              styles.chipText,
              leadStatus === 'failed' && styles.chipTextError,
              leadStatus === 'unavailable' && styles.chipTextWarn,
            ]}
          >
            {leadStatus}
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={15}
          color={colors.TEXT_MUTED}
        />
      </TouchableOpacity>

      {expanded ? (
        <View style={styles.detailList}>
          {toolCalls.map((tc) => {
            const inputText = formatToolJson(tc.input);
            const outputText = tc.output !== undefined ? formatToolJson(tc.output) : '';
            return (
              <View key={tc.id} style={styles.detailCard}>
                <View style={styles.detailHeader}>
                  <Text style={styles.detailName}>{tc.tool_name}</Text>
                  <View style={styles.badgeRow}>
                    {typeof tc.duration_ms === 'number' ? (
                      <Text style={styles.durationText}>{tc.duration_ms} ms</Text>
                    ) : null}
                    <Text
                      style={[
                        styles.detailStatus,
                        tc.status === 'failed' && styles.chipTextError,
                        tc.status === 'unavailable' && styles.chipTextWarn,
                      ]}
                    >
                      {tc.status}
                    </Text>
                  </View>
                </View>

                {inputText ? (
                  <View style={styles.ioBox}>
                    <View style={styles.ioHeader}>
                      <Text style={styles.ioLabel}>INPUT</Text>
                      <TouchableOpacity
                        onPress={() => {
                          triggerLightHaptic();
                          void Clipboard.setStringAsync(inputText);
                        }}
                        hitSlop={6}
                      >
                        <Ionicons name="copy-outline" size={12} color={colors.TEXT_MUTED} />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.ioCode} selectable>{inputText}</Text>
                  </View>
                ) : null}

                {outputText ? (
                  <View style={styles.ioBox}>
                    <Text style={styles.ioLabel}>OUTPUT</Text>
                    <Text style={styles.ioCode} selectable>{outputText}</Text>
                  </View>
                ) : null}

                {tc.error ? (
                  <Text style={styles.errorText} selectable>{tc.error}</Text>
                ) : null}
              </View>
            );
          })}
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
    summaryText: { color: colors.TEXT_PRIMARY, fontSize: 12, fontWeight: '600', flex: 1 },
    chip: {
      backgroundColor: colors.PRIMARY_SOFT,
      borderRadius: RADII.SM,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    chipWarn: { backgroundColor: colors.SURFACE },
    chipError: { backgroundColor: colors.DANGER_SOFT },
    chipText: { color: colors.PRIMARY, fontSize: 10, fontWeight: '700' },
    chipTextWarn: { color: colors.WARNING },
    chipTextError: { color: colors.DANGER },
    detailList: {
      borderTopWidth: 1,
      borderTopColor: colors.BORDER_SUBTLE,
      padding: SPACING.SM,
      gap: SPACING.SM,
    },
    detailCard: {
      backgroundColor: colors.BACKGROUND,
      borderRadius: RADII.SM,
      padding: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      gap: SPACING.XS,
    },
    detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    badgeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.SM },
    detailName: { color: colors.TEXT_PRIMARY, fontSize: 12, fontWeight: '700' },
    durationText: { color: colors.TEXT_MUTED, fontSize: 10, fontFamily: 'monospace' },
    detailStatus: { color: colors.TEXT_MUTED, fontSize: 11, fontWeight: '700' },
    ioBox: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.SM,
      padding: SPACING.XS,
      gap: 2,
    },
    ioHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ioLabel: { color: colors.TEXT_MUTED, fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
    ioCode: { color: colors.TEXT_SECONDARY, fontSize: 11, fontFamily: 'monospace' },
    errorText: { color: colors.DANGER, fontSize: 11, marginTop: 2 },
  });
