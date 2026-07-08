import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppTheme } from '../hooks/useTheme';

export default function RootLayout() {
  const { isDark } = useAppTheme();
  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: isDark ? '#0F0F1A' : '#F8F9FA' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(scan)/[id]" options={{ headerShown: true, title: 'Document' }} />
        <Stack.Screen name="(scan)/camera" options={{ headerShown: true, title: 'Scan Document' }} />
        <Stack.Screen name="(scan)/ocr/[id]" options={{ headerShown: true, title: 'OCR Text' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
