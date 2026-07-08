import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Alert, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../hooks/useTheme';
import { useScanStore } from '../../stores/scanStore';
import { ThemedText, ThemedView } from '../../components';
import { FILTER_LABELS, ScanFilter } from '../../types';

const SCREEN_WIDTH = Dimensions.get('window').width;

const MOCK_SCAN_IMAGES: Array<{ icon: React.ComponentProps<typeof MaterialCommunityIcons>['name']; label: string }> = [
  { icon: 'file-document', label: 'Document' },
  { icon: 'receipt', label: 'Receipt' },
  { icon: 'card-account-details', label: 'ID Card' },
  { icon: 'note-text', label: 'Note' },
];

export default function ScanScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { addDocument } = useScanStore();
  const [selectedFilter, setSelectedFilter] = useState<ScanFilter>('enhanced');
  const [selectedType, setSelectedType] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [flashOn, setFlashOn] = useState(false);

  const handleCapture = () => {
    setIsScanning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Simulate scanning process
    setTimeout(() => {
      setIsScanning(false);

      const mockTitles = ['Scanned Document', 'Receipt Scan', 'ID Card Copy', 'Quick Note', 'Photo Scan'];
      const mockFolders = ['documents', 'receipts', 'id-cards', 'notes', 'photos'];
      const mockTags = [
        ['document', 'scan'],
        ['receipt', 'payment'],
        ['id-card', 'personal'],
        ['note', 'quick'],
        ['photo', 'image'],
      ];

      const randomIdx = Math.floor(Math.random() * mockTitles.length);
      addDocument({
        title: mockTitles[randomIdx],
        ocrText: `Scanned on ${new Date().toLocaleDateString()}\n\nThis is simulated OCR text from a scanned document.\nThe document was processed with the ${FILTER_LABELS[selectedFilter]} filter.\n\nContent area: Lorem ipsum dolor sit amet, consectetur adipiscing elit.`,
        pages: [`mock://scan_${Date.now()}.jpg`],
        folder: mockFolders[randomIdx],
        tags: mockTags[randomIdx],
        filter: selectedFilter,
        isFavorite: false,
      });

      Alert.alert(
        'Scan Complete',
        'Document has been scanned and saved. OCR text has been extracted.',
        [
          { text: 'View', onPress: () => router.push('/(tabs)' as any) },
          { text: 'Scan Another', style: 'default' },
        ]
      );
    }, 1500);
  };

  const handleImportFromGallery = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    addDocument({
      title: 'Imported Photo',
      ocrText: `Imported on ${new Date().toLocaleDateString()}\n\nText extracted from imported image.\nProcessed with ${FILTER_LABELS[selectedFilter]} filter.`,
      pages: [`mock://import_${Date.now()}.jpg`],
      folder: 'photos',
      tags: ['photo', 'imported'],
      filter: selectedFilter,
      isFavorite: false,
    });

    Alert.alert('Imported', 'Image has been imported and processed.');
  };

  return (
    <ThemedView variant="background" style={styles.container}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="h1">Scan</ThemedText>
        <ThemedText variant="bodySmall" color="secondary" style={styles.subtitle}>
          Capture or import documents
        </ThemedText>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Camera Preview Area */}
        <View style={[styles.cameraPreview, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
          {isScanning ? (
            <View style={styles.scanningOverlay}>
              <MaterialCommunityIcons name="scan-helper" size={48} color={colors.primary} />
              <ThemedText variant="h4" color="accent" style={styles.scanningText}>Scanning...</ThemedText>
            </View>
          ) : (
            <View style={styles.cameraPlaceholder}>
              <MaterialCommunityIcons name={MOCK_SCAN_IMAGES[selectedType].icon} size={64} color={colors.primary} />
              <ThemedText variant="body" color="secondary" style={{ marginTop: 12 }}>
                {MOCK_SCAN_IMAGES[selectedType].label} Preview
              </ThemedText>
              <ThemedText variant="caption" color="tertiary" style={{ marginTop: 4 }}>
                Camera simulation mode
              </ThemedText>
            </View>
          )}

          {/* Scan Frame Overlay */}
          {!isScanning && (
            <View style={styles.scanFrame}>
              <View style={[styles.scanCorner, styles.topLeft, { borderColor: colors.primary }]} />
              <View style={[styles.scanCorner, styles.topRight, { borderColor: colors.primary }]} />
              <View style={[styles.scanCorner, styles.bottomLeft, { borderColor: colors.primary }]} />
              <View style={[styles.scanCorner, styles.bottomRight, { borderColor: colors.primary }]} />
            </View>
          )}

          {/* Flash & Controls */}
          <View style={styles.cameraControls}>
            <Pressable
              style={[styles.controlButton, { backgroundColor: flashOn ? colors.primary : colors.card }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setFlashOn(!flashOn);
              }}
            >
              <MaterialCommunityIcons name={flashOn ? 'flash' : 'flash-off'} size={20} color={flashOn ? '#FFF' : colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Scan Type Selector */}
        <View style={styles.typeSection}>
          <ThemedText variant="h4" style={styles.sectionTitle}>Document Type</ThemedText>
          <View style={styles.typeGrid}>
            {MOCK_SCAN_IMAGES.map((type, idx) => (
              <Pressable
                key={idx}
                style={[
                  styles.typeItem,
                  {
                    backgroundColor: selectedType === idx ? colors.primaryLight : colors.card,
                    borderColor: selectedType === idx ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedType(idx);
                }}
              >
                <MaterialCommunityIcons
                  name={type.icon as any}
                  size={24}
                  color={selectedType === idx ? colors.primary : colors.textSecondary}
                />
                <ThemedText
                  variant="caption"
                  style={{
                    color: selectedType === idx ? colors.primary : colors.textSecondary,
                    marginTop: 4,
                  }}
                >
                  {type.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Filter Selector */}
        <View style={styles.filterSection}>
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

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <Pressable
            style={[styles.captureButton, { backgroundColor: isScanning ? colors.disabled : colors.primary }]}
            onPress={handleCapture}
            disabled={isScanning}
          >
            <MaterialCommunityIcons name="camera" size={28} color="#FFFFFF" />
            <ThemedText variant="button" style={{ color: '#FFFFFF', marginLeft: 8 }}>
              {isScanning ? 'Scanning...' : 'Capture'}
            </ThemedText>
          </Pressable>

          <Pressable
            style={[styles.importButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleImportFromGallery}
          >
            <MaterialCommunityIcons name="image-multiple" size={20} color={colors.primary} />
            <ThemedText variant="button" color="accent" style={{ marginLeft: 8 }}>
              Import from Gallery
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1 },
  subtitle: { marginTop: 4 },
  scrollContent: { paddingBottom: 32 },
  cameraPreview: {
    height: SCREEN_WIDTH * 0.75,
    margin: 16,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  cameraPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  scanningOverlay: { alignItems: 'center', justifyContent: 'center' },
  scanningText: { marginTop: 12 },
  scanFrame: { position: 'absolute', top: 20, left: 20, right: 20, bottom: 20 },
  scanCorner: { position: 'absolute', width: 24, height: 24, borderWidth: 3 },
  topLeft: { top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 8 },
  topRight: { top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 8 },
  bottomLeft: { bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 8 },
  bottomRight: { bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 8 },
  cameraControls: { position: 'absolute', top: 12, right: 12 },
  controlButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  typeSection: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { marginBottom: 12 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeItem: {
    width: '47%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterSection: { paddingHorizontal: 16, marginBottom: 24 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  actionSection: { paddingHorizontal: 16, gap: 12 },
  captureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
  },
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
});