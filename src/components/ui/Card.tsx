import React from 'react';
import { View, StyleSheet, ViewStyle, Text, TextStyle, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/colors';
import { Radius, Spacing } from '../../constants/sizes';
import { BlurView } from 'expo-blur';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'elevated' | 'flat' | 'glass';
  onPress?: () => void;
  padding?: number;
}

export const Card = ({ 
  children, 
  style, 
  variant = 'elevated', 
  onPress,
  padding = Spacing.lg 
}: CardProps) => {
  const containerStyle = [
    styles.card,
    variant === 'elevated' && styles.elevated,
    variant === 'flat' && styles.flat,
    variant === 'glass' && styles.glass,
    { padding },
    style,
  ] as ViewStyle[];

  if (variant === 'glass') {
    return (
      <View style={[styles.card, styles.glass, { padding, overflow: 'hidden' }, style]}>
        <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
        {onPress ? (
          <TouchableOpacity onPress={onPress}>{children}</TouchableOpacity>
        ) : (
          children
        )}
      </View>
    );
  }

  if (onPress) {
    return (
      <TouchableOpacity style={containerStyle} onPress={onPress} activeOpacity={0.8}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={containerStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  elevated: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 8,
  },
  flat: {
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
  },
});
