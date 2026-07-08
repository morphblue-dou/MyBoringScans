import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../hooks/useTheme';
import { useScanStore } from '../../stores/scanStore';
import { FolderItem, ThemedText, ThemedView, EmptyState } from '../../components';
import { DEFAULT_FOLDERS, ScanFolder } from '../../types';

export default function FoldersScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { setActiveFolder, documents } = useScanStore();

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    // "recents" shows all documents
    counts['recents'] = documents.length;
    documents.forEach((doc) => {
      counts[doc.folder] = (counts[doc.folder] || 0) + 1;
    });
    return counts;
  }, [documents]);

  const handleFolderPress = (folder: ScanFolder) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFolder(folder.id);
    // Navigate back to Documents tab with the selected folder
    router.push('/(tabs)' as any);
  };

  const recentDocuments = useMemo(() => {
    return [...documents].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3);
  }, [documents]);

  const renderFolderItem = ({ item }: { item: ScanFolder }) => (
    <FolderItem
      folder={item}
      count={folderCounts[item.id] || 0}
      isActive={false}
      onPress={() => handleFolderPress(item)}
    />
  );

  const renderRecentItem = ({ item }: { item: typeof recentDocuments[0] }) => (
    <Pressable
      style={[styles.recentItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push(`/(scan)/${item.id}` as any);
      }}
    >
      <MaterialCommunityIcons name="file-document" size={24} color={colors.primary} />
      <View style={styles.recentContent}>
        <ThemedText variant="body" numberOfLines={1}>{item.title}</ThemedText>
        <ThemedText variant="caption" color="secondary">
          {item.pages.length} page{item.pages.length > 1 ? 's' : ''} · {item.folder}
        </ThemedText>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textTertiary} />
    </Pressable>
  );

  return (
    <ThemedView variant="background" style={styles.container}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="h1">Folders</ThemedText>
        <ThemedText variant="bodySmall" color="secondary" style={styles.subtitle}>
          Organize your documents
        </ThemedText>
      </View>

      <FlatList
        data={DEFAULT_FOLDERS}
        renderItem={renderFolderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          recentDocuments.length > 0 ? (
            <View style={styles.recentSection}>
              <ThemedText variant="h4" style={styles.sectionTitle}>Recently Updated</ThemedText>
              {recentDocuments.map((doc) => (
                <React.Fragment key={doc.id}>
                  {renderRecentItem({ item: doc })}
                </React.Fragment>
              ))}
            </View>
          ) : null
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1 },
  subtitle: { marginTop: 4 },
  listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 },
  recentSection: { marginBottom: 24 },
  sectionTitle: { marginBottom: 12 },
  recentItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8, gap: 12 },
  recentContent: { flex: 1 },
});