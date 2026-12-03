import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, sizes } from '../theme';
import type { MaterialIconName } from './AppButton';

export interface IconButtonProps {
  icon: MaterialIconName;
  onPress: () => void;
  accessibilityLabel: string;
  tone?: 'surface' | 'subtle' | 'primary';
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  tone = 'subtle',
  size = 20,
  disabled = false,
  style,
}: IconButtonProps) {
  const isPrimary = tone === 'primary';
  const baseBg =
    tone === 'primary'
      ? colors.primary
      : tone === 'surface'
        ? colors.surfaceContainerLowest
        : colors.surfaceContainerLow;
  const pressedBg = isPrimary ? colors.primaryContainer : colors.surfaceContainer;
  const iconColor = isPrimary ? colors.onPrimary : colors.onSurface;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed && !disabled ? pressedBg : baseBg,
          borderColor: isPrimary ? 'transparent' : colors.outlineVariant,
          borderWidth: isPrimary ? 0 : 1,
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      <MaterialIcons name={icon} size={size} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizes.iconButton,
    height: sizes.iconButton,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
