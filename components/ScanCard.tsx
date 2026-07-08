import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../hooks/useTheme';
import { ThemedText } from './ThemedText';
import { ScanDocument, FILTER_LABELS } from '../types';
import { formatDate } from '../utils/helpers';
import * as Haptics from 'expo-haptics';

interface ScanCardProps { document: ScanDocument; onPress: (doc: ScanDocument) => void; }

export function ScanCard({ document, onPress }: ScanCardProps) {
  const { colors } = useAppTheme();
  const previewText = document.ocrText.substring(0, 60) + (document.ocrText.length > 60 ? '...' : '');
  return (
    <Pressable style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(document); }}>
      <View style={[styles.preview, { backgroundColor: colors.surfaceSecondary }]}>
        <MaterialCommunityIcons name="file-document" size={32} color={colors.primary} />
        <View style={[styles.filterBadge, { backgroundColor: colors.primaryLight }]}>
          <ThemedText variant="caption" style={{ color: colors.primary, fontSize: 9 }}>{FILTER_LABELS[document.filter]}</ThemedText>
        </View>
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <ThemedText variant="h4" numberOfLines={1} style={styles.title}>{document.title}</ThemedText>
          {document.isFavorite && <MaterialCommunityIcons name="star" size={16} color={colors.warning} />}
        </View>
        <ThemedText variant="bodySmall" color="secondary" numberOfLines={2}>{previewText}</ThemedText>
        <View style={styles.meta}>
          <View style={[styles.tag, { backgroundColor: colors.primaryLight }]}>
            <ThemedText variant="caption" style={{ color: colors.primary, fontSize: 10 }}>{document.pages.length} page{document.pages.length > 1 ? 's' : ''}</ThemedText>
          </View>
          <ThemedText variant="caption" color="tertiary">{formatDate(document.updatedAt)}</ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 12, marginHorizontal: 16, marginVertical: 4, borderRadius: 14, borderWidth: 1, gap: 12 },
  preview: { width: 64, height: 80, borderRadius: 10, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  filterBadge: { position: 'absolute', top: 4, right: 4, paddingHorizontal: 4, paddingVertical: 1, borderRadius: 4 },
  content: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  tag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
});
