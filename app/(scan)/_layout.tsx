import React from 'react';
import { Stack } from 'expo-router';

export default function ScanLayout() {
  return (
    <Stack screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}>
      <Stack.Screen name="[id]" />
      <Stack.Screen name="camera" />
      <Stack.Screen name="ocr/[id]" />
    </Stack>
  );
}