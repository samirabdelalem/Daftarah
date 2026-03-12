import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, Typography, Radius } from '../../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { database } from '../../../database';
import { Card } from '../../../components/ui/Card';

export default function AddProductScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('');
  const [isActive, setIsActive] = useState(true);
  
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await database.get('categories').query().fetch();
        setCategories(cats);
        if (cats.length > 0) {
          setSelectedCategory(cats[0].id);
        }
      } catch (e) {
        console.warn('Failed to load categories', e);
      }
    };
    loadCategories();
  }, []);

  const handleSave = async () => {
    if (!name || !price) {
      Alert.alert('Error', 'Name and Price are required');
      return;
    }

    try {
      await database.write(async () => {
        await database.get('products').create((product: any) => {
          product._raw.name = name;
          product._raw.barcode = barcode;
          product._raw.sell_price = parseFloat(price);
          product._raw.cost_price = parseFloat(cost) || 0;
          product._raw.stock_qty = parseInt(stock) || 0;
          product._raw.is_active = isActive;
          product._raw.created_at = Date.now();
          // Defaults
          product._raw.category_id = selectedCategory || 'uncategorized'; 
          product._raw.min_stock = 0;
          product._raw.tax_rate = 0;
          product._raw.unit = 'piece';
          product._raw.is_composite = false;
        });
      });
      Alert.alert('Success', 'Product saved successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save product');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>New Product</Text>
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
});
