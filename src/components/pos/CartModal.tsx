import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, Image, Dimensions } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useCartStore } from '../../stores/cartStore';

interface CartModalProps {
  visible: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

const { height } = Dimensions.get('window');

export const CartModal = ({ visible, onClose, onCheckout }: CartModalProps) => {
  const { items, updateQty, removeItem, total, clearCart } = useCartStore();

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.cartItem}>
      <Image 
        source={item.product.image ? { uri: item.product.image } : require('../../../assets/icon.png')} 
        style={styles.itemImage} 
      />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>{item.product.name}</Text>
        <Text style={styles.itemPrice}>${item.product.price.toFixed(2)}</Text>
      </View>
      
      <View style={styles.qtyContainer}>
        <TouchableOpacity 
          style={styles.qtyButton} 
          onPress={() => updateQty(item.product.id, item.qty - 1)}
        >
          <Ionicons name="remove" size={16} color={Colors.textPrimary} />
        </TouchableOpacity>
        
        <Text style={styles.qtyText}>{item.qty}</Text>
        
        <TouchableOpacity 
          style={styles.qtyButton} 
          onPress={() => updateQty(item.product.id, item.qty + 1)}
        >
          <Ionicons name="add" size={16} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={() => removeItem(item.product.id)}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.danger} />
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <BlurView intensity={20} style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Current Order</Text>
              <Text style={styles.subtitle}>{items.length} items</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity onPress={clearCart} style={styles.clearButton}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={items}
            keyExtractor={item => item.product.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="cart-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyText}>Cart is empty</Text>
              </View>
            }
          />

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total().toFixed(2)}</Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.checkoutButton, items.length === 0 && styles.disabledButton]} 
              onPress={onCheckout}
              disabled={items.length === 0}
            >
              <Text style={styles.checkoutText}>Proceed to Payment</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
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
    height: height * 0.85,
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
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  clearButton: {
    marginRight: Spacing.md,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearText: {
    color: Colors.danger,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    backgroundColor: Colors.background,
    padding: Spacing.sm,
    borderRadius: Radius.lg,
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: '#fff',
  },
  itemInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  itemName: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: Colors.primary,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    padding: 2,
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  qtyButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: Colors.background,
  },
  qtyText: {
    width: 24,
    textAlign: 'center',
    fontSize: Typography.sm,
    fontWeight: '600',
  },
  deleteButton: {
    padding: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['4xl'],
  },
  emptyText: {
    marginTop: Spacing.md,
    fontSize: Typography.lg,
    color: Colors.textMuted,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: Spacing.xl + 20, // Safe area
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    fontSize: Typography.lg,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: Typography['2xl'],
    fontWeight: '800',
    color: Colors.primary,
  },
  checkoutButton: {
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
  checkoutText: {
    color: '#FFF',
    fontSize: Typography.lg,
    fontWeight: '700',
    marginRight: Spacing.sm,
  },
});
