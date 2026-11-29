// src/features/agents/components/AgentInfoSheet.tsx
// Pure declarative BottomSheetModal displaying agent overview, read-only tool pills, and actions.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomSheetScrollView, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import type { AgentResponse } from '../schemas/agents.schemas';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { BlobbieAvatar } from '../../../shared/components/BlobbieAvatar';
import { ToolPill } from '../../../shared/components/ToolPill';
import { ConnectorPill } from '../../../shared/components/ConnectorPill';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';

interface AgentInfoSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  agent: AgentResponse | null;
  onStartChat: (agent: AgentResponse) => void;
  onEdit: (agent: AgentResponse) => void;
  onDuplicate: (agent: AgentResponse) => void;
  onPublish: (agent: AgentResponse) => void;
  onDelete: (agent: AgentResponse) => void;
}

export function AgentInfoSheet({
  sheetRef,
  agent,
  onStartChat,
  onEdit,
  onDuplicate,
  onPublish,
  onDelete,
}: AgentInfoSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet sheetRef={sheetRef} snapPoints={SHEET_SNAP_POINTS.AGENT_INFO}>
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        {agent ? (
          <>
            <View style={styles.header}>
              <BlobbieAvatar config={agent.avatar} size={68} mode="hero" />
              <View style={styles.headerText}>
                <Text style={styles.name}>{agent.name}</Text>
                <Text style={styles.modelBadge}>
                  {agent.model_provider} · {agent.model_id}
                </Text>
              </View>
            </View>

            {agent.description ? (
              <Text style={styles.description}>{agent.description}</Text>
            ) : null}

            {agent.system_prompt ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Instructions</Text>
                <Text style={styles.promptBox}>{agent.system_prompt}</Text>
              </View>
            ) : null}

            {agent.attached_tools.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Capabilities</Text>
                <View style={styles.pillRow}>
                  {agent.attached_tools.map((tool) => (
                    <ToolPill key={tool.tool_id} name={tool.name} type={tool.type} />
                  ))}
                </View>
              </View>
            ) : null}

            {agent.attached_connectors.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Connectors</Text>
                <View style={styles.pillRow}>
                  {agent.attached_connectors.map((c) => (
                    <ConnectorPill key={c} connector={c} />
                  ))}
                </View>
              </View>
            ) : null}

            <TouchableOpacity style={styles.primaryBtn} onPress={() => onStartChat(agent)}>
              <Ionicons name="chatbubble-outline" size={18} color={colors.PRIMARY_TEXT} />
              <Text style={styles.primaryBtnText}>Chat with {agent.name}</Text>
            </TouchableOpacity>

            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => onEdit(agent)}>
                <Ionicons name="create-outline" size={16} color={colors.TEXT_PRIMARY} />
                <Text style={styles.secondaryBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => onDuplicate(agent)}>
                <Ionicons name="copy-outline" size={16} color={colors.TEXT_PRIMARY} />
                <Text style={styles.secondaryBtnText}>Duplicate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => onPublish(agent)}>
                <Ionicons name="share-outline" size={16} color={colors.TEXT_PRIMARY} />
                <Text style={styles.secondaryBtnText}>Publish</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dangerBtn} onPress={() => onDelete(agent)}>
                <Ionicons name="trash-outline" size={16} color={colors.DANGER} />
              </TouchableOpacity>
            </View>
          </>
        ) : null}
      </BottomSheetScrollView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    content: { padding: SPACING.LG, paddingBottom: SPACING.XXL },
    header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.LG, marginBottom: SPACING.LG },
    headerText: { flex: 1 },
    name: { color: colors.TEXT_PRIMARY, fontSize: 20, fontWeight: '700' },
    modelBadge: { color: colors.PRIMARY, fontSize: 13, fontWeight: '600', marginTop: 4 },
    description: { color: colors.TEXT_SECONDARY, fontSize: 14, lineHeight: 20, marginBottom: SPACING.LG },
    section: { marginBottom: SPACING.LG },
    sectionTitle: { color: colors.TEXT_MUTED, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: SPACING.SM },
    promptBox: {
      color: colors.TEXT_SECONDARY,
      backgroundColor: colors.BACKGROUND,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      fontSize: 13,
      lineHeight: 19,
    },
    pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      marginTop: SPACING.SM,
    },
    primaryBtnText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
    actionRow: { flexDirection: 'row', gap: SPACING.SM, marginTop: SPACING.MD },
    secondaryBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.XS,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingVertical: SPACING.MD,
    },
    secondaryBtnText: { color: colors.TEXT_PRIMARY, fontWeight: '600', fontSize: 14 },
    dangerBtn: {
      width: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.DANGER_SOFT,
      borderRadius: RADII.MD,
    },
  });
