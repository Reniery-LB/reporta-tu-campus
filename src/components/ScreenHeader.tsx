import { MaterialIcons } from '@expo/vector-icons';
import React, { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, radius, spacing } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  institutionLabel?: string;
  showBrandMark?: boolean;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  rightSlot?: ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  institutionLabel,
  showBrandMark = false,
  onBackPress,
  backAccessibilityLabel = 'Volver',
  rightSlot,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const topLabel = institutionLabel ?? (showBrandMark ? brand.defaultCampusLabel : undefined);

  return (
    <View style={[styles.wrapper, { paddingTop: Math.max(insets.top, spacing.gutterMd) }]}>
      <View style={styles.row}>
        <View style={styles.left}>
          {onBackPress ? (
            <IconButton
              icon="arrow-back"
              onPress={onBackPress}
              accessibilityLabel={backAccessibilityLabel}
            />
          ) : showBrandMark ? (
            <View style={styles.brandBadge}>
              <MaterialIcons name="apartment" size={22} color={colors.onPrimary} />
            </View>
          ) : null}

          <View style={styles.titles}>
            {topLabel ? (
              <AppText variant="labelMd" color="primary" numberOfLines={1}>
                {topLabel}
              </AppText>
            ) : null}
            <AppText variant="headlineMd" color="onSurface" numberOfLines={1}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="bodySm" color="onSurfaceVariant" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
        </View>

        {rightSlot ? <View style={styles.right}>{rightSlot}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    minWidth: 0,
  },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    flex: 1,
    minWidth: 0,
  },
  right: {
    flexShrink: 0,
  },
});
