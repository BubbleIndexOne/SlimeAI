// app/(tabs)/settings/index.tsx
// Stub — Settings hub. Pure view, populated in Phase 5.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Profile, connectors, and API keys</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0d0d', paddingHorizontal: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#fff', marginTop: 16 },
  subtitle: { color: '#555', marginTop: 8, fontSize: 14 },
});
