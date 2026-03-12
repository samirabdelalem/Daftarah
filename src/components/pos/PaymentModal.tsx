import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  total: number;
  onConfirm: (paymentData: PaymentData) => void;
  hasCustomer: boolean;
  amountLabel?: string;
}

export interface PaymentData {
  method: 'cash' | 'card' | 'credit';
  amountReceived: number;
  change: number;
  notes?: string;
}

export const PaymentModal = ({ visible, onClose, total, onConfirm, hasCustomer, amountLabel = 'Amount Received' }: PaymentModalProps) => {
  const [selectedMethod, setSelectedMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [amountReceived, setAmountReceived] = useState(total.toString());
  const [notes, setNotes] = useState('');

  const received = parseFloat(amountReceived) || 0;
  const change = received - total;
  const isSufficient = received >= total;

  const handleConfirm = () => {
    if (selectedMethod === 'credit' && !hasCustomer) {
        Alert.alert('Customer Required', 'You must select a customer for credit sales.');
        return;
    }
    if (selectedMethod === 'cash' && !isSufficient) {
      Alert.alert('Error', 'Amount received is less than total');
      return;
    }
    onConfirm({
      method: selectedMethod,
      amountReceived: received,
      change: change > 0 ? change : 0,
      notes,
    });
  };

  const QuickAmountButton = ({ amount }: { amount: number }) => (
    <TouchableOpacity 
      style={styles.quickButton} 
      onPress={() => setAmountReceived(amount.toString())}
    >
      <Text style={styles.quickButtonText}>${amount}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <BlurView intensity={20} style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Payment</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>

          <View style={styles.methodsContainer}>
            <TouchableOpacity 
              style={[styles.methodButton, selectedMethod === 'cash' && styles.methodActive]} 
              onPress={() => setSelectedMethod('cash')}
            >
              <Ionicons name="cash-outline" size={24} color={selectedMethod === 'cash' ? '#FFF' : Colors.primary} />
              <Text style={[styles.methodText, selectedMethod === 'cash' && styles.textActive]}>Cash</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.methodButton, selectedMethod === 'card' && styles.methodActive]} 
              onPress={() => {
                setSelectedMethod('card');
                setAmountReceived(total.toString());
              }}
            >
              <Ionicons name="card-outline" size={24} color={selectedMethod === 'card' ? '#FFF' : Colors.primary} />
              <Text style={[styles.methodText, selectedMethod === 'card' && styles.textActive]}>Card</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.methodButton, selectedMethod === 'credit' && styles.methodActive]} 
              onPress={() => {
                setSelectedMethod('credit');
                setAmountReceived('0'); // For credit, initial cash received is 0
              }}
            >
              <Ionicons name="people-outline" size={24} color={selectedMethod === 'credit' ? '#FFF' : Colors.primary} />
              <Text style={[styles.methodText, selectedMethod === 'credit' && styles.textActive]}>Credit</Text>
            </TouchableOpacity>
          </View>

          {(selectedMethod === 'cash' || selectedMethod === 'card') && (
            <View style={styles.cashSection}>
              <Text style={styles.label}>{amountLabel}</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={amountReceived}
                onChangeText={setAmountReceived}
                placeholder="0.00"
              />
              
              {selectedMethod === 'cash' && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickAmounts}>
                  <QuickAmountButton amount={Math.ceil(total)} />
                  <QuickAmountButton amount={Math.ceil(total / 5) * 5} />
                  <QuickAmountButton amount={Math.ceil(total / 10) * 10} />
                  <QuickAmountButton amount={Math.ceil(total / 50) * 50} />
                  <QuickAmountButton amount={100} />
                </ScrollView>
              )}

              <View style={styles.changeContainer}>
                <Text style={styles.changeLabel}>Change:</Text>
                <Text style={[styles.changeValue, change < 0 && { color: Colors.danger }]}>
                  ${change.toFixed(2)}
                </Text>
              </View>
            </View>
          )}

          {selectedMethod === 'credit' && (
            <View style={styles.cashSection}>
              {!hasCustomer && (
                <View style={styles.warningContainer}>
                    <Ionicons name="warning-outline" size={20} color={Colors.danger} />
                    <Text style={styles.warningText}>Customer selection is required for credit sales.</Text>
                </View>
              )}
              <Text style={styles.label}>Notes (Optional)</Text>
              <TextInput
                style={[styles.input, { textAlign: 'left', fontSize: Typography.base }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Enter credit notes..."
                multiline
              />
              <Text style={{ marginTop: 10, color: Colors.textSecondary }}>
                This amount will be added to customer balance.
              </Text>
            </View>
          )}

          <TouchableOpacity 
            style={[
              styles.confirmButton, 
              ((!isSufficient && selectedMethod === 'cash') || (selectedMethod === 'credit' && !hasCustomer)) && styles.disabledButton
            ]}
            onPress={handleConfirm}
            disabled={(!isSufficient && selectedMethod === 'cash') || (selectedMethod === 'credit' && !hasCustomer)}
          >
            <Text style={styles.confirmText}>Confirm Payment</Text>
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </View>
      </BlurView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xl * 2,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  totalContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
  totalLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  totalValue: {
    fontSize: Typography['3xl'],
    fontWeight: '800',
    color: Colors.primary,
  },
  methodsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  methodButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  methodActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  methodText: {
    marginTop: 4,
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  textActive: {
    color: '#FFF',
  },
  cashSection: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    fontSize: Typography.xl,
    fontWeight: '600',
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.primary,
    textAlign: 'center',
  },
  quickAmounts: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  quickButton: {
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickButtonText: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  changeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  changeLabel: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  changeValue: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.success,
  },
  confirmButton: {
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
    paddingVertical: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  disabledButton: {
    backgroundColor: Colors.textMuted,
    shadowOpacity: 0,
    elevation: 0,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  warningText: {
    color: Colors.danger,
    marginLeft: Spacing.sm,
    fontSize: Typography.sm,
    fontWeight: '600',
  },
  confirmText: {
    color: '#FFF',
    fontSize: Typography.lg,
    fontWeight: '700',
  },
});
