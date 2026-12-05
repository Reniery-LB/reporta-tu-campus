import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, colors, radius } from '../theme';
import type { ReportCategory } from '../types';
import { AppText } from './AppText';

export interface CategoryBadgeProps {
  category: ReportCategory;
  style?: StyleProp<ViewStyle>;
}

export function CategoryBadge({ category, style }: CategoryBadgeProps) {
  return (
    <View style={[styles.badge, style]}>
      <AppText variant="labelMd" color="onSecondaryContainer">
        {brand.categoryLabels[category]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
  },
});
