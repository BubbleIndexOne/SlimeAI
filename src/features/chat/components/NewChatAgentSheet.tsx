// src/features/chat/components/NewChatAgentSheet.tsx
// Compact blurred-backdrop bottom sheet to pick an AI agent and open a lazy draft chat.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetFlatList, BottomSheetTextInput, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { BlobbieAvatar } from '../../../shared/components/BlobbieAvatar';
import { EmptyState } from '../../../shared/components/EmptyState';
import { useNewChatSheetPresenter } from '../presenters/useNewChatSheetPresenter';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

import type { AgentResponse } from '../../agents/schemas/agents.schemas';

interface NewChatAgentSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  onPickAgent?: (agent: AgentResponse) => void;
}

export function NewChatAgentSheet({ sheetRef, onPickAgent }: NewChatAgentSheetProps): React.JSX.Element {
  const p = useNewChatSheetPresenter(sheetRef, onPickAgent);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet sheetRef={sheetRef} snapPoints={SHEET_SNAP_POINTS.NEW_CHAT_PICKER}>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <Text style={styles.title}>New Conversation</Text>
          <Text style={styles.subtitle}>Pick an agent to open a blank chat canvas</Text>
        </View>
        <TouchableOpacity style={styles.createPill} onPress={p.onCreateAgent} activeOpacity={0.8}>
          <Ionicons name="add" size={16} color={colors.PRIMARY} />
          <Text style={styles.createPillText}>Create</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={17} color={colors.TEXT_MUTED} />
        <BottomSheetTextInput
          style={styles.searchInput}
          placeholder="Search agents..."
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="search"
          value={p.searchQuery}
          onChangeText={p.onSearchChange}
          autoCapitalize="none"
        />
      </View>

      {p.isLoading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color={colors.PRIMARY} />
        </View>
      ) : (
        <BottomSheetFlatList
          data={p.agents}
          keyExtractor={(item: (typeof p.agents)[number]) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon="sparkles-outline"
              title="No matching agents"
              subtitle="Create a custom agent or adjust your filter."
              actionLabel="Create Agent"
              onAction={p.onCreateAgent}
            />
          }
          renderItem={({ item }: { item: (typeof p.agents)[number] }) => (
            <TouchableOpacity
              style={styles.agentRow}
              onPress={() => p.onSelectAgent(item)}
              activeOpacity={0.82}
            >
              <View style={styles.avatarBox}>
                <BlobbieAvatar config={item.avatar} size={46} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.desc} numberOfLines={1}>
                  {item.description || `${item.model_provider} · ${item.model_id}`}
                </Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={22} color={colors.PRIMARY} />
            </TouchableOpacity>
          )}
        />
      )}
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      paddingHorizontal: SPACING.LG,
      paddingTop: SPACING.SM,
      paddingBottom: SPACING.MD,
    },
    title: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    createPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.PRIMARY_SOFT,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 7,
      borderRadius: RADII.FULL,
    },
    createPillText: { color: colors.PRIMARY, fontSize: 12, fontWeight: '700' },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      marginHorizontal: SPACING.LG,
      marginBottom: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    searchInput: { flex: 1, color: colors.TEXT_PRIMARY, fontSize: 14, paddingVertical: 10 },
    loaderWrap: { paddingVertical: SPACING.XL, alignItems: 'center' },
    listContent: { paddingHorizontal: SPACING.LG, paddingBottom: SPACING.XXL },
    agentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      marginBottom: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    avatarBox: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: { color: colors.TEXT_PRIMARY, fontSize: 15, fontWeight: '700' },
    desc: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
  });
