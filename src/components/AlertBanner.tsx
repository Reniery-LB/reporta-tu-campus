import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme';
import type { MaterialIconName } from './AppButton';
import { AppText } from './AppText';

export type AlertBannerVariant = 'error' | 'info' | 'warning' | 'success';

export interface AlertBannerProps {
  variant?: AlertBannerVariant;
  title?: string;
  message: string;
  style?: StyleProp<ViewStyle>;
}

const alertConfig: Record<
  AlertBannerVariant,
  {
    bg: string;
    fg: string;
    icon: MaterialIconName;
  }
> = {
  error: {
    bg: colors.errorContainer,
    fg: colors.onErrorContainer,
    icon: 'error-outline',
  },
  info: {
    bg: colors.infoContainer,
    fg: colors.onInfoContainer,
    icon: 'info-outline',
  },
  warning: {
    bg: colors.warningContainer,
    fg: colors.onWarningContainer,
    icon: 'warning-amber',
  },
  success: {
    bg: colors.successContainer,
    fg: colors.onSuccessContainer,
    icon: 'check-circle-outline',
  },
};

export function AlertBanner({
  variant = 'info',
  title,
  message,
  style,
}: AlertBannerProps) {
  const config = alertConfig[variant];

  return (
    <View
      accessibilityRole="alert"
      style={[styles.container, { backgroundColor: config.bg }, style]}
    >
      <MaterialIcons name={config.icon} size={20} color={config.fg} style={styles.icon} />
      <View style={styles.content}>
        {title ? (
          <AppText variant="labelLg" color={config.fg}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="bodySm" color={config.fg}>
          {message}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
    padding: spacing.gutterMd,
    borderRadius: radius.md,
  },
  icon: {
    marginTop: 2,
  },
  content: {
    flex: 1,
    gap: 2,
  },
});
