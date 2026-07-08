import React, { useLayoutEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Alert, Share } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../hooks/useTheme';
import { useScanStore } from '../../stores/scanStore';
import { useClipboard } from '../../hooks/useClipboard';
import { ThemedText, ThemedView } from '../../components';
import { FILTER_LABELS } from '../../types';
import { formatDate } from '../../utils/helpers';

export default function ScanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const { documents, toggleFavorite, deleteDocument, updateDocument } = useScanStore();
  const { copyToClipboard } = useClipboard();

  const document = documents.find((d) => d.id === id);

  useLayoutEffect(() => {
    if (document) {
      navigation.setOptions({ title: document.title });
    }
  }, [navigation, document]);

  if (!document) {
    return (
      <ThemedView variant="background" style={styles.container}>
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-question-outline" size={64} color={colors.textTertiary} />
          <ThemedText variant="h3" color="secondary" style={{ marginTop: 16 }}>
            Document not found
          </ThemedText>
          <ThemedText variant="bodySmall" color="tertiary" style={{ marginTop: 8 }}>
            This document may have been deleted
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const handleFavorite = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toggleFavorite(document.id);
  };

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${document.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteDocument(document.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        title: document.title,
        message: document.ocrText,
      });
    } catch (e) {}
  };

  const handleCopyOCR = () => {
    copyToClipboard(document.ocrText);
    Alert.alert('Copied', 'OCR text copied to clipboard');
  };

  return (
    <ThemedView variant="background" style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Document Preview */}
        <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.previewImage, { backgroundColor: colors.surfaceSecondary }]}>
            <MaterialCommunityIcons name="file-document" size={80} color={colors.primary} />
            <View style={[styles.filterBadge, { backgroundColor: colors.primaryLight }]}>
              <ThemedText variant="caption" style={{ color: colors.primary, fontSize: 10 }}>
                {FILTER_LABELS[document.filter]}
              </ThemedText>
            </View>
          </View>
          <View style={styles.previewInfo}>
            <View style={styles.titleRow}>
              <ThemedText variant="h3" style={styles.title} numberOfLines={1}>{document.title}</ThemedText>
              <Pressable onPress={handleFavorite} hitSlop={12}>
                <MaterialCommunityIcons
                  name={document.isFavorite ? 'star' : 'star-outline'}
                  size={24}
                  color={document.isFavorite ? colors.warning : colors.textTertiary}
                />
              </Pressable>
            </View>
            <View style={styles.metaRow}>
              <ThemedText variant="bodySmall" color="secondary">
                {document.pages.length} page{document.pages.length > 1 ? 's' : ''}
              </ThemedText>
              <ThemedText variant="bodySmall" color="tertiary">·</ThemedText>
              <ThemedText variant="bodySmall" color="secondary">
                {formatDate(document.updatedAt)}
              </ThemedText>
            </View>
            <View style={styles.tagRow}>
              {document.tags.map((tag) => (
                <View key={tag} style={[styles.tag, { backgroundColor: colors.primaryLight }]}>
                  <ThemedText variant="caption" style={{ color: colors.primary, fontSize: 10 }}>{tag}</ThemedText>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={handleCopyOCR}>
            <MaterialCommunityIcons name="content-copy" size={20} color={colors.primary} />
            <ThemedText variant="caption" color="accent" style={{ marginTop: 4 }}>Copy Text</ThemedText>
          </Pressable>
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={handleShare}>
            <MaterialCommunityIcons name="share-variant-outline" size={20} color={colors.primary} />
            <ThemedText variant="caption" color="accent" style={{ marginTop: 4 }}>Share</ThemedText>
          </Pressable>
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={handleFavorite}>
            <MaterialCommunityIcons
              name={document.isFavorite ? 'star-off-outline' : 'star-outline'}
              size={20}
              color={colors.primary}
            />
            <ThemedText variant="caption" color="accent" style={{ marginTop: 4 }}>
              {document.isFavorite ? 'Unstar' : 'Star'}
            </ThemedText>
          </Pressable>
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.dangerLight, borderColor: colors.border }]} onPress={handleDelete}>
            <MaterialCommunityIcons name="delete-outline" size={20} color={colors.danger} />
            <ThemedText variant="caption" color="danger" style={{ marginTop: 4 }}>Delete</ThemedText>
          </Pressable>
        </View>

        {/* OCR Text Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText variant="h4">OCR Text</ThemedText>
            <Pressable onPress={handleCopyOCR}>
              <ThemedText variant="caption" color="accent">Copy</ThemedText>
            </Pressable>
          </View>
          <View style={[styles.ocrCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ThemedText variant="body" style={styles.ocrText}>{document.ocrText}</ThemedText>
          </View>
        </View>

        {/* Document Details */}
        <View style={styles.section}>
          <ThemedText variant="h4" style={styles.sectionTitle}>Details</ThemedText>
          <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <ThemedText variant="bodySmall" color="secondary">Folder</ThemedText>
              <ThemedText variant="bodySmall">{document.folder}</ThemedText>
            </View>
            <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <ThemedText variant="bodySmall" color="secondary">Filter</ThemedText>
              <ThemedText variant="bodySmall">{FILTER_LABELS[document.filter]}</ThemedText>
            </View>
            <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <ThemedText variant="bodySmall" color="secondary">Created</ThemedText>
              <ThemedText variant="bodySmall">{formatDate(document.createdAt)}</ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText variant="bodySmall" color="secondary">Last Modified</ThemedText>
              <ThemedText variant="bodySmall">{formatDate(document.updatedAt)}</ThemedText>
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  scrollContent: { paddingBottom: 32 },
  previewCard: { margin: 16, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  previewImage: { height: 200, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  filterBadge: { position: 'absolute', top: 12, right: 12, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  previewInfo: { padding: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12 },
  actionBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, borderWidth: 1 },
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionTitle: { marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  ocrCard: { padding: 16, borderRadius: 12, borderWidth: 1 },
  ocrText: { lineHeight: 22 },
  detailsCard: { borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1 },
});