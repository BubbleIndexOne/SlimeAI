// app/(tabs)/_layout.tsx
// 4-tab bottom navigator: Chats | Agents | Explore | Settings
// Pure declarative navigation shell — zero business logic.

import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/providers/ThemeProvider';
import { TAB_BAR_CONFIG } from '../../src/shared/constants/models.constants';

export default function TabsLayout(): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.BACKGROUND,
          borderTopColor: colors.BORDER_SUBTLE,
        },
        tabBarActiveTintColor: colors.PRIMARY,
        tabBarInactiveTintColor: colors.TEXT_MUTED,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="chats/index"
        options={{
          title: TAB_BAR_CONFIG.CHATS_TITLE,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
              size={size}
              color={focused ? colors.PRIMARY : colors.TEXT_MUTED}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="agents/index"
        options={{
          title: TAB_BAR_CONFIG.AGENTS_TITLE,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'sparkles' : 'sparkles-outline'}
              size={size}
              color={focused ? colors.PRIMARY : colors.TEXT_MUTED}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="explore/index"
        options={{
          title: TAB_BAR_CONFIG.EXPLORE_TITLE,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'compass' : 'compass-outline'}
              size={size}
              color={focused ? colors.PRIMARY : colors.TEXT_MUTED}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings/index"
        options={{
          title: TAB_BAR_CONFIG.SETTINGS_TITLE,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'settings' : 'settings-outline'}
              size={size}
              color={focused ? colors.PRIMARY : colors.TEXT_MUTED}
            />
          ),
        }}
      />
    </Tabs>
  );
}
