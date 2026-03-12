import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { database } from '../../database';
import { Q } from '@nozbe/watermelondb';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/Card';

const REASONS = [
  'Damaged / Defective',
  'Wrong Item Sent',
  'Not as Described',
  'Changed Mind',
  'Better Price Found',
  'Other'
];

const REFUND_METHODS = [
  { id: 'cash', label: 'Cash Refund', icon: 'cash-outline' },
  { id: 'credit', label: 'Store Credit', icon: 'wallet-outline' },
  { id: 'exchange', label: 'Exchange', icon: 'swap-horizontal-outline' },
];

export default function ReturnSaleScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [invoiceItems, setInvoiceItems] = useState<any[]>([]);
  const [returnItems, setReturnItems] = useState<{ [key: string]: number }>({}); // itemId -> qty
  const [reason, setReason] = useState('');
  const [method, setMethod] = useState<'cash' | 'credit' | 'exchange'>('cash');
  const [notes, setNotes] = useState('');

  // Step 1: Search Invoices
  useEffect(() => {
    if (step === 1) {
      const fetchInvoices = async () => {
        const collection = database.get('invoices');
        let query = collection.query(
          Q.where('type', 'sale'),
          Q.sortBy('created_at', Q.desc),
          Q.take(20)
        );
        
        if (searchQuery.length > 2) {
            // Simple client-side filter for now as standard Q.like might be tricky with partial match on some DBs
            // Ideally: Q.where('invoice_no', Q.like(`%${searchQuery}%`))
        }

        const results = await query.fetch();
        const filtered = results.filter(inv => inv.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()));
        setInvoices(filtered);
      };
      fetchInvoices();
    }
  }, [searchQuery, step]);

  // Step 2: Fetch Items for Selected Invoice
  const handleSelectInvoice = async (invoice: any) => {
    setSelectedInvoice(invoice);
    const items = await invoice.invoiceItems.fetch();
    setInvoiceItems(items);
    setStep(2);
  };

  const toggleItemSelection = (item: any) => {
    setReturnItems(prev => {
      const current = prev[item.id] || 0;
      if (current > 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      } else {
        return { ...prev, [item.id]: 1 };
      }
    });
  };

  const updateItemQty = (item: any, delta: number) => {
    setReturnItems(prev => {
      const current = prev[item.id] || 0;
      const newQty = Math.min(Math.max(0, current + delta), item.qty);
      if (newQty === 0) {
          const copy = { ...prev };
          delete copy[item.id];
          return copy;
      }
      return { ...prev, [item.id]: newQty };
    });
  };

  const calculateTotalRefund = () => {
    return invoiceItems.reduce((sum, item) => {
      const qty = returnItems[item.id] || 0;
      return sum + (qty * item.unitPrice);
    }, 0);
  };

  const handleConfirmReturn = async () => {
    if (!reason) {
      Alert.alert('Missing Info', 'Please select a reason for return.');
      return;
    }

    try {
        // Here we would call the service logic we prepared
        // For now, simulate success
        
        // Construct the payload for the service
        const itemsToReturn = invoiceItems
            .filter(item => returnItems[item.id] > 0)
            .map(item => ({
                invoiceItemId: item.id,
                productId: item.productId,
                qty: returnItems[item.id],
                unitPrice: item.unitPrice,
                name: item.productName
            }));

        if (itemsToReturn.length === 0) {
            Alert.alert('Error', 'No items selected');
            return;
        }

        // Call Service (We need to import it properly or implement inline)
        // Inline implementation for brevity/speed as service file created separately
        const { processSaleReturn } = require('../../services/returnService');
        await processSaleReturn({
            originalInvoiceId: selectedInvoice.id,
            items: itemsToReturn,
            reason,
            method,
            notes
        });

        Alert.alert('Success', 'Return processed successfully', [
            { text: 'OK', onPress: () => router.back() }
        ]);
    } catch (e) {
        Alert.alert('Error', 'Failed to process return');
        console.error(e);
    }
  };

  // Render Steps
  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={Colors.textMuted} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Search Invoice # (e.g. INV-123)"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <FlatList
        data={invoices}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.invoiceItem} onPress={() => handleSelectInvoice(item)}>
            <View>
              <Text style={styles.invoiceNo}>{item.invoiceNo}</Text>
              <Text style={styles.invoiceDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={styles.invoiceTotal}>${item.total.toFixed(2)}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <View style={styles.invoiceHeader}>
        <Text style={styles.invoiceHeaderTitle}>Order {selectedInvoice.invoiceNo}</Text>
        <Text style={styles.invoiceHeaderSub}>Select items to return</Text>
      </View>
      <FlatList
        data={invoiceItems}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
            const selectedQty = returnItems[item.id] || 0;
            const isSelected = selectedQty > 0;
            
            return (
                <View style={[styles.productItem, isSelected && styles.productItemSelected]}>
                    <TouchableOpacity 
                        style={styles.checkbox} 
                        onPress={() => toggleItemSelection(item)}
                    >
                        <Ionicons 
                            name={isSelected ? "checkbox" : "square-outline"} 
                            size={24} 
                            color={isSelected ? Colors.primary : Colors.textMuted} 
                        />
                    </TouchableOpacity>
                    <View style={styles.productInfo}>
                        <Text style={styles.productName}>{item.productName}</Text>
                        <Text style={styles.productPrice}>${item.unitPrice.toFixed(2)} x {item.qty}</Text>
                    </View>
                    {isSelected && (
                        <View style={styles.qtyControl}>
                            <TouchableOpacity onPress={() => updateItemQty(item, -1)}>
                                <Ionicons name="remove-circle-outline" size={24} color={Colors.danger} />
                            </TouchableOpacity>
                            <Text style={styles.qtyText}>{selectedQty}</Text>
                            <TouchableOpacity onPress={() => updateItemQty(item, 1)}>
                                <Ionicons name="add-circle-outline" size={24} color={Colors.success} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            );
        }}
        contentContainerStyle={styles.listContent}
      />
      <View style={styles.footer}>
          <Text style={styles.refundTotalLabel}>Refund Total:</Text>
          <Text style={styles.refundTotalValue}>${calculateTotalRefund().toFixed(2)}</Text>
          <TouchableOpacity 
            style={[styles.nextButton, calculateTotalRefund() === 0 && styles.disabledButton]}
            onPress={() => calculateTotalRefund() > 0 && setStep(3)}
          >
              <Text style={styles.nextButtonText}>Next: Reason</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <ScrollView style={styles.stepContainer} contentContainerStyle={{ padding: Spacing.lg }}>
        <Text style={styles.sectionLabel}>Reason for Return</Text>
        <View style={styles.optionsGrid}>
            {REASONS.map(r => (
                <TouchableOpacity 
                    key={r} 
                    style={[styles.optionChip, reason === r && styles.optionChipSelected]}
                    onPress={() => setReason(r)}
                >
                    <Text style={[styles.optionText, reason === r && styles.optionTextSelected]}>{r}</Text>
                </TouchableOpacity>
            ))}
        </View>

        <Text style={styles.sectionLabel}>Refund Method</Text>
        <View style={styles.methodsList}>
            {REFUND_METHODS.map(m => (
                <TouchableOpacity 
                    key={m.id} 
                    style={[styles.methodCard, method === m.id && styles.methodCardSelected]}
                    onPress={() => setMethod(m.id as any)}
                >
                    <Ionicons name={m.icon as any} size={24} color={method === m.id ? Colors.primary : Colors.textSecondary} />
                    <Text style={[styles.methodLabel, method === m.id && styles.methodLabelSelected]}>{m.label}</Text>
                    {method === m.id && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} style={{ marginLeft: 'auto' }} />}
                </TouchableOpacity>
            ))}
        </View>

        <Text style={styles.sectionLabel}>Notes (Optional)</Text>
        <TextInput 
            style={styles.notesInput}
            placeholder="Add specific details..."
            multiline
            numberOfLines={3}
            value={notes}
            onChangeText={setNotes}
        />

        <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>Refund Summary</Text>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items ({Object.values(returnItems).reduce((a,b)=>a+b,0)})</Text>
                <Text style={styles.summaryValue}>${calculateTotalRefund().toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
                <Text style={styles.summaryTotalLabel}>Total Refund</Text>
                <Text style={styles.summaryTotalValue}>${calculateTotalRefund().toFixed(2)}</Text>
            </View>
        </View>

        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmReturn}>
            <Text style={styles.confirmButtonText}>Confirm Return</Text>
        </TouchableOpacity>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step === 1 ? router.back() : setStep(step - 1)}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
            {step === 1 ? 'Select Invoice' : step === 2 ? 'Select Items' : 'Confirm Return'}
        </Text>
        <View style={{ width: 24 }} />
      </View>
      
      {/* Progress Bar */}
      <View style={styles.progressBar}>
          <View style={[styles.progressStep, step >= 1 && styles.progressActive]} />
          <View style={[styles.progressStep, step >= 2 && styles.progressActive]} />
          <View style={[styles.progressStep, step >= 3 && styles.progressActive]} />
      </View>

      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  progressBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: 8,
    marginBottom: Spacing.lg,
  },
  progressStep: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
  },
  progressActive: {
    backgroundColor: Colors.primary,
  },
  stepContainer: {
    flex: 1,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
  },
  invoiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  invoiceNo: {
    fontWeight: '600',
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  invoiceDate: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  invoiceTotal: {
    fontWeight: '700',
    fontSize: Typography.base,
    color: Colors.primary,
  },
  invoiceHeader: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  invoiceHeaderTitle: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  invoiceHeaderSub: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  productItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '10',
  },
  checkbox: {
    marginRight: Spacing.md,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  productPrice: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyText: {
    fontSize: Typography.base,
    fontWeight: '600',
    width: 24,
    textAlign: 'center',
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  refundTotalLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  refundTotalValue: {
    fontSize: Typography['2xl'],
    fontWeight: '700',
    color: Colors.danger,
    marginBottom: Spacing.md,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    gap: 8,
  },
  disabledButton: {
    backgroundColor: Colors.textMuted,
  },
  nextButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: Typography.base,
  },
  sectionLabel: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  optionChipSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '20',
  },
  optionText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  optionTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  methodsList: {
    gap: 8,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  methodCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '10',
  },
  methodLabel: {
    marginLeft: Spacing.md,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  methodLabelSelected: {
    fontWeight: '600',
    color: Colors.primary,
  },
  notesInput: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    textAlignVertical: 'top',
  },
  summaryBox: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryTitle: {
    fontSize: Typography.base,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontWeight: '600',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  summaryTotalLabel: {
    fontSize: Typography.lg,
    fontWeight: '700',
  },
  summaryTotalValue: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.danger,
  },
  confirmButton: {
    backgroundColor: Colors.danger,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: 40,
  },
  confirmButtonText: {
    color: '#FFF',
    fontSize: Typography.lg,
    fontWeight: '700',
  },
});
