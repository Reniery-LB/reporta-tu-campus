import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme';

export type AppCardVariant = 'default' | 'prominent' | 'error';

export interface AppCardProps {
  children: ReactNode;
  variant?: AppCardVariant;
  padded?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppCard({
  children,
  variant = 'default',
  padded = true,
  onPress,
  accessibilityLabel,
  style,
}: AppCardProps) {
  const baseStyle: StyleProp<ViewStyle> = [
    styles.card,
    variant === 'prominent' && styles.prominent,
    variant === 'error' && styles.error,
    padded && styles.padded,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [baseStyle, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    overflow: 'hidden',
  },
  prominent: {
    borderRadius: radius.xl,
  },
  error: {
    borderRadius: radius.xl,
    borderColor: colors.error,
  },
  padded: {
    padding: spacing.gutterLg,
  },
  pressed: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceContainerLow,
  },
});
