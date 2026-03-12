import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout, Radius, Spacing } from '../../constants/sizes';
// import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const TabButton = ({ 
  isFocused, 
  options, 
  onPress, 
  onLongPress, 
  route 
}: { 
  isFocused: boolean; 
  options: any; 
  onPress: () => void; 
  onLongPress: () => void; 
  route: any 
}) => {
  // const scale = useSharedValue(1);

  // const animatedStyle = useAnimatedStyle(() => {
  //   return {
  //     transform: [{ scale: scale.value }],
  //   };
  // });

  const handlePress = () => {
    // scale.value = withSpring(0.9, {}, () => {
    //   scale.value = withSpring(1);
    // });
    onPress();
  };

  const getIconName = (routeName: string, isFocused: boolean) => {
    switch (routeName) {
      case 'dashboard': return isFocused ? 'home' : 'home-outline';
      case 'inventory': return isFocused ? 'cube' : 'cube-outline';
      case 'pos': return 'barcode-outline';
      case 'invoices': return isFocused ? 'receipt' : 'receipt-outline';
      case 'reports': return isFocused ? 'stats-chart' : 'stats-chart-outline';
      case 'more': return isFocused ? 'grid' : 'grid-outline';
      default: return 'square-outline';
    }
  };

  // Special case for POS/Barcode button
  if (route.name === 'pos') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        onLongPress={onLongPress}
        style={styles.posButtonContainer}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.gradientMid]}
          style={styles.posButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="barcode-outline" size={32} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const iconName = getIconName(route.name, isFocused);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel}
      testID={options.tabBarTestID}
      onPress={handlePress}
      onLongPress={onLongPress}
      style={styles.tabButton}
    >
      <View style={[styles.iconContainer]}>
        {isFocused && (
          <LinearGradient
            colors={[Colors.primary, Colors.gradientMid]}
            style={styles.activeIndicator}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        )}
        <Ionicons 
          name={iconName as any} 
          size={24} 
          color={isFocused ? '#FFF' : Colors.textSecondary} 
          style={{ zIndex: 2 }}
        />
      </View>
    </TouchableOpacity>
  );
};

export const BottomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={[styles.blurContainer, { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEEEEE' }]}>
          <View style={styles.content}>
            {state.routes.map((route, index) => {
              // ... existing mapping logic ...
              const { options } = descriptors[route.key];
              
              if (options.tabBarButton && options.tabBarButton() === null) {
                return null;
              }

              const isFocused = state.index === index;

              const onPress = () => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });

                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              const onLongPress = () => {
                navigation.emit({
                  type: 'tabLongPress',
                  target: route.key,
                });
              };

              return (
                <TabButton
                  key={route.key}
                  isFocused={isFocused}
                  options={options}
                  onPress={onPress}
                  onLongPress={onLongPress}
                  route={route}
                />
              );
            })}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BlurView intensity={80} tint="light" style={styles.blurContainer}>
        <View style={styles.content}>
            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key];
              
              // Skip if tabBarButton is hidden (returns null or false)
              // We check if it's a function that returns null, or if display is none
              if (options.tabBarButton && options.tabBarButton() === null) {
                return null;
              }

              const isFocused = state.index === index;

              const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const onLongPress = () => {
              navigation.emit({
                type: 'tabLongPress',
                target: route.key,
              });
            };

            return (
              <TabButton
                key={route.key}
                isFocused={isFocused}
                options={options}
                onPress={onPress}
                onLongPress={onLongPress}
                route={route}
              />
            );
          })}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blurContainer: {
    borderRadius: 40,
    // overflow: 'hidden', // Removed to allow floating button
    backgroundColor: 'rgba(255,255,255,0.85)',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    width: '100%',
    maxWidth: 500, // Limit width on tablets
  },
  content: {
    flexDirection: 'row',
    height: 70,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 22,
    opacity: 1,
  },
  posButtonContainer: {
    top: -25, // Lift it up
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  posButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15, // Increased to be above tab bar
    borderWidth: 4,
    borderColor: '#F5F6F8', // Match app background to look clean
  },
});
