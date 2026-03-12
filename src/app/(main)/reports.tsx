import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/ui/Card';
import { database } from '../../database';
import { withDatabase } from '@nozbe/watermelondb/DatabaseProvider';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';

const StatCard = ({ title, value, icon, color, subtitle }: { title: string, value: string, icon: any, color: string, subtitle?: string }) => (
  <Card style={styles.statCard} variant="elevated">
    <View style={[styles.iconBox, { backgroundColor: `${color}20` }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View style={styles.statContent}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  </Card>
);

const ReportsScreen = ({ dailySales }: { dailySales: any[] }) => {
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const totalRevenue = dailySales
    .filter(s => s.status === 'paid')
    .reduce((sum, s) => sum + s.total, 0);
  
  const totalOrders = dailySales.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>
        <Text style={styles.date}>{new Date().toDateString()}</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Today's Overview</Text>
        
        <View style={styles.statsGrid}>
          <StatCard 
            title="Total Sales" 
            value={`$${totalRevenue.toFixed(2)}`} 
            icon="cash-outline" 
            color={Colors.success} 
          />
          <StatCard 
            title="Orders" 
            value={totalOrders.toString()} 
            icon="receipt-outline" 
            color={Colors.primary} 
          />
        </View>

        <View style={styles.chartPlaceholder}>
            <Ionicons name="bar-chart-outline" size={64} color={Colors.textMuted} />
            <Text style={styles.chartText}>More charts coming soon...</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const enhance = withObservables([], () => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  
  const salesQuery = database.get('invoices')
    .query(
      Q.where('created_at', Q.gte(startOfDay.getTime())),
      Q.sortBy('created_at', Q.desc)
    );

  return {
    dailySales: salesQuery.observe(),
  };
});

export default enhance(ReportsScreen);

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
  date: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statContent: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statTitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statSubtitle: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  chartPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  chartText: {
    color: Colors.textMuted,
    marginTop: Spacing.md,
    fontSize: Typography.base,
  },
});
