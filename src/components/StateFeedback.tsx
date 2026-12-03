import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, colors, radius, spacing } from '../theme';
import { AppButton, type MaterialIconName } from './AppButton';
import { AppCard } from './AppCard';
import { AppText } from './AppText';

export interface EmptyStateCardProps {
  icon?: MaterialIconName;
  title: string;
  description: string;
  actionLabel?: string;
  actionIcon?: MaterialIconName;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyStateCard({
  icon = 'add-a-photo',
  title,
  description,
  actionLabel,
  actionIcon,
  onActionPress,
  style,
}: EmptyStateCardProps) {
  return (
    <AppCard variant="prominent" style={[styles.centeredCard, style]}>
      <View style={[styles.iconCircleLarge, { backgroundColor: colors.secondaryContainer }]}>
        <MaterialIcons name={icon} size={36} color={colors.primary} />
      </View>

      <View style={styles.textGroup}>
        <AppText variant="headlineMd" color="onSurface" align="center">
          {title}
        </AppText>
        <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
          {description}
        </AppText>
      </View>

      {actionLabel && onActionPress ? (
        <AppButton
          label={actionLabel}
          leftIcon={actionIcon}
          onPress={onActionPress}
        />
      ) : null}
    </AppCard>
  );
}

export interface ErrorStateCardProps {
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ErrorStateCard({
  title = 'Sin conexión a internet',
  description,
  retryLabel = brand.actions.retry,
  onRetry,
  style,
}: ErrorStateCardProps) {
  return (
    <AppCard variant="error" style={[styles.centeredCard, style]}>
      <View style={[styles.iconCircleMedium, { backgroundColor: colors.errorContainer }]}>
        <MaterialIcons name="wifi-off" size={28} color={colors.onErrorContainer} />
      </View>

      <View style={styles.textGroup}>
        <AppText variant="titleLg" color="onSurface" align="center">
          {title}
        </AppText>
        <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
          {description}
        </AppText>
      </View>

      {onRetry ? (
        <AppButton
          label={retryLabel}
          leftIcon="refresh"
          variant="destructiveSolid"
          size="md"
          fullWidth={false}
          onPress={onRetry}
        />
      ) : null}
    </AppCard>
  );
}

export interface SuccessStateCardProps {
  title: string;
  description: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SuccessStateCard({
  title,
  description,
  actionLabel,
  onActionPress,
  style,
}: SuccessStateCardProps) {
  return (
    <AppCard variant="prominent" style={[styles.centeredCard, style]}>
      <View style={[styles.iconCircleMedium, { backgroundColor: colors.successContainer }]}>
        <MaterialIcons name="check-circle-outline" size={32} color={colors.onSuccessContainer} />
      </View>

      <View style={styles.textGroup}>
        <AppText variant="headlineMd" color="onSurface" align="center">
          {title}
        </AppText>
        <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
          {description}
        </AppText>
      </View>

      {actionLabel && onActionPress ? (
        <AppButton label={actionLabel} onPress={onActionPress} />
      ) : null}
    </AppCard>
  );
}

export interface LoadingStateCardProps {
  message?: string;
  showSkeleton?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LoadingStateCard({
  message = 'Actualizando reportes del campus...',
  showSkeleton = true,
  style,
}: LoadingStateCardProps) {
  return (
    <AppCard style={[styles.loadingCard, style]}>
      <View style={styles.loadingHeader}>
        <ActivityIndicator size="small" color={colors.primary} />
        <AppText variant="labelMd" color="primary">
          {message}
        </AppText>
      </View>

      {showSkeleton ? (
        <>
          <View style={styles.skeletonMedia} />
          <View style={styles.skeletonLines}>
            <View style={[styles.skeletonLine, { width: '35%', height: 14 }]} />
            <View style={[styles.skeletonLine, { width: '78%', height: 18 }]} />
            <View style={[styles.skeletonLine, { width: '52%', height: 14 }]} />
          </View>
        </>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  centeredCard: {
    padding: spacing.gutterXl,
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  iconCircleLarge: {
    width: 76,
    height: 76,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleMedium: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    gap: spacing.gutterXs,
    width: '100%',
  },
  loadingCard: {
    gap: spacing.gutterMd,
  },
  loadingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  skeletonMedia: {
    height: 124,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainer,
  },
  skeletonLines: {
    gap: spacing.gutterSm,
  },
  skeletonLine: {
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceContainer,
  },
});
