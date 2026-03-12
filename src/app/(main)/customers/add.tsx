import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, Typography, Radius } from '../../../constants/sizes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { database } from '../../../database';
import { Q } from '@nozbe/watermelondb';
import { Card } from '../../../components/ui/Card';

export default function AddCustomerScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [creditLimit, setCreditLimit] = useState('');

  const handleSave = async () => {
    if (!name || !phone) {
      Alert.alert('Error', 'Name and Phone are required');
      return;
    }

    try {
      // Check for duplicate phone
      const customersCollection = database.get('customers');
      const existingCustomers = await customersCollection.query(
        Q.where('phone', phone)
      ).fetch();

      if (existingCustomers.length > 0) {
        Alert.alert('Error', 'A customer with this phone number already exists.');
        return;
      }

      await database.write(async () => {
        await database.get('customers').create((customer: any) => {
          customer._raw.name = name;
          customer._raw.phone = phone;
          customer._raw.email = email;
          customer._raw.address = address;
          customer._raw.tax_number = taxNumber;
          customer._raw.credit_limit = parseFloat(creditLimit) || 0;
          customer._raw.balance = 0;
          customer._raw.type = 'retail';
          customer._raw.is_active = true;
          customer._raw.loyalty_points = 0;
          customer._raw.discount_rate = 0;
          customer._raw.created_at = Date.now();
        });
      });
      Alert.alert('Success', 'Customer saved successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save customer');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>New Customer</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.formCard} variant="elevated">
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput 
              style={styles.input} 
              value={name}
              onChangeText={setName}
              placeholder="e.g. Ahmed Ali" 
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number *</Text>
            <TextInput 
              style={styles.input} 
              value={phone}
              onChangeText={setPhone}
              placeholder="05xxxxxxxx" 
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email (Optional)</Text>
            <TextInput 
              style={styles.input} 
              value={email}
              onChangeText={setEmail}
              placeholder="ahmed@example.com" 
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <TextInput 
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]} 
              value={address}
              onChangeText={setAddress}
              placeholder="Street, City..." 
              multiline
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.md }]}>
              <Text style={styles.label}>Tax Number</Text>
              <TextInput 
                style={styles.input} 
                value={taxNumber}
                onChangeText={setTaxNumber}
                placeholder="300xxxxxxx" 
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Credit Limit</Text>
              <TextInput 
                style={styles.input} 
                value={creditLimit}
                onChangeText={setCreditLimit}
                placeholder="5000" 
                keyboardType="numeric"
              />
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
  row: {
    flexDirection: 'row',
  },
});
