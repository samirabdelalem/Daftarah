import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { View, Text, Platform } from 'react-native';
import { seedDatabase } from '../database';

// Service Worker Registration for PWA Offline Capability
if (Platform.OS === 'web' && typeof window !== 'undefined' && 'serviceWorker' in navigator && !__DEV__) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').then(registration => {
      console.log('SW registered: ', registration);
    }).catch(registrationError => {
      console.log('SW registration failed: ', registrationError);
    });
  });
}

SplashScreen.preventAutoHideAsync().catch(() => {});

class ErrorBoundary extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>Something went wrong.</Text>
          <Text style={{ color: 'red' }}>{this.state.error?.toString()}</Text>
        </View>
      );
    }

    return this.props.children; 
  }
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      // Safety timeout
      const timeout = setTimeout(() => {
        console.warn('Database initialization timed out, forcing app load.');
        setIsReady(true);
        SplashScreen.hideAsync();
      }, 5000);

      try {
        console.log('RootLayout: App is loading...');
        // Seed Database
        await seedDatabase();
      } catch (e) {
        console.warn(e);
      } finally {
        clearTimeout(timeout);
        setIsReady(true);
        await SplashScreen.hideAsync();
        console.log('RootLayout: Splash screen hidden');
      }
    }

    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' }}>
        <Text style={{ marginTop: 20, fontSize: 18, fontWeight: '600', color: '#333' }}>Starting SmartPOS...</Text>
        <Text style={{ marginTop: 10, fontSize: 14, color: '#666' }}>Initializing Database...</Text>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(main)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="index" />
      </Stack>
    </ErrorBoundary>
  );
}
