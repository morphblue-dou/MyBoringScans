import React from 'react';
import { View, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../hooks/useTheme';
import { useThemeStore } from '../../stores/themeStore';
import { useScanStore } from '../../stores/scanStore';
import { ThemedText, ThemedView } from '../../components';

type ThemeMode = 'light' | 'dark' | 'system';

interface SettingsSection {
  title: string;
  items: SettingsItem[];
}

interface SettingsItem {
  icon: string;
  label: string;
  subtitle?: string;
  right?: string;
  onPress?: () => void;
  danger?: boolean;
}

export default function SettingsScreen() {
  const { colors, isDark } = useAppTheme();
  const { mode, setMode } = useThemeStore();
  const { documents } = useScanStore();

  const themeModes: { key: ThemeMode; label: string; icon: string }[] = [
    { key: 'light', label: 'Light', icon: 'white-balance-sunny' },
    { key: 'dark', label: 'Dark', icon: 'moon-waning-crescent' },
    { key: 'system', label: 'System', icon: 'theme-light-dark' },
  ];

  const sections: SettingsSection[] = [
    {
      title: 'Appearance',
      items: [
        {
          icon: 'palette-outline',
          label: 'Theme',
          subtitle: `Current: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`,
          right: mode,
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            const nextMode: ThemeMode = mode === 'light' ? 'dark' : mode === 'dark' ? 'system' : 'light';
            setMode(nextMode);
          },
        },
      ],
    },
    {
      title: 'Data',
      items: [
        {
          icon: 'database-outline',
          label: 'Total Documents',
          subtitle: `${documents.length} document${documents.length !== 1 ? 's' : ''} stored`,
          onPress: () => {},
        },
        {
          icon: 'delete-sweep-outline',
          label: 'Clear All Data',
          subtitle: 'Remove all documents and reset app',
          danger: true,
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert(
              'Clear All Data',
              'This will permanently delete all your documents. This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete All',
                  style: 'destructive',
                  onPress: () => {
                    // Reset store
                    const store = useScanStore.getState();
                    store.documents.forEach(doc => store.deleteDocument(doc.id));
                  },
                },
              ]
            );
          },
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: 'information-outline',
          label: 'MyBoringScans',
          subtitle: 'Version 1.0.0',
          onPress: () => {},
        },
        {
          icon: 'github',
          label: 'Open Source',
          subtitle: 'Built with Expo, Zustand, and love',
          onPress: () => {},
        },
        {
          icon: 'license',
          label: 'Licenses',
          subtitle: 'View open source licenses',
          onPress: () => {},
        },
      ],
    },
  ];

  const renderThemeSelector = () => (
    <View style={[styles.themeSelector, { backgroundColor: colors.surfaceSecondary }]}>
      {themeModes.map((tm) => (
        <Pressable
          key={tm.key}
          style={[
            styles.themeOption,
            {
              backgroundColor: mode === tm.key ? colors.primary : 'transparent',
              borderColor: mode === tm.key ? colors.primary : 'transparent',
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setMode(tm.key);
          }}
        >
          <MaterialCommunityIcons
            name={tm.icon as any}
            size={18}
            color={mode === tm.key ? '#FFFFFF' : colors.textSecondary}
          />
          <ThemedText
            variant="caption"
            style={{
              color: mode === tm.key ? '#FFFFFF' : colors.textSecondary,
              marginLeft: 4,
            }}
          >
            {tm.label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );

  return (
    <ThemedView variant="background" style={styles.container}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="h1">Settings</ThemedText>
        <ThemedText variant="bodySmall" color="secondary" style={styles.subtitle}>
          Customize your experience
        </ThemedText>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Theme Selector */}
        <View style={styles.themeSection}>
          <ThemedText variant="h4" style={styles.sectionLabel}>Theme</ThemedText>
          {renderThemeSelector()}
        </View>

        {/* Settings Sections */}
        {sections.map((section, sIdx) => (
          <View key={sIdx} style={styles.section}>
            <ThemedText variant="caption" color="secondary" style={styles.sectionTitle}>
              {section.title.toUpperCase()}
            </ThemedText>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.items.map((item, iIdx) => (
                <Pressable
                  key={iIdx}
                  style={[
                    styles.settingItem,
                    { borderBottomColor: colors.border },
                    iIdx === section.items.length - 1 ? styles.lastItem : null,
                  ]}
                  onPress={item.onPress}
                >
                  <View style={[styles.settingIcon, { backgroundColor: (item.danger ? colors.danger : colors.primary) + '20' }]}>
                    <MaterialCommunityIcons
                      name={item.icon as any}
                      size={20}
                      color={item.danger ? colors.danger : colors.primary}
                    />
                  </View>
                  <View style={styles.settingContent}>
                    <ThemedText
                      variant="body"
                      style={{ color: item.danger ? colors.danger : undefined }}
                    >
                      {item.label}
                    </ThemedText>
                    {item.subtitle && (
                      <ThemedText variant="caption" color="tertiary">{item.subtitle}</ThemedText>
                    )}
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textTertiary} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <ThemedText variant="caption" color="tertiary" style={styles.footerText}>
            MyBoringScans v1.0.0
          </ThemedText>
          <ThemedText variant="caption" color="tertiary" style={styles.footerText}>
            Made with 💜 using Expo
          </ThemedText>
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
  themeSection: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 8 },
  sectionLabel: { marginBottom: 10 },
  themeSelector: { flexDirection: 'row', borderRadius: 12, padding: 4, gap: 4 },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { marginBottom: 8 },
  sectionCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  lastItem: { borderBottomWidth: 0 },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: { flex: 1 },
  footer: { alignItems: 'center', marginTop: 32, paddingTop: 16 },
  footerText: { textAlign: 'center', marginTop: 2 },
});