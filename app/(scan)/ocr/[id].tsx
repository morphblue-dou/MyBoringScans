import React, { useLayoutEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../../hooks/useTheme';
import { useScanStore } from '../../../stores/scanStore';
import { useClipboard } from '../../../hooks/useClipboard';
import { ThemedText, ThemedView } from '../../../components';

export default function OCRDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const { documents } = useScanStore();
  const { copyToClipboard } = useClipboard();
  const [isCopying, setIsCopying] = useState(false);

  const document = documents.find((d) => d.id === id);

  useLayoutEffect(() => {
    if (document) {
      navigation.setOptions({ title: `OCR - ${document.title}` });
    } else {
      navigation.setOptions({ title: 'OCR Text' });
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
            The source document may have been deleted
          </ThemedText>
          <Pressable
            style={[styles.backBtn, { backgroundColor: colors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <ThemedText variant="button" style={{ color: '#FFF' }}>Go Back</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  const handleCopyAll = async () => {
    setIsCopying(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await copyToClipboard(document.ocrText);
    setTimeout(() => {
      setIsCopying(false);
      Alert.alert('Copied!', 'Full OCR text has been copied to clipboard.');
    }, 300);
  };

  const wordCount = document.ocrText.split(/\s+/).filter(Boolean).length;
  const charCount = document.ocrText.length;
  const lineCount = document.ocrText.split('\n').length;

  return (
    <ThemedView variant="background" style={styles.container}>
      {/* Stats Bar */}
      <View style={[styles.statsBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="format-text" size={16} color={colors.primary} />
          <ThemedText variant="caption" color="secondary">{wordCount} words</ThemedText>
        </View>
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="alphabetical" size={16} color={colors.primary} />
          <ThemedText variant="caption" color="secondary">{charCount} chars</ThemedText>
        </View>
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="format-line-spacing" size={16} color={colors.primary} />
          <ThemedText variant="caption" color="secondary">{lineCount} lines</ThemedText>
        </View>
      </View>

      {/* Action Bar */}
      <View style={[styles.actionBar, { backgroundColor: colors.surface }]}>
        <Pressable style={[styles.actionButton, { backgroundColor: colors.primary }]} onPress={handleCopyAll} disabled={isCopying}>
          {isCopying ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="content-copy" size={18} color="#FFF" />
              <ThemedText variant="button" style={{ color: '#FFF', marginLeft: 6 }}>Copy All</ThemedText>
            </>
          )}
        </Pressable>
        <Pressable
          style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
          onPress={() => {
            const lines = document.ocrText.split('\n');
            Alert.alert('Line by Line', lines.map((line, i) => `${i + 1}. ${line}`).join('\n'));
          }}
        >
          <MaterialCommunityIcons name="format-list-numbered" size={18} color={colors.primary} />
          <ThemedText variant="button" color="accent" style={{ marginLeft: 6 }}>By Line</ThemedText>
        </Pressable>
      </View>

      {/* OCR Text Content */}
      <View style={styles.contentContainer}>
        <View style={[styles.ocrCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.ocrHeader, { borderBottomColor: colors.border }]}>
            <View style={[styles.ocrHeaderIcon, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons name="text-recognition" size={20} color={colors.primary} />
            </View>
            <View style={styles.ocrHeaderInfo}>
              <ThemedText variant="h4" numberOfLines={1}>{document.title}</ThemedText>
              <ThemedText variant="caption" color="tertiary">Extracted text · {document.ocrText.split(/\s+/).length} words</ThemedText>
            </View>
          </View>
          <View style={styles.ocrBody}>
            {document.ocrText.split('\n').map((line, index) => (
              <ThemedText
                key={index}
                variant="body"
                style={styles.ocrLine}
                selectable
              >
                {line || ' '}
              </ThemedText>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <ThemedText variant="h4" style={styles.sectionTitle}>Quick Actions</ThemedText>
          <View style={styles.quickActionsGrid}>
            <Pressable
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                await copyToClipboard(document.ocrText);
                Alert.alert('Copied!', 'OCR text copied to clipboard.');
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.primaryLight }]}>
                <MaterialCommunityIcons name="clipboard-text-outline" size={24} color={colors.primary} />
              </View>
              <ThemedText variant="bodySmall" style={{ marginTop: 8 }}>Copy Text</ThemedText>
            </Pressable>

            <Pressable
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                await copyToClipboard(document.ocrText.split('\n').filter(l => l.trim()).join('\n'));
                Alert.alert('Copied!', 'Non-empty lines copied.');
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.successLight }]}>
                <MaterialCommunityIcons name="text-box-check-outline" size={24} color={colors.success} />
              </View>
              <ThemedText variant="bodySmall" style={{ marginTop: 8 }}>Clean Copy</ThemedText>
            </Pressable>

            <Pressable
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // Navigate to document detail
                navigation.goBack();
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.secondaryLight }]}>
                <MaterialCommunityIcons name="file-document-outline" size={24} color={colors.secondary} />
              </View>
              <ThemedText variant="bodySmall" style={{ marginTop: 8 }}>View Doc</ThemedText>
            </Pressable>

            <Pressable
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // Copy just the title and first few lines
                const summary = `${document.title}\n\n${document.ocrText.split('\n').slice(0, 5).join('\n')}...`;
                await copyToClipboard(summary);
                Alert.alert('Copied!', 'Summary copied to clipboard.');
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.warningLight }]}>
                <MaterialCommunityIcons name="text-short" size={24} color={colors.warning} />
              </View>
              <ThemedText variant="bodySmall" style={{ marginTop: 8 }}>Summary</ThemedText>
            </Pressable>
          </View>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  backBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  contentContainer: { flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 },
  ocrCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  ocrHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, gap: 10 },
  ocrHeaderIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  ocrHeaderInfo: { flex: 1 },
  ocrBody: { padding: 16 },
  ocrLine: { lineHeight: 24 },
  quickActions: { marginTop: 24 },
  sectionTitle: { marginBottom: 12 },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickActionCard: {
    width: '47%',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickActionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});