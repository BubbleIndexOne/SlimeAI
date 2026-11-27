// app/chat/[chatId].tsx
// Stub — Full-screen Chat screen (hides tab bar). Pure view, populated in Phase 3.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';

export default function ChatScreen(): React.JSX.Element {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Chat {chatId}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0d0d', justifyContent: 'center', alignItems: 'center' },
  text: { color: '#888', fontSize: 16 },
});
