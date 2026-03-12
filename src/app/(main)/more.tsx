import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/ui/Card';
import { backupService } from '../../services/backupService';
import { useRouter } from 'expo-router';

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

export default function MoreScreen() {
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
    // Placeholder for drive backup logic
    Alert.alert('Drive Backup', 'Google Drive backup feature coming soon.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>More</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.gridContainer}>
          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(main)/customers')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.info + '20' }]}>
              <Ionicons name="people-outline" size={28} color={Colors.info} />
            </View>
            <Text style={styles.gridLabel}>Customers</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(main)/customers')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.secondary + '20' }]}>
              <Ionicons name="business-outline" size={28} color={Colors.secondary} />
            </View>
            <Text style={styles.gridLabel}>Suppliers</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(main)/reports')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.success + '20' }]}>
              <Ionicons name="stats-chart-outline" size={28} color={Colors.success} />
            </View>
            <Text style={styles.gridLabel}>Reports</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(main)/purchase')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.warning + '20' }]}>
              <Ionicons name="bag-handle-outline" size={28} color={Colors.warning} />
            </View>
            <Text style={styles.gridLabel}>Purchases</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(main)/return-sale')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.danger + '20' }]}>
              <Ionicons name="return-down-back-outline" size={28} color={Colors.danger} />
            </View>
            <Text style={styles.gridLabel}>Sale Return</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(main)/return-purchase')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.textMuted + '20' }]}>
              <Ionicons name="return-up-forward-outline" size={28} color={Colors.textMuted} />
            </View>
            <Text style={styles.gridLabel}>Purch Return</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(finance)/cash-drawer')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.primary + '20' }]}>
              <Ionicons name="cash-outline" size={28} color={Colors.primary} />
            </View>
            <Text style={styles.gridLabel}>Cash Box</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => router.push('/(finance)/expenses')}>
            <View style={[styles.gridIcon, { backgroundColor: Colors.danger + '20' }]}>
              <Ionicons name="remove-circle-outline" size={28} color={Colors.danger} />
            </View>
            <Text style={styles.gridLabel}>Expenses</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/(settings)')}>
          <View style={[styles.iconBox, { backgroundColor: Colors.primaryLight }]}>
            <Ionicons name="settings-outline" size={24} color={Colors.primary} />
          </View>
          <View style={styles.settingsInfo}>
            <Text style={styles.settingsTitle}>Settings</Text>
            <Text style={styles.settingsSubtitle}>General, Printers, Users</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textMuted} />
        </TouchableOpacity>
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
    paddingTop: 60,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
  },
  headerTitle: {
    fontSize: Typography['3xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  gridItem: {
    width: '31%',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  gridIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  gridLabel: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  settingsInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  settingsTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  settingsSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: 2,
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
    marginLeft: 70, // Align with text
  },
  version: {
    textAlign: 'center',
    color: Colors.textMuted,
    marginTop: Spacing.xl,
    marginBottom: 100,
  },
});
