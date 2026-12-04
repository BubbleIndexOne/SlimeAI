// app/chat/[chatId].tsx
// Pure declarative full-screen Chat screen:
//   - Lazy draft canvas (DraftEmptyCanvas) on /chat/new with zero "Syncing..." corner badge
//   - Inverted FlashList + collapsible ToolCallGroupPill + inline retryable errors
//   - Frosted floating ChatComposer + blurred-backdrop inline API Key & Agent Switch sheets

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { FlashList } from '@shopify/flash-list';
import { BlurTargetView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useChatScreenPresenter } from '../../src/features/chat/presenters/useChatScreenPresenter';
import { MessageBubble } from '../../src/features/chat/components/MessageBubble';
import { ChatComposer } from '../../src/features/chat/components/ChatComposer';
import { DraftEmptyCanvas } from '../../src/features/chat/components/DraftEmptyCanvas';
import { JumpToBottomPill } from '../../src/features/chat/components/JumpToBottomPill';
import { NewChatAgentSheet } from '../../src/features/chat/components/NewChatAgentSheet';
import { ApiKeyBottomSheet } from '../../src/features/credentials/components/ApiKeyBottomSheet';
import { BlobbieAvatar } from '../../src/shared/components/BlobbieAvatar';
import { ErrorBanner } from '../../src/shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../src/shared/constants/theme.constants';
import { DEFAULT_BLOBBIE_CONFIG } from '../../src/shared/constants/models.constants';

export default function ChatScreen(): React.JSX.Element {
  const p = useChatScreenPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={p.onBack} style={styles.circleBtn} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={20} color={colors.TEXT_PRIMARY} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerCenter}
          onPress={p.onOpenAgentSwitch}
          disabled={!p.isDraftMode}
          activeOpacity={0.8}
        >
          <BlobbieAvatar
            config={p.agent?.avatar ?? DEFAULT_BLOBBIE_CONFIG}
            size={34}
            mode={p.isStreaming ? 'thinking' : 'idle'}
          />
          <View style={styles.headerMeta}>
            <View style={styles.nameRow}>
              <Text style={styles.agentName} numberOfLines={1}>
                {p.agent?.name ?? 'Select Agent'}
              </Text>
              {p.isDraftMode ? (
                <Ionicons name="chevron-down" size={14} color={colors.TEXT_SECONDARY} />
              ) : null}
            </View>
            <Text style={styles.sessionTitle} numberOfLines={1}>
              {p.chat?.title ?? (p.agent ? `${p.agent.model_provider} · ${p.agent.model_id}` : 'Draft conversation')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.bannerZone}>
          {p.rejectedProvider ? (
            <ErrorBanner
              variant="error"
              message={`Your ${p.rejectedProvider} API key was rejected. Update your key to continue.`}
              actionLabel="Update Key"
              onAction={p.onOpenKeySetup}
            />
          ) : p.missingProvider ? (
            <ErrorBanner
              variant="warning"
              message={`Add your ${p.missingProvider} API key to start chatting.`}
              actionLabel="Add Key"
              onAction={p.onOpenKeySetup}
            />
          ) : null}
        </View>

        <BlurTargetView ref={p.composerBlurTargetRef} style={styles.listWrapper}>
          {p.messages.length === 0 && !p.isStreaming && !p.isLoading ? (
            <DraftEmptyCanvas agent={p.agent} onSelectStarter={p.onSelectStarter} />
          ) : p.isLoading && p.messages.length === 0 ? (
            <View style={styles.centeredLoader}>
              <ActivityIndicator size="large" color={colors.PRIMARY} />
            </View>
          ) : (
            <FlashList
              ref={p.listRef}
              data={p.messages}
              inverted
              keyExtractor={(item) => item.id}
              onScroll={p.onScroll}
              scrollEventThrottle={16}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <MessageBubble
                  message={item}
                  isStreamingTurn={item.id === 'streaming-assistant-turn'}
                  onPressError={p.onPressMessageError}
                />
              )}
            />
          )}

          <JumpToBottomPill visible={p.isScrolledUp} onPress={p.onJumpToBottom} />
        </BlurTargetView>

        <ChatComposer
          value={p.draft}
          isStreaming={p.isStreaming}
          canSend={p.canSend}
          blurTarget={p.composerBlurTargetRef}
          onChangeText={p.onDraftChange}
          onSend={p.onSend}
          onStop={p.onStopStreaming}
        />
      </KeyboardAvoidingView>

      <NewChatAgentSheet
        sheetRef={p.agentPickerSheetRef}
        onPickAgent={p.onSelectDraftAgent}
      />
      <ApiKeyBottomSheet
        sheetRef={p.apiKeySheetRef}
        provider={p.activeKeyProvider}
        onClose={p.onCloseKeySheet}
        onDismiss={p.onDismissKeySheet}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.BACKGROUND },
    flex: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
      borderBottomWidth: 1,
      borderBottomColor: colors.BORDER_SUBTLE,
      backgroundColor: colors.BACKGROUND,
    },
    circleBtn: {
      width: 36,
      height: 36,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerCenter: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
    },
    headerMeta: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    agentName: { color: colors.TEXT_PRIMARY, fontSize: 15, fontWeight: '700', flexShrink: 1 },
    sessionTitle: { color: colors.TEXT_SECONDARY, fontSize: 12 },
    bannerZone: { paddingHorizontal: SPACING.MD, paddingTop: SPACING.XS },
    listWrapper: { flex: 1 },
    centeredLoader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    listContent: { paddingVertical: SPACING.SM },
  });
