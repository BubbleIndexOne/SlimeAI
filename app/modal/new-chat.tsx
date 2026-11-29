// app/modal/new-chat.tsx
// Full opaque searchable modal page for selecting an agent to start a new chat.

import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { AppModalLayout } from '../../src/shared/components/AppModalLayout';
import { BlobbieAvatar } from '../../src/shared/components/BlobbieAvatar';
import { EmptyState } from '../../src/shared/components/EmptyState';
import { useNewChatModalPresenter } from '../../src/features/chat/presenters/useNewChatModalPresenter';
import { useTheme, useThemedStyles } from '../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../src/shared/constants/theme.constants';

export default function NewChatModalScreen(): React.JSX.Element {
  const p = useNewChatModalPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title="New Chat"
      subtitle="Choose an AI agent to talk with"
      scrollable={false}
      headerRight={
        <TouchableOpacity style={styles.createPill} onPress={p.onCreateAgent}>
          <Ionicons name="add" size={16} color={colors.PRIMARY} />
          <Text style={styles.createPillText}>Create</Text>
        </TouchableOpacity>
      }
    >
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={colors.TEXT_MUTED} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your agents..."
          placeholderTextColor={colors.TEXT_MUTED}
          value={p.searchQuery}
          onChangeText={p.onSearchChange}
          autoCapitalize="none"
        />
      </View>

      <FlashList
        data={p.agents}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon="sparkles-outline"
            title="No matching agents"
            subtitle="Create a new agent or adjust your search."
            actionLabel="Create Agent"
            onAction={p.onCreateAgent}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => p.onSelectAgent(item)}
            disabled={p.creatingForAgentId !== null}
            activeOpacity={0.82}
          >
            <BlobbieAvatar config={item.avatar} size={46} />
            <View style={styles.meta}>
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.desc} numberOfLines={1}>
                {item.description || `${item.model_provider} · ${item.model_id}`}
              </Text>
            </View>
            {p.creatingForAgentId === item.id ? (
              <ActivityIndicator size="small" color={colors.PRIMARY} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.TEXT_MUTED} />
            )}
          </TouchableOpacity>
        )}
      />
    </AppModalLayout>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    createPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.PRIMARY_SOFT,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 6,
      borderRadius: RADII.FULL,
    },
    createPillText: { color: colors.PRIMARY, fontSize: 12, fontWeight: '700' },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      marginBottom: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    searchInput: { flex: 1, color: colors.TEXT_PRIMARY, paddingVertical: 11, fontSize: 14 },
    listContent: { paddingBottom: SPACING.XXL },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      marginBottom: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    meta: { flex: 1 },
    name: { color: colors.TEXT_PRIMARY, fontSize: 15, fontWeight: '700' },
    desc: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
  });
