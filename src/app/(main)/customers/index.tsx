import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, Typography, Radius } from '../../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { database } from '../../../database';
import { withDatabase } from '@nozbe/watermelondb/DatabaseProvider';
import withObservables from '@nozbe/with-observables';

const CustomerItem = ({ customer, onPress }: { customer: any, onPress: () => void }) => (
  <TouchableOpacity style={styles.customerItem} onPress={onPress}>
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{customer.name.charAt(0).toUpperCase()}</Text>
    </View>
    <View style={styles.customerInfo}>
      <Text style={styles.customerName}>{customer.name}</Text>
      <Text style={styles.customerPhone}>{customer.phone}</Text>
    </View>
    <View style={styles.balanceContainer}>
      <Text style={[styles.balanceText, customer.balance > 0 && { color: Colors.danger }]}>
        ${customer.balance?.toFixed(2) || '0.00'}
      </Text>
      <Text style={styles.balanceLabel}>Balance</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
  </TouchableOpacity>
);

const CustomersScreen = ({ customers }: { customers: any[] }) => {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const filteredCustomers = customers.filter((c: any) => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search customers..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/(main)/customers/add')}
        >
          <Ionicons name="person-add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredCustomers}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <CustomerItem 
            customer={item} 
            onPress={() => router.push(`/(main)/customers/${item.id}`)} 
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No customers found.</Text>
          </View>
        }
      />
    </View>
  );
};

const enhance = withObservables([], () => ({
  customers: database.get('customers').query().observe(),
}));

export default enhance(CustomersScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    alignItems: 'center',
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
  searchInput: {
    flex: 1,
    fontFamily: Typography.fontFamily,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  addButton: {
    marginLeft: Spacing.md,
    width: 50,
    height: 50,
    backgroundColor: Colors.secondary,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  customerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.primary,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  customerPhone: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  balanceContainer: {
    alignItems: 'flex-end',
    marginRight: Spacing.md,
  },
  balanceText: {
    fontSize: Typography.base,
    fontWeight: '700',
    color: Colors.success,
  },
  balanceLabel: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: Typography.lg,
    color: Colors.textSecondary,
  },
});
