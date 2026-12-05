// app/_layout.tsx
// Root layout: providers + native Stack shell with unified modal routes.

import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { BlurTargetView } from 'expo-blur';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryProvider } from '../src/providers/QueryProvider';
import { AuthProvider } from '../src/providers/AuthProvider';
import { BlurTargetProvider, useBlurTarget } from '../src/providers/BlurTargetProvider';
import { ThemeProvider, useTheme, useThemedStyles } from '../src/providers/ThemeProvider';
import { useSessionAutoLock } from '../src/features/credentials/hooks/useSessionAutoLock';
import type { ThemePalette } from '../src/shared/constants/theme.constants';

function ThemedRootShell(): React.JSX.Element {
  useSessionAutoLock();
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const blurTargetRef = useBlurTarget();

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <BottomSheetModalProvider>
        <BlurTargetView ref={blurTargetRef} style={styles.root}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.BACKGROUND },
            }}
          >
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="chat/[chatId]"
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="modal/new-chat"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="modal/api-key/[provider]"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="modal/connector/[type]"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="modal/agent-form"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="modal/marketplace/[id]"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="modal/publish-agent"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="modal/profile"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          </Stack>
        </BlurTargetView>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <KeyboardProvider>
        <QueryProvider>
          <AuthProvider>
            <ThemeProvider>
              <BlurTargetProvider>
                <ThemedRootShell />
              </BlurTargetProvider>
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.BACKGROUND },
  });
