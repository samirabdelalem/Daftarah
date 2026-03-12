import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, Typography, Radius } from '../../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { database } from '../../../database';
import { Card } from '../../../components/ui/Card';

export default function EditProductScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<any>(null);

  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const cats = await database.get('categories').query().fetch();
        setCategories(cats);


        const foundProduct = await database.get('products').find(id as string) as any;
        setProduct(foundProduct);
        setName(foundProduct.name);
        setBarcode(foundProduct.barcode || '');
        setPrice(foundProduct.sellPrice.toString());
        setCost(foundProduct.costPrice?.toString() || '');
        setStock(foundProduct.stockQty?.toString() || '');
        setIsActive(foundProduct.isActive);
        setSelectedCategory(foundProduct.categoryId || (cats.length > 0 ? cats[0].id : null));
        setLoading(false);
      } catch (error) {
        Alert.alert('Error', 'Product not found');
        router.back();
      }
    };
    loadData();
  }, [id]);

  const handleSave = async () => {
    if (!name || !price) {
      Alert.alert('Error', 'Name and Price are required');
      return;
    }

    try {
      await database.write(async () => {
        await product.update((p: any) => {
          p.name = name;
          p.barcode = barcode;
          p.sellPrice = parseFloat(price);
          p.costPrice = parseFloat(cost) || 0;
          p.stockQty = parseInt(stock) || 0;
          p.isActive = isActive;
          p.categoryId = selectedCategory || 'uncategorized';
        });
      });
      Alert.alert('Success', 'Product updated successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to update product');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await database.write(async () => {
                await product.markAsDeleted(); // Soft delete usually preferred
                // await product.destroyPermanently(); // Hard delete
              });
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete product');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Product</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.formCard} variant="elevated">
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Product Name *</Text>
            <TextInput 
              style={styles.input} 
              value={name}
              onChangeText={setName}
              placeholder="e.g. Cola 330ml" 
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Barcode</Text>
            <View style={styles.barcodeContainer}>
              <TextInput 
                style={[styles.input, { flex: 1 }]} 
                value={barcode}
                onChangeText={setBarcode}
                placeholder="Scan or enter barcode" 
              />
              <TouchableOpacity style={styles.scanButton}>
                <Ionicons name="barcode-outline" size={24} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryList}>
              {categories.map(cat => (
                <TouchableOpacity 
                  key={cat.id} 
                  style={[
                    styles.categoryChip, 
                    selectedCategory === cat.id && styles.activeCategoryChip
                  ]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Text style={[
                    styles.categoryChipText,
                    selectedCategory === cat.id && styles.activeCategoryChipText
                  ]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
              {categories.length === 0 && (
                <Text style={styles.noCategoriesText}>No categories found</Text>
              )}
            </ScrollView>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.md }]}>
              <Text style={styles.label}>Sell Price *</Text>
              <TextInput 
                style={styles.input} 
                value={price}
                onChangeText={setPrice}
                placeholder="0.00" 
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Cost Price</Text>
              <TextInput 
                style={styles.input} 
                value={cost}
                onChangeText={setCost}
                placeholder="0.00" 
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.md }]}>
              <Text style={styles.label}>Stock Qty</Text>
              <TextInput 
                style={styles.input} 
                value={stock}
                onChangeText={setStock}
                placeholder="0" 
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, justifyContent: 'center' }]}>
               <View style={styles.switchContainer}>
                 <Text style={styles.label}>Active</Text>
                 <Switch 
                   value={isActive} 
                   onValueChange={setIsActive}
                   trackColor={{ false: Colors.border, true: Colors.successLight }}
                   thumbColor={isActive ? Colors.success : '#f4f3f4'}
                 />
               </View>
            </View>
          </View>
        </Card>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={20} color={Colors.danger} />
          <Text style={styles.deleteText}>Delete Product</Text>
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
  saveText: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.primary,
  },
  content: {
    padding: Spacing.lg,
  },
  formCard: {
    padding: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  barcodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanButton: {
    marginLeft: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
  },
  row: {
    flexDirection: 'row',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20, 
  },
  categoryList: {
    flexDirection: 'row',
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  activeCategoryChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  activeCategoryChipText: {
    color: '#FFF',
    fontWeight: '600',
  },
  noCategoriesText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    fontStyle: 'italic',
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
