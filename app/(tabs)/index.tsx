import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, Pressable, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../hooks/useTheme';
import { useScanStore } from '../../stores/scanStore';
import { ScanCard, SearchBar, EmptyState, ThemedText, ThemedView } from '../../components';
import { DEFAULT_FOLDERS, ScanDocument } from '../../types';

export default function DocumentsScreen() {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const { searchQuery, setSearchQuery, activeFolder, setActiveFolder, getFilteredDocuments, toggleFavorite } = useScanStore();
  const documents = getFilteredDocuments();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleDocumentPress = (doc: ScanDocument) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/(scan)/${doc.id}` as any);
  };

  const handleFavoritePress = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toggleFavorite(id);
  };

  const handleScanPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/(scan)/camera' as any);
  };

  const renderDocument = ({ item }: { item: ScanDocument }) => (
    <ScanCard document={item} onPress={handleDocumentPress} />
  );

  const renderFolderChips = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.folderScroll}>
      {DEFAULT_FOLDERS.map((folder) => (
        <Pressable
          key={folder.id}
          style={[
            styles.folderChip,
            {
              backgroundColor: activeFolder === folder.id ? colors.primary : colors.surfaceSecondary,
              borderColor: activeFolder === folder.id ? colors.primary : colors.border,
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveFolder(folder.id);
          }}
        >
          <MaterialCommunityIcons
            name={folder.icon as any}
            size={16}
            color={activeFolder === folder.id ? '#FFFFFF' : colors.textSecondary}
          />
          <ThemedText
            variant="caption"
            style={{
              color: activeFolder === folder.id ? '#FFFFFF' : colors.textSecondary,
              marginLeft: 4,
            }}
          >
            {folder.name}
          </ThemedText>
        </Pressable>
      ))}
    </ScrollView>
  );

  return (
    <ThemedView variant="background" style={styles.container}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.headerTop}>
          <View>
            <ThemedText variant="h1">Documents</ThemedText>
            <ThemedText variant="bodySmall" color="secondary" style={styles.subtitle}>
              {documents.length} document{documents.length !== 1 ? 's' : ''}
            </ThemedText>
          </View>
          <Pressable
            style={[styles.scanButton, { backgroundColor: colors.primary }]}
            onPress={handleScanPress}
          >
            <MaterialCommunityIcons name="plus" size={22} color="#FFFFFF" />
            <ThemedText variant="button" style={styles.scanButtonText}>Scan</ThemedText>
          </Pressable>
        </View>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search documents, tags..." />
        {renderFolderChips()}
      </View>

      {documents.length === 0 ? (
        <EmptyState
          icon={searchQuery ? 'magnify' : 'file-document-multiple-outline'}
          title={searchQuery ? 'No results found' : 'No documents yet'}
          subtitle={searchQuery ? 'Try a different search term' : 'Tap the Scan button to scan your first document'}
        />
      ) : (
        <FlatList
          data={documents}
          renderItem={renderDocument}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 8 },
  subtitle: { marginTop: 2 },
  scanButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, gap: 6 },
  scanButtonText: { color: '#FFFFFF' },
  folderScroll: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  folderChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  listContent: { paddingTop: 8, paddingBottom: 24 },
});