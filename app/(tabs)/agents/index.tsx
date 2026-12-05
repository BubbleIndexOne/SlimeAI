// app/(tabs)/agents/index.tsx
// Pure declarative Personal Agents screen — ZERO business logic.

import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useAgentsScreenPresenter } from '../../../src/features/agents/presenters/useAgentsScreenPresenter';
import { AgentCard } from '../../../src/features/agents/components/AgentCard';
import { AgentInfoSheet } from '../../../src/features/agents/components/AgentInfoSheet';
import { EmptyState } from '../../../src/shared/components/EmptyState';
import { ErrorBanner } from '../../../src/shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function AgentsScreen(): React.JSX.Element {
  const p = useAgentsScreenPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Agents</Text>
        <TouchableOpacity style={styles.addBtn} onPress={p.onOpenCreate}>
          <Ionicons name="add" size={20} color={colors.PRIMARY_TEXT} />
          <Text style={styles.addBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={colors.TEXT_MUTED} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your agents..."
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="search"
          value={p.searchQuery}
          onChangeText={p.onSearchChange}
          autoCapitalize="none"
        />
      </View>

      {p.isError ? (
        <ErrorBanner
          message="Could not load agents."
          actionLabel="Retry"
          onAction={p.onRefresh}
        />
      ) : null}

      {p.isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      ) : (
        <FlashList
          data={p.agents}
          keyExtractor={(item) => item.id}
          refreshing={p.isLoading}
          onRefresh={p.onRefresh}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon="sparkles-outline"
              title="No agents yet"
              subtitle="Create a custom AI persona or install one from Explore."
              actionLabel="Create Agent"
              onAction={p.onOpenCreate}
            />
          }
          renderItem={({ item }) => (
            <AgentCard
              agent={item}
              onPressInfo={p.onOpenInfo}
              onPressChat={p.onStartChat}
            />
          )}
        />
      )}

      <AgentInfoSheet
        sheetRef={p.infoSheetRef}
        agent={p.selectedAgent}
        onStartChat={p.onStartChat}
        onEdit={p.onOpenEdit}
        onDuplicate={p.onDuplicateAgent}
        onPublish={p.onOpenPublish}
        onDelete={p.onDeleteAgent}
      />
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
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
    },
    addBtnText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 13 },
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
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { paddingBottom: SPACING.XXL },
  });
