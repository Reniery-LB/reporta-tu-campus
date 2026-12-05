import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';

export type FilterChipTone = 'primary' | 'secondary' | 'warning' | 'info' | 'success';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  tone?: FilterChipTone;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

const toneStyles: Record<
  FilterChipTone,
  {
    activeBg: string;
    activeText: string;
    activeBorder: string;
    inactiveBg: string;
    inactiveText: string;
    inactiveBorder: string;
  }
> = {
  primary: {
    activeBg: colors.primary,
    activeText: colors.onPrimary,
    activeBorder: colors.primary,
    inactiveBg: colors.surfaceContainerLowest,
    inactiveText: colors.onSurfaceVariant,
    inactiveBorder: colors.outlineVariant,
  },
  secondary: {
    activeBg: colors.secondaryContainer,
    activeText: colors.onSecondaryContainer,
    activeBorder: colors.secondary,
    inactiveBg: colors.surfaceContainerLowest,
    inactiveText: colors.onSurfaceVariant,
    inactiveBorder: colors.outlineVariant,
  },
  warning: {
    activeBg: colors.warningContainer,
    activeText: colors.onWarningContainer,
    activeBorder: colors.warning,
    inactiveBg: colors.warningContainer,
    inactiveText: colors.onWarningContainer,
    inactiveBorder: 'transparent',
  },
  info: {
    activeBg: colors.infoContainer,
    activeText: colors.onInfoContainer,
    activeBorder: colors.info,
    inactiveBg: colors.infoContainer,
    inactiveText: colors.onInfoContainer,
    inactiveBorder: 'transparent',
  },
  success: {
    activeBg: colors.successContainer,
    activeText: colors.onSuccessContainer,
    activeBorder: colors.success,
    inactiveBg: colors.successContainer,
    inactiveText: colors.onSuccessContainer,
    inactiveBorder: 'transparent',
  },
};

export function FilterChip({
  label,
  selected = false,
  tone = 'primary',
  onPress,
  style,
}: FilterChipProps) {
  const palette = toneStyles[tone];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? palette.activeBg : palette.inactiveBg,
          borderColor: selected ? palette.activeBorder : palette.inactiveBorder,
          borderWidth: selected && tone !== 'primary' ? 1.5 : 1,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <AppText variant="labelMd" color={selected ? palette.activeText : palette.inactiveText}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: spacing.gutterSm,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
