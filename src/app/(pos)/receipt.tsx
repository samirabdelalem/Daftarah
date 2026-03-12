import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Card } from '../../components/ui/Card';

export default function ReceiptScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { invoiceNo, total, change, items, returnUrl } = params;

  const parsedItems = items ? JSON.parse(items as string) : [];

  const handlePrint = () => {
    // Call print service
    console.log('Printing invoice:', invoiceNo);
  };

  const handleDone = () => {
    router.replace((returnUrl as string) || '/(main)/pos');
  };

  return (
    <View style={styles.container}>
      <View style={styles.successHeader}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        <Text style={styles.successTitle}>Payment Successful!</Text>
        <Text style={styles.changeText}>Change: ${Number(change || 0).toFixed(2)}</Text>
      </View>

      <Card style={styles.receiptCard} variant="elevated">
        <View style={styles.receiptHeader}>
          <Text style={styles.storeName}>My Store</Text>
          <Text style={styles.receiptInfo}>#{invoiceNo}</Text>
          <Text style={styles.receiptInfo}>{new Date().toLocaleString()}</Text>
        </View>

        <View style={styles.divider} />

        <ScrollView style={styles.itemsList}>
          {parsedItems.map((item: any, index: number) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.qty}x {item.product.name}</Text>
              <Text style={styles.itemPrice}>${(item.product.price * item.qty).toFixed(2)}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.totalValue}>${Number(total || 0).toFixed(2)}</Text>
        </View>
      </Card>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
          <Ionicons name="print-outline" size={24} color={Colors.primary} />
          <Text style={styles.printText}>Print Receipt</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
          <Text style={styles.doneText}>New Sale</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  successTitle: {
    fontSize: Typography['2xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  changeText: {
    fontSize: Typography.xl,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  receiptCard: {
    width: '100%',
    maxWidth: 400,
    padding: Spacing.xl,
    backgroundColor: '#FFF',
    borderRadius: Radius.lg,
    borderTopWidth: 10,
    borderTopColor: Colors.primary,
    maxHeight: 500,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  storeName: {
    fontSize: Typography.lg,
    fontWeight: '700',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  receiptInfo: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemsList: {
    maxHeight: 200,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  itemName: {
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    flex: 1,
  },
  itemPrice: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  totalLabel: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: Typography.xl,
    fontWeight: '800',
    color: Colors.primary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  printButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  printText: {
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
  doneButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  doneText: {
    color: '#FFF',
    fontWeight: '700',
    marginRight: Spacing.sm,
  },
});
