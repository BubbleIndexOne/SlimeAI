// app/(tabs)/_layout.tsx
// 4-tab bottom navigator: Chats | Agents | Explore | Settings
// Pure navigation shell — no business logic.

import React from 'react';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

export default function TabsLayout(): React.JSX.Element {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0d0d0d',
          borderTopColor: '#1a1a1a',
        },
        tabBarActiveTintColor: '#00a590',
        tabBarInactiveTintColor: '#555',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        ...(Platform.OS === 'android' && { tabBarHideOnKeyboard: true }),
      }}
    >
      <Tabs.Screen
        name="chats/index"
        options={{ title: 'Chats', tabBarIcon: ({ color }) => null }}
      />
      <Tabs.Screen
        name="agents/index"
        options={{ title: 'Agents', tabBarIcon: ({ color }) => null }}
      />
      <Tabs.Screen
        name="explore/index"
        options={{ title: 'Explore', tabBarIcon: ({ color }) => null }}
      />
      <Tabs.Screen
        name="settings/index"
        options={{ title: 'Settings', tabBarIcon: ({ color }) => null }}
      />
    </Tabs>
  );
}
