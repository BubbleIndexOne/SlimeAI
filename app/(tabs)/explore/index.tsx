// app/(tabs)/explore/index.tsx
// Pure declarative Marketplace Explore screen — exclusively Agents.

import React from 'react';
import { View, Text, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useExplorePresenter } from '../../../src/features/marketplace/presenters/useExplorePresenter';
import { CategoryChips } from '../../../src/features/marketplace/components/CategoryChips';
import { AgentMarketplaceCard } from '../../../src/features/marketplace/components/AgentMarketplaceCard';
import { ConnectorSetupSheet } from '../../../src/features/marketplace/components/ConnectorSetupSheet';
import { ConnectorBottomSheet } from '../../../src/features/connectors/components/ConnectorBottomSheet';
import { EmptyState } from '../../../src/shared/components/EmptyState';
import { ErrorBanner } from '../../../src/shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function ExploreScreen(): React.JSX.Element {
  const p = useExplorePresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Explore Agents</Text>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={colors.TEXT_MUTED} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search marketplace agents..."
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="search"
          value={p.searchQuery}
          onChangeText={p.onSearchChange}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.chipsWrap}>
        <CategoryChips selected={p.selectedCategory} onSelect={p.onSelectCategory} />
      </View>

      {p.isError ? (
        <ErrorBanner message="Failed to load marketplace." actionLabel="Retry" onAction={p.onRefresh} />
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
          onEndReached={p.onLoadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon="compass-outline"
              title="No agents found"
              subtitle="Try adjusting your search or category filter."
            />
          }
          ListFooterComponent={
            p.isFetchingNextPage ? (
              <ActivityIndicator style={styles.footerLoader} color={colors.PRIMARY} />
            ) : null
          }
          renderItem={({ item }) => (
            <AgentMarketplaceCard
              agent={item}
              isInstalling={p.installingId === item.id}
              onPress={p.onOpenDetail}
              onInstall={p.onInstallAgent}
            />
          )}
        />
      )}

      <ConnectorSetupSheet
        sheetRef={p.connectorSetupSheetRef}
        installResult={p.postInstallResult}
        onConfigureConnectors={p.onGoToConnectorSettings}
        onChatNow={p.onChatAfterConnectorPrompt}
      />
      <ConnectorBottomSheet
        sheetRef={p.connectorConfigSheetRef}
        connectorType={p.activeConnectorType}
        onClose={p.onCloseConnectorConfigSheet}
        onDismiss={p.onDismissConnectorConfigSheet}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.BACKGROUND, paddingHorizontal: SPACING.LG },
    title: { fontSize: 26, fontWeight: '700', color: colors.TEXT_PRIMARY, marginTop: SPACING.MD, marginBottom: SPACING.MD },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      marginBottom: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    searchInput: { flex: 1, color: colors.TEXT_PRIMARY, paddingVertical: 11, fontSize: 14 },
    chipsWrap: { marginBottom: SPACING.MD },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { paddingBottom: SPACING.XXL },
    footerLoader: { marginVertical: SPACING.MD },
  });
