import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import type { Report } from '../types';
import { formatShortDate } from '../utils/formatters';
import { AppCard } from './AppCard';
import { AppText } from './AppText';
import { CategoryBadge } from './CategoryBadge';
import { StatusBadge } from './StatusBadge';

export type ReportCardVariant = 'feed' | 'compact';

export interface ReportCardProps {
  report: Report;
  variant?: ReportCardVariant;
  onPress: () => void;
}

export function ReportCard({ report, variant = 'feed', onPress }: ReportCardProps) {
  const [imageError, setImageError] = useState(false);
  const hasValidPhoto = Boolean(report.photoUrl?.trim()) && !imageError;
  const formattedDate = formatShortDate(report.createdAt);

  if (variant === 'compact') {
    return (
      <AppCard
        padded={false}
        onPress={onPress}
        accessibilityLabel={`Ver detalle de ${report.title}`}
        style={styles.compactCard}
      >
        <View style={styles.compactRow}>
          <View style={styles.compactThumbWrapper}>
            {hasValidPhoto ? (
              <Image
                source={{ uri: report.photoUrl }}
                style={styles.compactThumb}
                resizeMode="cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <View style={styles.photoFallback}>
                <MaterialIcons name="photo" size={24} color={colors.outline} />
              </View>
            )}
          </View>

          <View style={styles.compactContent}>
            <View style={styles.compactTopRow}>
              <StatusBadge status={report.status} />
              <AppText variant="monoSm" color="onSurfaceVariant">
                {formattedDate}
              </AppText>
            </View>
            <AppText variant="titleMd" color="onSurface" numberOfLines={1}>
              {report.title}
            </AppText>
            <AppText variant="bodySm" color="onSurfaceVariant" numberOfLines={1}>
              {report.location}
            </AppText>
          </View>

          <MaterialIcons name="chevron-right" size={22} color={colors.outline} />
        </View>
      </AppCard>
    );
  }

  return (
    <AppCard
      padded={false}
      onPress={onPress}
      accessibilityLabel={`Ver detalle de ${report.title}`}
    >
      <View style={styles.feedMediaWrapper}>
        {hasValidPhoto ? (
          <Image
            source={{ uri: report.photoUrl }}
            style={styles.feedImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.photoFallback}>
            <MaterialIcons name="image-not-supported" size={32} color={colors.outline} />
            <AppText variant="bodySm" color="outline">
              Sin vista previa de imagen
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.feedBody}>
        <View style={styles.badgesRow}>
          <CategoryBadge category={report.category} />
          <StatusBadge status={report.status} />
        </View>

        <AppText variant="titleLg" color="onSurface" numberOfLines={2}>
          {report.title}
        </AppText>

        <View style={styles.metaRow}>
          <View style={styles.locationGroup}>
            <MaterialIcons name="location-on" size={16} color={colors.onSurfaceVariant} />
            <AppText
              variant="bodySm"
              color="onSurfaceVariant"
              numberOfLines={1}
              style={styles.locationText}
            >
              {report.location}
            </AppText>
          </View>
          <AppText variant="monoSm" color="onSurfaceVariant">
            {formattedDate}
          </AppText>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  feedMediaWrapper: {
    height: 176,
    backgroundColor: colors.surfaceContainerLow,
    overflow: 'hidden',
  },
  feedImage: {
    width: '100%',
    height: '100%',
  },
  photoFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterXs,
    backgroundColor: colors.surfaceContainerLow,
  },
  feedBody: {
    padding: spacing.gutterLg,
    gap: spacing.gutterSm,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    flexWrap: 'wrap',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    paddingTop: spacing.gutterXs,
  },
  locationGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
    minWidth: 0,
  },
  locationText: {
    flex: 1,
  },
  compactCard: {
    padding: spacing.gutterMd,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  compactThumbWrapper: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
  },
  compactThumb: {
    width: '100%',
    height: '100%',
  },
  compactContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.gutterXs,
  },
  compactTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
});
