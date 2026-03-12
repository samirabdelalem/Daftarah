import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, Typography, Radius } from '../../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { database } from '../../../database';
import { Card } from '../../../components/ui/Card';
import { Q } from '@nozbe/watermelondb';

export default function CustomerDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<any>(null);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const foundCustomer = await database.get('customers').find(id as string);
        setCustomer(foundCustomer);

        // Fetch recent invoices
        const invoices = await database.get('invoices')
          .query(
            Q.where('customer_id', id as string),
            Q.sortBy('created_at', Q.desc),
            Q.take(5)
          )
          .fetch();
        setRecentInvoices(invoices);
        setLoading(false);
      } catch (error) {
        Alert.alert('Error', 'Customer not found');
        router.back();
      }
    };
    loadData();
  }, [id]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Customer',
      'Are you sure you want to delete this customer? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await database.write(async () => {
                await customer.markAsDeleted();
              });
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete customer');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Customer Details</Text>
        <TouchableOpacity onPress={() => {/* TODO: Edit Customer */}}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Profile Card */}
        <Card style={styles.profileCard} variant="elevated">
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{customer.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.name}>{customer.name}</Text>
              <Text style={styles.type}>{customer.type.toUpperCase()}</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{customer.phone}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Balance</Text>
              <Text style={[styles.infoValue, customer.balance > 0 && { color: Colors.danger }]}>
                ${customer.balance.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Tax Number</Text>
              <Text style={styles.infoValue}>{customer.taxNumber || '-'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Points</Text>
              <Text style={styles.infoValue}>{customer.loyaltyPoints || 0}</Text>
            </View>
          </View>
        </Card>

        {/* Recent Activity */}
        <Text style={styles.sectionTitle}>Recent Invoices</Text>
        <Card style={styles.listCard} variant="flat">
          {recentInvoices.length === 0 ? (
            <Text style={styles.emptyText}>No recent transactions.</Text>
          ) : (
            recentInvoices.map((inv: any) => (
              <TouchableOpacity key={inv.id} style={styles.invoiceItem}>
                <View>
                  <Text style={styles.invoiceNo}>#{inv.invoiceNo}</Text>
                  <Text style={styles.invoiceDate}>
                    {new Date(inv.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.invoiceRight}>
                  <Text style={styles.invoiceAmount}>${inv.total.toFixed(2)}</Text>
                  <Text style={[
                    styles.invoiceStatus, 
                    { color: inv.status === 'paid' ? Colors.success : Colors.warning }
                  ]}>
                    {inv.status.toUpperCase()}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </Card>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={20} color={Colors.danger} />
          <Text style={styles.deleteText}>Delete Customer</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: 50,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  editText: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.primary,
  },
  content: {
    padding: Spacing.lg,
  },
  profileCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: Typography['2xl'],
    fontWeight: '700',
    color: Colors.primary,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  type: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  listCard: {
    padding: 0,
  },
  invoiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  invoiceNo: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  invoiceDate: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  invoiceRight: {
    alignItems: 'flex-end',
  },
  invoiceAmount: {
    fontSize: Typography.base,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  invoiceStatus: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  emptyText: {
    padding: Spacing.lg,
    textAlign: 'center',
    color: Colors.textMuted,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    marginBottom: 50,
    padding: Spacing.md,
    backgroundColor: '#FFE5E5',
    borderRadius: Radius.lg,
  },
  deleteText: {
    color: Colors.danger,
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
});
