// app/(tabs)/chats/index.tsx
// Pure declarative Chat session list screen.

import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useChatsScreenPresenter } from '../../../src/features/chat/presenters/useChatsScreenPresenter';
import { ChatSessionCard } from '../../../src/features/chat/components/ChatSessionCard';
import { NewChatAgentSheet } from '../../../src/features/chat/components/NewChatAgentSheet';
import { EmptyState } from '../../../src/shared/components/EmptyState';
import { ErrorBanner } from '../../../src/shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function ChatsScreen(): React.JSX.Element {
  const p = useChatsScreenPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Chats</Text>
        <TouchableOpacity style={styles.newBtn} onPress={p.onOpenNewChatPicker}>
          <Ionicons name="create-outline" size={18} color={colors.PRIMARY_TEXT} />
          <Text style={styles.newBtnText}>New Chat</Text>
        </TouchableOpacity>
      </View>

      {p.isError ? (
        <ErrorBanner message="Failed to load chats." actionLabel="Retry" onAction={p.onRefresh} />
      ) : null}

      {p.isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      ) : (
        <FlashList
          data={p.chats}
          keyExtractor={(item) => item.id}
          refreshing={p.isLoading}
          onRefresh={p.onRefresh}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubbles-outline"
              title="No conversations yet"
              subtitle="Pick an agent to start a high-speed AI conversation."
              actionLabel="Start Chat"
              onAction={p.onOpenNewChatPicker}
            />
          }
          renderItem={({ item }) => (
            <ChatSessionCard
              session={item}
              onPress={p.onOpenChat}
              onLongPress={p.onDeleteChat}
            />
          )}
        />
      )}

      <NewChatAgentSheet sheetRef={p.newChatSheetRef} />
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.BACKGROUND, paddingHorizontal: SPACING.LG },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: SPACING.MD,
      marginBottom: SPACING.MD,
    },
    title: { fontSize: 26, fontWeight: '700', color: colors.TEXT_PRIMARY },
    newBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
    },
    newBtnText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 13 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { paddingBottom: SPACING.XXL },
  });
