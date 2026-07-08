import React from 'react'; import { View, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; import { useAppTheme } from '../hooks/useTheme'; import { ThemedText } from './ThemedText';
import { ScanFolder } from '../types'; import * as Haptics from 'expo-haptics';
interface FolderItemProps { folder: ScanFolder; count: number; isActive: boolean; onPress: () => void; }
export function FolderItem({ folder, count, isActive, onPress }: FolderItemProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable style={[styles.container, { backgroundColor: isActive ? colors.primaryLight : colors.card, borderColor: isActive ? colors.primary : colors.border }]}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}>
      <View style={[styles.icon, { backgroundColor: folder.color + '20' }]}>
        <MaterialCommunityIcons name={folder.icon as any} size={22} color={folder.color} />
      </View>
      <View style={styles.content}>
        <ThemedText variant="body" style={isActive ? { color: colors.primary } : undefined}>{folder.name}</ThemedText>
        <ThemedText variant="caption" color="secondary">{count} document{count !== 1 ? 's' : ''}</ThemedText>
      </View>
      {isActive && <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, gap: 12, marginBottom: 6 },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
});
