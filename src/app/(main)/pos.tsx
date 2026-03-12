import React from 'react';
import POSInterfaceWrapper from '../../components/pos/POSInterface';
import { useLocalSearchParams } from 'expo-router';

export default function POSScreen() {
  const params = useLocalSearchParams();
  // If we want to support dynamic mode via params, we can do:
  // const mode = params.mode as 'sale' | 'purchase' | 'return_sale' | 'return_purchase' || 'sale';
  // But for the main POS tab, it's 'sale'.
  
  return <POSInterfaceWrapper mode="sale" />;
}
