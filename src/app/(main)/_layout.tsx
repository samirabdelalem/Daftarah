import { Tabs } from 'expo-router';
import React from 'react';
import { BottomTabBar } from '../../components/layout/BottomTabBar';
import { Colors } from '../../constants/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MainLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      tabBar={props => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 0,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Inventory',
        }}
      />
      <Tabs.Screen
        name="pos"
        options={{
          title: 'POS',
          tabBarButton: (props) => (
            // Custom button handled in BottomTabBar
            // Render nothing here to prevent default button
            <></>
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: 'Reports',
          tabBarButton: () => null,
        }}
      />
      <Tabs.Screen
        name="invoices"
        options={{
          title: 'Invoices',
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
        }}
      />
      {/* 
        Ensure nested stacks are hidden from tab bar but keep their parent context 
        Note: The actual routes are inside these groups
      */}
      <Tabs.Screen
        name="customers"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="purchase"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="return-sale"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="return-purchase"
        options={{
          href: null,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
