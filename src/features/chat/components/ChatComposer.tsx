// src/features/chat/components/ChatComposer.tsx
// Floating frosted glass chat input bar with persistent Send <-> Stop morph button.

import React, { type ComponentRef, type RefObject } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { MODAL_UX } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ChatComposerProps {
  value: string;
  isStreaming: boolean;
  canSend: boolean;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onStop: () => void;
}

export function ChatComposer({
  value,
  isStreaming,
  canSend,
  blurTarget,
  onChangeText,
  onSend,
  onStop,
}: ChatComposerProps): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.wrapper}>
      <BlurView
        intensity={isDark ? MODAL_UX.GLASS_BLUR_DARK : MODAL_UX.GLASS_BLUR_LIGHT}
        tint={isDark ? 'dark' : 'light'}
        blurMethod={blurTarget ? 'dimezisBlurView' : 'none'}
        blurTarget={blurTarget}
        style={styles.glassFrame}
      >
        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="Message agent..."
            placeholderTextColor={colors.TEXT_MUTED}
            multiline
            value={value}
            onChangeText={onChangeText}
            editable={!isStreaming}
          />

          {isStreaming ? (
            <TouchableOpacity style={styles.stopButton} onPress={onStop} activeOpacity={0.8}>
              <Ionicons name="stop" size={16} color={colors.PRIMARY_TEXT} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.sendButton, !canSend && styles.sendDisabled]}
              onPress={onSend}
              disabled={!canSend}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-up" size={18} color={colors.PRIMARY_TEXT} />
            </TouchableOpacity>
          )}
        </View>
      </BlurView>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    wrapper: {
      paddingHorizontal: SPACING.MD,
      paddingTop: SPACING.XS,
      paddingBottom: SPACING.SM,
      backgroundColor: 'transparent',
    },
    glassFrame: {
      borderRadius: RADII.XL,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.GLASS_BORDER,
    },
    inputBox: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      backgroundColor: colors.GLASS_SURFACE,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
      gap: SPACING.SM,
    },
    input: {
      flex: 1,
      color: colors.TEXT_PRIMARY,
      fontSize: 15,
      maxHeight: 120,
      paddingVertical: SPACING.XS,
    },
    sendButton: {
      width: 36,
      height: 36,
      borderRadius: RADII.FULL,
      backgroundColor: colors.PRIMARY,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendDisabled: { opacity: 0.4 },
    stopButton: {
      width: 36,
      height: 36,
      borderRadius: RADII.FULL,
      backgroundColor: colors.DANGER,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
