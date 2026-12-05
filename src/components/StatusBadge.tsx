import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, radius, spacing, statusColors } from '../theme';
import type { ReportStatus } from '../types';
import type { MaterialIconName } from './AppButton';
import { AppText } from './AppText';

const statusIcons: Record<ReportStatus, MaterialIconName> = {
  PENDING: 'schedule',
  IN_PROGRESS: 'build',
  RESOLVED: 'check-circle-outline',
};

export interface StatusBadgeProps {
  status: ReportStatus;
  style?: StyleProp<ViewStyle>;
}

export function StatusBadge({ status, style }: StatusBadgeProps) {
  const palette = statusColors[status];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.background },
        style,
      ]}
    >
      <MaterialIcons name={statusIcons[status]} size={14} color={palette.text} />
      <AppText variant="labelMd" color={palette.text}>
        {brand.statusLabels[status]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.gutterXs,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
});
