import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { database } from '../../database';
import { Q } from '@nozbe/watermelondb';
import { Card } from '../../components/ui/Card';

export default function CashDrawerScreen() {
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionType, setTransactionType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  const fetchBalance = async () => {
    try {
      // Simple mock logic for now, should aggregate from payments/expenses
      const payments = await database.get('payments').query(
        Q.where('method_name', 'cash')
      ).fetch();
      
      const totalIn = payments.reduce((sum, p) => sum + p.amount, 0);
      
      const expenses = await database.get('expenses').query().fetch();
      const totalOut = expenses.reduce((sum, e) => sum + e.amount, 0);

      setBalance(totalIn - totalOut);

      // Combine for list
      const combined = [
        ...payments.map(p => ({ 
          id: p.id, 
          type: 'in', 
          amount: p.amount, 
          date: p.createdAt, 
          note: 'Sale Payment' 
        })),
        ...expenses.map(e => ({ 
          id: e.id, 
          type: 'out', 
          amount: e.amount, 
          date: e.createdAt, 
          note: e.description 
        }))
      ].sort((a, b) => b.date - a.date);

      setTransactions(combined);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, []);

  const handleTransaction = async () => {
    if (!amount || isNaN(Number(amount))) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      await database.write(async () => {
        if (transactionType === 'withdrawal') {
          await database.get('expenses').create((e: any) => {
            e.category = 'cash_out';
            e.description = reason || 'Manual Withdrawal';
            e.amount = Number(amount);
            e.userId = 'current_user'; // TODO: Get actual user
            e.createdAt = Date.now();
          });
        } else {
          // Treat deposit as a special payment for now or add to cash_sessions
          // For simplicity, we'll just track it visually or use a dummy payment
          // Ideally we need a 'cash_movements' table
          // We'll use a dummy payment with method 'cash' and no invoice for now
           await database.get('payments').create((p: any) => {
            p.invoiceId = 'MANUAL_DEPOSIT';
            p.methodId = 'cash';
            p.methodName = 'cash';
            p.amount = Number(amount);
            p.notes = reason || 'Manual Deposit';
            p.createdAt = Date.now();
          });
        }
      });
      setModalVisible(false);
      setAmount('');
      setReason('');
      fetchBalance();
    } catch (e) {
      Alert.alert('Error', 'Transaction failed');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cash Drawer</Text>
        <TouchableOpacity onPress={() => fetchBalance()}>
          <Ionicons name="refresh" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.balanceCard} variant="elevated">
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text style={styles.balanceValue}>${balance.toFixed(2)}</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: Colors.success }]}
              onPress={() => {
                setTransactionType('deposit');
                setModalVisible(true);
              }}
            >
              <Ionicons name="add-circle-outline" size={24} color="#FFF" />
              <Text style={styles.actionButtonText}>Add Cash</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: Colors.danger }]}
              onPress={() => {
                setTransactionType('withdrawal');
                setModalVisible(true);
              }}
            >
              <Ionicons name="remove-circle-outline" size={24} color="#FFF" />
              <Text style={styles.actionButtonText}>Remove Cash</Text>
            </TouchableOpacity>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.map((t) => (
          <Card key={t.id} style={styles.transactionCard} variant="flat">
            <View style={styles.transactionLeft}>
              <View style={[
                styles.iconBox, 
                { backgroundColor: t.type === 'in' ? Colors.success + '20' : Colors.danger + '20' }
              ]}>
                <Ionicons 
                  name={t.type === 'in' ? "arrow-down" : "arrow-up"} 
                  size={20} 
                  color={t.type === 'in' ? Colors.success : Colors.danger} 
                />
              </View>
              <View>
                <Text style={styles.transactionNote}>{t.note}</Text>
                <Text style={styles.transactionDate}>
                  {new Date(t.date).toLocaleDateString()} • {new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
            <Text style={[
              styles.transactionAmount,
              { color: t.type === 'in' ? Colors.success : Colors.danger }
            ]}>
              {t.type === 'in' ? '+' : '-'}${t.amount.toFixed(2)}
            </Text>
          </Card>
        ))}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {transactionType === 'deposit' ? 'Add Cash' : 'Remove Cash'}
            </Text>
            
            <Text style={styles.inputLabel}>Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={styles.inputLabel}>Reason (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Opening Balance, Petty Cash"
              value={reason}
              onChangeText={setReason}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, { backgroundColor: Colors.primary }]}
                onPress={handleTransaction}
              >
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  balanceCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  balanceLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  balanceValue: {
    fontSize: Typography['4xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    flex: 0.48,
  },
  actionButtonText: {
    color: '#FFF',
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    padding: Spacing.md,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  transactionNote: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  transactionDate: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: Typography.base,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: '700',
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: Typography.sm,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    color: Colors.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    fontSize: Typography.base,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.md,
  },
  modalButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    marginLeft: Spacing.md,
  },
  cancelButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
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
