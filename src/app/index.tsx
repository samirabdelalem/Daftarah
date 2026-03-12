import { Redirect } from 'expo-router';
import { View, Text } from 'react-native';
import { useEffect } from 'react';

export default function Index() {
  console.log('Index route mounted');
  
  // Temporary: Add delay to see if it renders
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Redirecting to Dashboard...</Text>
      <Redirect href="/(main)/dashboard" />
    </View>
  );
}
