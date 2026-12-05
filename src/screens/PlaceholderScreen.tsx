import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard, AppText, StatusBadge } from '../components';
import { brand, colors, radius, spacing } from '../theme';

export interface PlaceholderAction {
  label: string;
  onPress: () => void;
}

interface PlaceholderScreenProps {
  title: string;
  subtitle: string;
  stageNote: string;
  actions?: PlaceholderAction[];
}

export function PlaceholderScreen({
  title,
  subtitle,
  stageNote,
  actions = [],
}: PlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <AppCard variant="prominent" style={styles.card}>
          <View style={styles.badge}>
            <AppText variant="labelMd" color="primary">
              {brand.appName}
            </AppText>
          </View>

          <AppText variant="headlineLg" color="onSurface">
            {title}
          </AppText>
          <AppText variant="bodyLg" color="onSurfaceVariant">
            {subtitle}
          </AppText>
          <AppText variant="bodySm" color="outline">
            {stageNote}
          </AppText>

          <View style={styles.statusRow}>
            <StatusBadge status="PENDING" />
            <StatusBadge status="IN_PROGRESS" />
            <StatusBadge status="RESOLVED" />
          </View>

          {actions.length > 0 ? (
            <View style={styles.actions}>
              {actions.map((action, index) => (
                <AppButton
                  key={action.label}
                  label={action.label}
                  variant={index === 0 ? 'primary' : 'outline'}
                  onPress={action.onPress}
                />
              ))}
            </View>
          ) : null}
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
  },
  card: {
    padding: spacing.gutterXl,
    gap: spacing.gutterMd,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterXs,
    borderRadius: radius.full,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  actions: {
    marginTop: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
});
