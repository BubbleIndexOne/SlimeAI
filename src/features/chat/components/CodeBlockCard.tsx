// src/features/chat/components/CodeBlockCard.tsx
// Declarative fenced code block card with language badge and 1-tap clipboard copy.

import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { triggerLightHaptic } from '../../../shared/utils/haptics.utils';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface CodeBlockCardProps {
  language: string;
  code: string;
}

export function CodeBlockCard({ language, code }: CodeBlockCardProps): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const onCopy = useCallback(async () => {
    triggerLightHaptic();
    await Clipboard.setStringAsync(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }, [code]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.langText}>{language || 'code'}</Text>
        <TouchableOpacity style={styles.copyBtn} onPress={onCopy} activeOpacity={0.75}>
          <Ionicons
            name={copied ? 'checkmark' : 'copy-outline'}
            size={13}
            color={copied ? colors.SUCCESS : colors.TEXT_SECONDARY}
          />
          <Text style={[styles.copyText, copied && styles.copyTextDone]}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.codeText} selectable>
          {code}
        </Text>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.BACKGROUND,
      borderRadius: RADII.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      overflow: 'hidden',
      marginVertical: SPACING.XS,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.SURFACE_ELEVATED,
      paddingHorizontal: SPACING.SM,
      paddingVertical: 6,
      borderBottomWidth: 1,
      borderBottomColor: colors.BORDER_SUBTLE,
    },
    langText: {
      color: colors.TEXT_MUTED,
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    copyText: { color: colors.TEXT_SECONDARY, fontSize: 11, fontWeight: '600' },
    copyTextDone: { color: colors.SUCCESS },
    scrollContent: { padding: SPACING.SM },
    codeText: {
      color: colors.TEXT_PRIMARY,
      fontFamily: 'monospace',
      fontSize: 13,
      lineHeight: 19,
    },
  });
