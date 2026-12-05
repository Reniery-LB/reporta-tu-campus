import { MaterialIcons } from '@expo/vector-icons';
import React, { type ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radius, sizes, spacing } from '../theme';
import { AppText } from './AppText';

export type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

export type AppButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'destructiveSolid';

export type AppButtonSize = 'md' | 'lg';

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  leftIcon?: MaterialIconName;
  rightIcon?: MaterialIconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const variantStyles: Record<
  AppButtonVariant,
  {
    bg: string;
    pressedBg: string;
    text: string;
    border?: string;
  }
> = {
  primary: {
    bg: colors.primary,
    pressedBg: colors.primaryContainer,
    text: colors.onPrimary,
  },
  secondary: {
    bg: colors.surfaceContainerLow,
    pressedBg: colors.surfaceContainer,
    text: colors.onSurface,
    border: colors.outlineVariant,
  },
  outline: {
    bg: colors.surfaceContainerLowest,
    pressedBg: colors.surfaceContainerLow,
    text: colors.primary,
    border: colors.outlineVariant,
  },
  ghost: {
    bg: 'transparent',
    pressedBg: colors.surfaceContainerLow,
    text: colors.primary,
  },
  destructive: {
    bg: colors.errorContainer,
    pressedBg: colors.error,
    text: colors.onErrorContainer,
  },
  destructiveSolid: {
    bg: colors.error,
    pressedBg: colors.onErrorContainer,
    text: colors.onError,
  },
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const palette = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' ? styles.sizeLg : styles.sizeMd,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: pressed && !isDisabled ? palette.pressedBg : palette.bg,
          borderColor: palette.border ?? 'transparent',
          borderWidth: palette.border ? 1 : 0,
        },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {({ pressed }) => {
        const contentColor =
          variant === 'destructive' && pressed && !isDisabled ? colors.onError : palette.text;

        return (
          <>
            {loading ? (
              <ActivityIndicator size="small" color={contentColor} />
            ) : leftIcon ? (
              <MaterialIcons name={leftIcon} size={20} color={contentColor} />
            ) : null}
            <AppText variant="labelLg" color={contentColor}>
              {label}
            </AppText>
            {!loading && rightIcon ? (
              <MaterialIcons name={rightIcon} size={20} color={contentColor} />
            ) : null}
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterSm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.gutterXl,
  },
  sizeLg: {
    minHeight: sizes.buttonHeight,
    paddingVertical: spacing.gutterMd,
  },
  sizeMd: {
    minHeight: sizes.buttonHeightCompact,
    paddingVertical: 10,
    paddingHorizontal: spacing.gutterLg,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.55,
  },
});
