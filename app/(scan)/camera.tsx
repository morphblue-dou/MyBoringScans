import React, { useState, useLayoutEffect } from 'react';
import { View, StyleSheet, Pressable, Alert, ScrollView, Dimensions } from 'react-native';
import { useNavigation } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../hooks/useTheme';
import { useScanStore } from '../../stores/scanStore';
import { ThemedText, ThemedView } from '../../components';
import { FILTER_LABELS, ScanFilter } from '../../types';

const SCREEN_WIDTH = Dimensions.get('window').width;

const SCAN_TYPES: Array<{ id: string; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name']; label: string }> = [
  { id: 'document', icon: 'file-document-outline', label: 'Document' },
  { id: 'receipt', icon: 'receipt', label: 'Receipt' },
  { id: 'id', icon: 'card-account-details-outline', label: 'ID Card' },
  { id: 'book', icon: 'book-open-variant', label: 'Book Page' },
  { id: 'note', icon: 'note-text-outline', label: 'Note' },
  { id: 'whiteboard', icon: 'clipboard-text-outline', label: 'Whiteboard' },
];

export default function CameraScreen() {
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const { addDocument } = useScanStore();
  const [selectedFilter, setSelectedFilter] = useState<ScanFilter>('enhanced');
  const [selectedType, setSelectedType] = useState('document');
  const [isCapturing, setIsCapturing] = useState(false);
  const [multiPage, setMultiPage] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [flashOn, setFlashOn] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: 'Scan Document' });
  }, [navigation]);

  const handleCapture = () => {
    setIsCapturing(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    setTimeout(() => {
      setIsCapturing(false);

      if (multiPage) {
        setPageCount((prev) => prev + 1);
      }

      const mockTitles: Record<string, string> = {
        document: 'New Document',
        receipt: 'Scanned Receipt',
        id: 'ID Card Scan',
        book: 'Book Page',
        note: 'Handwritten Note',
        whiteboard: 'Whiteboard Capture',
      };

      const mockFolders: Record<string, string> = {
        document: 'documents',
        receipt: 'receipts',
        id: 'id-cards',
        book: 'documents',
        note: 'notes',
        whiteboard: 'notes',
      };

      addDocument({
        title: mockTitles[selectedType],
        ocrText: `Scanned on ${new Date().toLocaleString()}\n\nDocument Type: ${SCAN_TYPES.find(t => t.id === selectedType)?.label}\nFilter Applied: ${FILTER_LABELS[selectedFilter]}\nAuto-Enhance: ${autoEnhance ? 'Yes' : 'No'}\n\nThis is simulated OCR text captured from the camera.\nThe text recognition has processed the image content.\n\nPage ${pageCount} of ${multiPage ? 'multi-page' : 'single-page'} scan.`,
        pages: [`mock://scan_${Date.now()}.jpg`],
        folder: mockFolders[selectedType],
        tags: [selectedType, 'scan', 'camera'],
        filter: selectedFilter,
        isFavorite: false,
      });

      if (!multiPage) {
        Alert.alert(
          'Scan Complete!',
          'Document has been captured and processed with OCR.',
          [
            { text: 'View in Documents', onPress: () => navigation.goBack() },
            { text: 'Scan Another', style: 'default' },
          ]
        );
      } else {
        Alert.alert('Page Added', `Page ${pageCount} captured. Continue scanning or finish.`, [
          { text: 'Continue Scanning' },
          { text: 'Finish', onPress: () => navigation.goBack() },
        ]);
      }
    }, 2000);
  };

  const currentType = SCAN_TYPES.find(t => t.id === selectedType) || SCAN_TYPES[0];

  return (
    <ThemedView variant="background" style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Camera Preview */}
        <View style={[styles.cameraContainer, { borderColor: colors.border }]}>
          <View style={[styles.viewfinder, { backgroundColor: colors.surfaceSecondary }]}>
            {isCapturing ? (
              <View style={styles.capturingOverlay}>
                <MaterialCommunityIcons name="scan-helper" size={56} color={colors.primary} />
                <ThemedText variant="h3" color="accent" style={{ marginTop: 16 }}>
                  Processing...
                </ThemedText>
                <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: 4 }}>
                  Applying OCR and {FILTER_LABELS[selectedFilter]} filter
                </ThemedText>
              </View>
            ) : (
              <>
                <MaterialCommunityIcons name={currentType.icon as any} size={72} color={colors.primary} />
                <ThemedText variant="h4" style={{ marginTop: 12 }}>{currentType.label}</ThemedText>
                <ThemedText variant="caption" color="tertiary" style={{ marginTop: 4 }}>
                  Camera simulation - tap Capture to scan
                </ThemedText>

                {/* Viewfinder corners */}
                <View style={styles.vfTopLeft} />
                <View style={styles.vfTopRight} />
                <View style={styles.vfBottomLeft} />
                <View style={styles.vfBottomRight} />

                {/* Multi-page badge */}
                {multiPage && (
                  <View style={[styles.pageBadge, { backgroundColor: colors.primary }]}>
                    <ThemedText variant="caption" style={{ color: '#FFF' }}>
                      {pageCount} page{pageCount > 1 ? 's' : ''}
                    </ThemedText>
                  </View>
                )}
              </>
            )}

            {/* Top controls */}
            {!isCapturing && (
              <View style={styles.cameraTopControls}>
                <Pressable
                  style={[styles.topControlBtn, { backgroundColor: flashOn ? colors.primary : 'rgba(0,0,0,0.4)' }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setFlashOn(!flashOn);
                  }}
                >
                  <MaterialCommunityIcons name={flashOn ? 'flash' : 'flash-off'} size={20} color="#FFF" />
                </Pressable>
              </View>
            )}
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controlsSection}>
          {/* Multi-page toggle */}
          <View style={[styles.toggleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <MaterialCommunityIcons name="book-open-page-variant" size={20} color={multiPage ? colors.primary : colors.textSecondary} />
                <View style={{ marginLeft: 10 }}>
                  <ThemedText variant="body">Multi-Page Scan</ThemedText>
                  <ThemedText variant="caption" color="tertiary">Scan multiple pages into one document</ThemedText>
                </View>
              </View>
              <Pressable
                style={[styles.toggleSwitch, { backgroundColor: multiPage ? colors.primary : colors.disabled }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setMultiPage(!multiPage);
                  if (!multiPage) setPageCount(1);
                }}
              >
                <View style={[styles.toggleKnob, { backgroundColor: '#FFF', marginLeft: multiPage ? 20 : 2 }]} />
              </Pressable>
            </View>
          </View>

          {/* Auto-enhance toggle */}
          <View style={[styles.toggleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <MaterialCommunityIcons name="auto-fix" size={20} color={autoEnhance ? colors.primary : colors.textSecondary} />
                <View style={{ marginLeft: 10 }}>
                  <ThemedText variant="body">Auto-Enhance</ThemedText>
                  <ThemedText variant="caption" color="tertiary">Automatically improve scan quality</ThemedText>
                </View>
              </View>
              <Pressable
                style={[styles.toggleSwitch, { backgroundColor: autoEnhance ? colors.primary : colors.disabled }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setAutoEnhance(!autoEnhance);
                }}
              >
                <View style={[styles.toggleKnob, { backgroundColor: '#FFF', marginLeft: autoEnhance ? 20 : 2 }]} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Document Type */}
        <View style={styles.section}>
          <ThemedText variant="h4" style={styles.sectionTitle}>Document Type</ThemedText>
          <View style={styles.typeGrid}>
            {SCAN_TYPES.map((type) => (
              <Pressable
                key={type.id}
                style={[
                  styles.typeItem,
                  {
                    backgroundColor: selectedType === type.id ? colors.primaryLight : colors.card,
                    borderColor: selectedType === type.id ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedType(type.id);
                }}
              >
                <MaterialCommunityIcons
                  name={type.icon as any}
                  size={24}
                  color={selectedType === type.id ? colors.primary : colors.textSecondary}
                />
                <ThemedText
                  variant="caption"
                  style={{
                    color: selectedType === type.id ? colors.primary : colors.textSecondary,
                    marginTop: 4,
                  }}
                >
                  {type.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Filter Selection */}
        <View style={styles.section}>
          <ThemedText variant="h4" style={styles.sectionTitle}>Filter</ThemedText>
          <View style={styles.filterRow}>
            {(Object.entries(FILTER_LABELS) as [ScanFilter, string][]).map(([key, label]) => (
              <Pressable
                key={key}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: selectedFilter === key ? colors.primary : colors.surfaceSecondary,
                    borderColor: selectedFilter === key ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedFilter(key);
                }}
              >
                <ThemedText
                  variant="caption"
                  style={{ color: selectedFilter === key ? '#FFFFFF' : colors.textSecondary }}
                >
                  {label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Capture Button */}
        <View style={styles.captureSection}>
          <Pressable
            style={[styles.captureButton, { backgroundColor: isCapturing ? colors.disabled : colors.primary }]}
            onPress={handleCapture}
            disabled={isCapturing}
          >
            <MaterialCommunityIcons name="camera" size={28} color="#FFF" />
            <ThemedText variant="button" style={{ color: '#FFF', marginLeft: 10 }}>
              {isCapturing ? 'Processing...' : 'Capture'}
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  cameraContainer: { margin: 16, borderRadius: 16, borderWidth: 2, overflow: 'hidden' },
  viewfinder: {
    height: SCREEN_WIDTH * 0.75,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  capturingOverlay: { alignItems: 'center', justifyContent: 'center' },
  vfTopLeft: { position: 'absolute', top: 16, left: 16, width: 30, height: 30, borderTopWidth: 3, borderLeftWidth: 3, borderColor: '#8B5CF6', borderTopLeftRadius: 8 },
  vfTopRight: { position: 'absolute', top: 16, right: 16, width: 30, height: 30, borderTopWidth: 3, borderRightWidth: 3, borderColor: '#8B5CF6', borderTopRightRadius: 8 },
  vfBottomLeft: { position: 'absolute', bottom: 16, left: 16, width: 30, height: 30, borderBottomWidth: 3, borderLeftWidth: 3, borderColor: '#8B5CF6', borderBottomLeftRadius: 8 },
  vfBottomRight: { position: 'absolute', bottom: 16, right: 16, width: 30, height: 30, borderBottomWidth: 3, borderRightWidth: 3, borderColor: '#8B5CF6', borderBottomRightRadius: 8 },
  pageBadge: { position: 'absolute', top: 12, right: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  cameraTopControls: { position: 'absolute', top: 16, left: 16 },
  topControlBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  controlsSection: { paddingHorizontal: 16, gap: 10 },
  toggleCard: { borderRadius: 12, borderWidth: 1, padding: 14 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  toggleSwitch: { width: 44, height: 24, borderRadius: 12, justifyContent: 'center' },
  toggleKnob: { width: 20, height: 20, borderRadius: 10 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { marginBottom: 12 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeItem: { width: '31%', paddingVertical: 16, paddingHorizontal: 8, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  captureSection: { paddingHorizontal: 16, marginTop: 28 },
  captureButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14 },
});