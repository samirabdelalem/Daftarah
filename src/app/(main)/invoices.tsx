import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { database } from '../../database';
import { withDatabase } from '@nozbe/watermelondb/DatabaseProvider';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { Card } from '../../components/ui/Card';

// Component for return modal
const ReturnModal = ({ visible, onClose, invoice, onConfirm }: { visible: boolean, onClose: () => void, invoice: any, onConfirm: (inv: any, reason: string) => void }) => {
  const [reason, setReason] = useState('');

  if (!invoice) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Return Invoice #{invoice.invoiceNo}</Text>
          <Text style={styles.modalSubtitle}>Are you sure you want to refund this order?</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Reason for return (optional)"
            value={reason}
            onChangeText={setReason}
            multiline
          />

          <View style={styles.modalActions}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.confirmButton]} 
              onPress={() => onConfirm(invoice, reason)}
            >
              <Text style={styles.confirmText}>Confirm Refund</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const InvoiceItem = ({ invoice, onPress, onLongPress }: { invoice: any, onPress: () => void, onLongPress: () => void }) => (
  <TouchableOpacity style={styles.invoiceItem} onPress={onPress} onLongPress={onLongPress}>
    <View style={styles.invoiceIcon}>
      <Ionicons 
        name={
          invoice.type === 'sale' ? 'cart-outline' : 
          invoice.type === 'purchase' ? 'bag-handle-outline' : 
          invoice.type === 'return_sale' ? 'return-down-back-outline' :
          'return-up-forward-outline'
        } 
        size={24} 
        color={
          invoice.status === 'paid' ? Colors.success : 
          invoice.status === 'returned' ? Colors.danger : Colors.warning
        } 
      />
    </View>
    <View style={styles.invoiceInfo}>
      <Text style={styles.invoiceNo}>{invoice.invoiceNo}</Text>
      <Text style={styles.invoiceDate}>
        {new Date(invoice.createdAt).toLocaleDateString()} • {new Date(invoice.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
      <Text style={styles.invoiceType}>
        {invoice.type.toUpperCase()} • {invoice.status.toUpperCase()}
      </Text>
    </View>
    <View style={styles.amountContainer}>
      <Text style={styles.amountText}>${invoice.total.toFixed(2)}</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
  </TouchableOpacity>
);

const InvoicesScreen = ({ invoices }: { invoices: any[] }) => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState((params.tab as string) || 'all'); // all, sale, purchase, return_sale, return_purchase
  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // Update activeTab if params change (e.g. deep link or navigation)
  React.useEffect(() => {
    if (params.tab) {
      setActiveTab(params.tab as string);
    }
  }, [params.tab]);

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'sale', label: 'Sales' },
    { id: 'purchase', label: 'Purchases' },
    { id: 'return_sale', label: 'Returns (S)' },
    { id: 'return_purchase', label: 'Returns (P)' },
  ];

  const filteredInvoices = invoices.filter(inv => {
    // 1. Filter by Tab
    let typeMatch = true;
    if (activeTab === 'sale') typeMatch = inv.type === 'sale';
    if (activeTab === 'purchase') typeMatch = inv.type === 'purchase';
    if (activeTab === 'return_sale') typeMatch = inv.type === 'return_sale' || (inv.type === 'sale' && inv.status === 'returned');
    if (activeTab === 'return_purchase') typeMatch = inv.type === 'return_purchase';

    // 2. Filter by Search
    const searchMatch = inv.invoiceNo.toLowerCase().includes(search.toLowerCase());

    return typeMatch && searchMatch;
  });

  const handleReturn = async (invoice: any, reason: string) => {
    try {
      await database.write(async () => {
        // 1. Mark Invoice as Returned
        await invoice.update((inv: any) => {
          inv.status = 'returned';
          inv.notes = reason ? `${inv.notes || ''} [Returned: ${reason}]` : inv.notes;
        });

        // 2. Reverse Stock (Fetch items and reverse qty based on type)
        const items = await invoice.invoiceItems.fetch();
        for (const item of items) {
           try {
             const prodRecord = await database.get('products').find(item.productId);
             await prodRecord.update((p: any) => {
               if (invoice.type === 'sale') {
                   p.stockQty += item.qty; // Sale return -> Add to stock
               } else if (invoice.type === 'purchase') {
                   p.stockQty -= item.qty; // Purchase return -> Remove from stock
               }
             });
           } catch (e) {
             console.warn('Product not found for stock reversal');
           }
        }
      });
      
      Alert.alert('Success', 'Invoice refunded and stock restored.');
      setSelectedInvoice(null);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to process return.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Invoices</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search invoice number..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.tabsContainer}>
        <FlatList
          horizontal
          data={tabs}
          keyExtractor={item => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.tab, activeTab === item.id && styles.activeTab]}
              onPress={() => setActiveTab(item.id)}
            >
              <Text style={[styles.tabText, activeTab === item.id && styles.activeTabText]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={filteredInvoices}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <InvoiceItem 
            invoice={item} 
            onPress={() => router.push({ pathname: '/(pos)/receipt', params: { invoiceNo: item.invoiceNo } })} 
            onLongPress={() => {
              if (item.status === 'paid' && (item.type === 'sale' || item.type === 'purchase')) {
                setSelectedInvoice(item);
              }
            }}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No invoices found.</Text>
          </View>
        }
      />

      <ReturnModal 
        visible={!!selectedInvoice} 
        invoice={selectedInvoice} 
        onClose={() => setSelectedInvoice(null)}
        onConfirm={handleReturn}
      />
    </View>
  );
};

const enhance = withObservables([], () => ({
  invoices: database.get('invoices').query(
    Q.sortBy('created_at', Q.desc)
  ).observe(),
}));

export default enhance(InvoicesScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography['3xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    paddingHorizontal: Spacing.md,
    height: 50,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.fontFamily,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  tabsContainer: {
    marginBottom: Spacing.md,
  },
  tabsContent: {
    paddingHorizontal: Spacing.lg,
  },
  tab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeTab: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: '#FFF',
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  invoiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  invoiceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  invoiceInfo: {
    flex: 1,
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
  invoiceType: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
    marginRight: Spacing.sm,
  },
  amountText: {
    fontSize: Typography.base,
    fontWeight: '700',
    color: Colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: Typography.lg,
    color: Colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  modalSubtitle: {
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: Spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    marginLeft: Spacing.md,
  },
  cancelButton: {
    backgroundColor: Colors.surface,
  },
  confirmButton: {
    backgroundColor: Colors.danger,
  },
  cancelText: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  confirmText: {
    color: '#FFF',
    fontWeight: '600',
  },
});
