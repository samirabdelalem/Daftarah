import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/Card';
import { backupService } from '../../services/backupService';

interface SettingItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  color?: string;
}

const SettingItem = ({ icon, title, subtitle, onPress, color = Colors.primary }: SettingItemProps) => (
  <TouchableOpacity style={styles.item} onPress={onPress}>
    <View style={[styles.iconBox, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <View style={styles.itemContent}>
      <Text style={styles.itemTitle}>{title}</Text>
      {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
    </View>
    <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
  </TouchableOpacity>
);

export default function SettingsIndexScreen() {
  const router = useRouter();

  const handleBackup = async () => {
    try {
      const result = await backupService.createLocalBackup();
      if (Platform.OS !== 'web') {
        Alert.alert(
          'Backup Created', 
          'Your data has been backed up successfully.',
          [
            { text: 'Share', onPress: () => backupService.shareBackup(result) },
            { text: 'OK' }
          ]
        );
      }
    } catch (e) {
      Alert.alert('Error', 'Backup failed.');
    }
  };

  const handleDriveBackup = async () => {
    Alert.alert('Drive Backup', 'Google Drive backup feature coming soon.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>General</Text>
        <Card style={styles.card} variant="elevated" padding={0}>
          <SettingItem icon="settings-outline" title="General Settings" subtitle="Store Info, Currency, Timezone" onPress={() => router.push('/(settings)/general')} />
          <View style={styles.divider} />
          <SettingItem icon="storefront-outline" title="Business Info" subtitle="Name, Logo, Tax ID" onPress={() => {}} />
          <View style={styles.divider} />
          <SettingItem icon="print-outline" title="Printers" subtitle="Bluetooth, WiFi, A4" onPress={() => {}} color={Colors.info} />
          <View style={styles.divider} />
          <SettingItem icon="people-outline" title="Users & Permissions" subtitle="Manage staff access" onPress={() => {}} color={Colors.warning} />
        </Card>

        <Text style={styles.sectionTitle}>Data & Backup</Text>
        <Card style={styles.card} variant="elevated" padding={0}>
          <SettingItem icon="cloud-upload-outline" title="Backup to Google Drive" subtitle="Last backup: Never" onPress={handleDriveBackup} color={Colors.success} />
          <View style={styles.divider} />
          <SettingItem icon="save-outline" title="Local Backup" subtitle="Export data to file" onPress={handleBackup} color={Colors.primary} />
          <View style={styles.divider} />
          <SettingItem icon="refresh-outline" title="Restore Data" subtitle="Import from backup file" onPress={() => {}} color={Colors.danger} />
        </Card>
        <Text style={styles.sectionTitle}>App</Text>
        <Card style={styles.card} variant="elevated" padding={0}>
          <SettingItem icon="color-palette-outline" title="Appearance" subtitle="Light Mode" onPress={() => {}} />
          <View style={styles.divider} />
          <SettingItem icon="language-outline" title="Language" subtitle="English" onPress={() => {}} />
          <View style={styles.divider} />
          <SettingItem icon="information-circle-outline" title="About" subtitle="Version 1.0.0" onPress={() => {}} />
          <View style={styles.divider} />
          <SettingItem icon="log-out-outline" title="Sign Out" onPress={() => {}} color={Colors.danger} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: 50,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.surface,
  },
  headerTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    marginTop: Spacing.sm,
  },
  card: {
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  itemSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 70, 
  },
});
