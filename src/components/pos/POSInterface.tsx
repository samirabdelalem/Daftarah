import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Image, Dimensions, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useCartStore } from '../../stores/cartStore';
import { Card } from '../ui/Card';
import { PaymentModal, PaymentData } from './PaymentModal';
import { createInvoice } from '../../services/invoiceService';
import { useRouter } from 'expo-router';
import { database } from '../../database';
import { withDatabase } from '@nozbe/watermelondb/DatabaseProvider';
import withObservables from '@nozbe/with-observables';
import { CartModal } from './CartModal';
import { of } from 'rxjs';

const { width } = Dimensions.get('window');
const numColumns = width > 600 ? 4 : 2;

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    sellPrice: number;
    imageUri: string;
    stockQty: number;
  };
  onPress: () => void;
  disabled?: boolean;
}

const ProductCard = ({ product, onPress, disabled }: ProductCardProps) => {
  const [imageError, setImageError] = useState(false);

  return (
    <TouchableOpacity 
      style={[styles.productCard, disabled && styles.disabledCard]} 
      onPress={onPress} 
      activeOpacity={0.7}
      disabled={disabled}
    >
      <Image 
        source={
          product.imageUri && !imageError 
            ? { uri: product.imageUri } 
            : require('../../../assets/icon.png')
        }
        onError={() => setImageError(true)}
        style={[styles.productImage, disabled && { opacity: 0.5 }]} 
      />
      {disabled && (
        <View style={styles.outOfStockBadge}>
          <Text style={styles.outOfStockText}>Out of Stock</Text>
        </View>
      )}
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>${product.sellPrice.toFixed(2)}</Text>
          <Text style={[styles.stockText, product.stockQty < 5 && { color: Colors.danger }]}>
            {product.stockQty} left
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface POSInterfaceProps {
  mode: 'sale' | 'purchase' | 'return_sale' | 'return_purchase';
  products: any[];
  customer: any;
  categories: any[];
}

const POSInterface = ({ mode, products, customer, categories }: POSInterfaceProps) => {
  const { items, addItem, total, clearCart, customerId, setTransactionType } = useCartStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Clear cart if switching modes to prevent mixing sale/purchase items
    if (items.length > 0 && useCartStore.getState().transactionType !== mode) {
        Alert.alert(
            'Switching Mode',
            'Current cart items will be cleared.',
            [
                { text: 'Cancel', style: 'cancel', onPress: () => router.back() },
                { 
                    text: 'OK', 
                    onPress: () => {
                        clearCart();
                        setTransactionType(mode);
                    }
                }
            ]
        );
    } else {
        setTransactionType(mode);
    }
    
    return () => {
        // Optional cleanup
    };
  }, [mode]);

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          (p.barcode && p.barcode.includes(search));
    const matchesCategory = selectedCategory ? p.categoryId === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (product: any) => {
    // Check stock logic for sales and purchase returns (outgoing stock)
    if (mode === 'sale' || mode === 'return_purchase') {
        const currentQtyInCart = items.find(i => i.product.id === product.id)?.qty || 0;
        if (currentQtyInCart + 1 > product.stockQty) {
          Alert.alert('Out of Stock', `Only ${product.stockQty} items available.`);
          return;
        }
    }

    const price = (mode === 'purchase' || mode === 'return_purchase') ? product.costPrice : product.sellPrice;

    addItem({
      id: product.id,
      name: product.name,
      price: price,
      image: product.imageUri
    });
  };

  const handlePaymentConfirm = async (data: PaymentData) => {
    try {
      const currentTotal = total();
      
      const cartItemsForInvoice = items.map(item => ({
        product: {
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
        },
        qty: item.qty
      }));

      const invoiceNo = await createInvoice(
          cartItemsForInvoice, 
          data, 
          currentTotal, 
          'admin', 
          customerId,
          mode
      );
      
      const change = data.method === 'credit' ? 0 : Math.max(0, data.amountReceived - currentTotal);
      const currentItems = JSON.stringify(items);
      
      setShowPayment(false);
      clearCart();
      
      const getReturnUrl = () => {
          switch(mode) {
              case 'purchase': return '/(main)/purchase';
              case 'return_sale': return '/(main)/return-sale';
              case 'return_purchase': return '/(main)/return-purchase';
              default: return '/(main)/pos';
          }
      };

      router.push({
        pathname: '/(pos)/receipt',
        params: { 
          invoiceNo, 
          total: currentTotal.toString(),
          change: change.toString(),
          items: currentItems,
          returnUrl: getReturnUrl()
        }
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to create invoice');
      console.error(error);
    }
  };

  const getPageTitle = () => {
      switch(mode) {
          case 'purchase': return 'New Purchase';
          case 'return_sale': return 'Sale Return';
          case 'return_purchase': return 'Purchase Return';
          default: return 'New Sale';
      }
  };

  const getHeaderColor = () => {
      switch(mode) {
          case 'purchase': return Colors.warning;
          case 'return_sale': return Colors.danger;
          case 'return_purchase': return Colors.textMuted;
          default: return Colors.primary; // Sale
      }
  };

  return (
    <View style={styles.container}>
      {/* Header / Search */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: Spacing.sm }}>
             <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          <TouchableOpacity 
            style={styles.barcodeButton}
            onPress={() => Alert.alert('Barcode Scanner', 'Scanner feature coming soon!')}
          >
            <Ionicons name="barcode-outline" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={[styles.filterButton, { width: 'auto', paddingHorizontal: Spacing.md, flexDirection: 'row' }]}
          onPress={() => router.push('/(pos)/select-customer')}
        >
          <Ionicons name={customer ? "person" : "person-outline"} size={20} color={getHeaderColor()} />
          {customer && <Text style={{ marginLeft: 8, color: getHeaderColor(), fontWeight: '600' }}>{customer.name}</Text>}
        </TouchableOpacity>
      </View>

      <Text style={[styles.pageTitle, { color: getHeaderColor() }]}>{getPageTitle()}</Text>

      {/* Category Filter */}
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
          <TouchableOpacity 
            style={[styles.categoryChip, !selectedCategory && { backgroundColor: getHeaderColor(), borderColor: getHeaderColor() }]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.categoryText, !selectedCategory && styles.activeCategoryText]}>All</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat.id} 
              style={[
                  styles.categoryChip, 
                  selectedCategory === cat.id && { backgroundColor: getHeaderColor(), borderColor: getHeaderColor() }
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={[styles.categoryText, selectedCategory === cat.id && styles.activeCategoryText]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.content}>
        {/* Product Grid */}
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <ProductCard 
              product={{
                id: item.id,
                name: item.name,
                sellPrice: (mode === 'purchase' || mode === 'return_purchase') ? item.costPrice : item.sellPrice,
                imageUri: item.imageUri,
                stockQty: item.stockQty
              }} 
              onPress={() => handleAddToCart(item)}
              disabled={(mode === 'sale' || mode === 'return_purchase') && item.stockQty <= 0}
            />
          )}
          numColumns={numColumns}
          contentContainerStyle={styles.productList}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No products found.</Text>
              <Text style={styles.emptySubText}>Try adjusting your search or filters.</Text>
            </View>
          }
        />

        {/* Persistent Cart Bar */}
        <Card 
          variant="glass" 
          style={styles.cartBar} 
          padding={Spacing.md}
          onPress={() => setShowCart(true)}
        >
          <View style={styles.cartContent}>
            <View style={styles.cartInfo}>
              <View style={[styles.cartBadge, items.length === 0 && { backgroundColor: Colors.textMuted }, { backgroundColor: getHeaderColor() }]}>
                <Text style={styles.cartCount}>{items.length}</Text>
              </View>
              <Text style={[styles.cartTotal, items.length === 0 && { color: Colors.textSecondary }]}>
                Total: ${total().toFixed(2)}
              </Text>
            </View>
            <View style={[styles.checkoutButtonContent, items.length === 0 && { backgroundColor: Colors.textMuted }, { backgroundColor: getHeaderColor() }]}>
              <Text style={styles.checkoutText}>Cart</Text>
              <Ionicons name="cart-outline" size={16} color="#FFF" />
            </View>
          </View>
        </Card>
      </View>

      <CartModal 
        visible={showCart}
        onClose={() => setShowCart(false)}
        onCheckout={() => {
          setShowCart(false);
          setShowPayment(true);
        }}
      />

      <PaymentModal 
        visible={showPayment}
        onClose={() => setShowPayment(false)}
        total={total()}
        onConfirm={handlePaymentConfirm}
        hasCustomer={!!customer}
        amountLabel={mode === 'purchase' ? 'Amount Paid' : mode.includes('return') ? 'Amount Refunded' : 'Amount Received'}
      />
    </View>
  );
};

// Enhance with WatermelonDB observables
const enhance = withObservables(['customerId'], ({ customerId }: { customerId: string | null }) => ({
  products: database.get('products').query().observe(),
  categories: database.get('categories').query().observe(),
  customer: customerId ? database.get('customers').findAndObserve(customerId) : of(null),
}));

const EnhancedPOSInterface = enhance(POSInterface);

export default function POSInterfaceWrapper({ mode }: { mode: 'sale' | 'purchase' | 'return_sale' | 'return_purchase' }) {
  const customerId = useCartStore(state => state.customerId);
  return <EnhancedPOSInterface customerId={customerId} mode={mode} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 50, // Safe area
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    alignItems: 'center',
  },
  pageTitle: {
      fontSize: Typography.xl,
      fontWeight: '700',
      marginLeft: Spacing.lg,
      marginBottom: Spacing.md,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    height: 50,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  barcodeButton: {
    padding: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.fontFamily,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  filterButton: {
    marginLeft: Spacing.md,
    width: 50,
    height: 50,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  categoryContainer: {
    marginBottom: Spacing.md,
  },
  categoryList: {
    paddingHorizontal: Spacing.lg,
  },
  categoryChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeCategory: {
    // handled dynamically
  },
  categoryText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeCategoryText: {
    color: '#FFF',
  },
  content: {
    flex: 1,
  },
  productList: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100, // Space for CartBar & TabBar
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  productCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    marginBottom: Spacing.md,
    marginHorizontal: Spacing.xs, // Gap between columns
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  disabledCard: {
    opacity: 0.8,
  },
  productImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  outOfStockBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  outOfStockText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
  },
  productInfo: {
    padding: Spacing.md,
  },
  productName: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.sm,
    color: Colors.primary,
    fontWeight: '700',
  },
  stockText: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  cartBar: {
    position: 'absolute',
    bottom: 20, // Adjusted
    left: Spacing.lg,
    right: Spacing.lg,
    padding: 0, // Override Card default padding
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  cartContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  cartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  cartCount: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
  cartTotal: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  checkoutButtonContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkoutText: {
    color: '#FFF',
    fontWeight: '600',
    marginRight: Spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: Typography.lg,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  emptySubText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  }
});
