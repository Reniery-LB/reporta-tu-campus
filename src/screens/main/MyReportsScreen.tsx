import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import {
  AppText,
  EmptyStateCard,
  ErrorStateCard,
  LoadingStateCard,
  ReportCard,
  ScreenHeader,
} from '../../components';
import { useAuth } from '../../context';
import { getErrorMessage, reportsService } from '../../services';
import { brand, colors, radius, spacing } from '../../theme';
import type { MainTabParamList, Report, RootStackParamList } from '../../types';
import { matchesUserInstitution } from '../../utils/formatters';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'MyReports'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MyReportsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const institutionLabel = user?.institutionName || brand.defaultCampusLabel;

  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const fetchMyReports = useCallback(
    async (mode: 'initial' | 'refresh') => {
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await reportsService.getMyReports();
        const scoped = data.filter((item) => matchesUserInstitution(item, user));
        setReports(scoped);
        hasLoadedRef.current = true;
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [user],
  );

  useFocusEffect(
    useCallback(() => {
      void fetchMyReports(hasLoadedRef.current ? 'refresh' : 'initial');
    }, [fetchMyReports]),
  );

  const summary = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;

    for (const item of reports) {
      if (item.status === 'PENDING') {
        pending += 1;
      } else if (item.status === 'IN_PROGRESS') {
        inProgress += 1;
      } else if (item.status === 'RESOLVED') {
        resolved += 1;
      }
    }

    return { pending, inProgress, resolved };
  }, [reports]);

  const renderSummaryStrip = () => {
    if (isLoading || errorMessage || reports.length === 0) {
      return undefined;
    }

    return (
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <AppText variant="headlineMd" color="warning">
            {summary.pending}
          </AppText>
          <AppText variant="labelMd" color="onSurfaceVariant" numberOfLines={1}>
            {brand.statusLabels.PENDING}
          </AppText>
        </View>
        <View style={styles.summaryCard}>
          <AppText variant="headlineMd" color="info">
            {summary.inProgress}
          </AppText>
          <AppText variant="labelMd" color="onSurfaceVariant" numberOfLines={1}>
            {brand.statusLabels.IN_PROGRESS}
          </AppText>
        </View>
        <View style={styles.summaryCard}>
          <AppText variant="headlineMd" color="success">
            {summary.resolved}
          </AppText>
          <AppText variant="labelMd" color="onSurfaceVariant" numberOfLines={1}>
            {brand.statusLabels.RESOLVED}
          </AppText>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (isLoading) {
      return <LoadingStateCard message="Cargando tus reportes..." />;
    }

    if (errorMessage) {
      return (
        <ErrorStateCard
          title="No pudimos cargar tus reportes"
          description={errorMessage}
          onRetry={() => void fetchMyReports('initial')}
        />
      );
    }

    return (
      <View style={styles.emptyCentered}>
        <EmptyStateCard
          icon="add-a-photo"
          title="Aún no tienes reportes"
          description="Si encuentras una luminaria fundida, una fuga o mobiliario dañado, toma una foto y crea tu primer reporte."
          actionLabel={brand.actions.createFirstReport}
          actionIcon="photo-camera"
          onActionPress={() => navigation.navigate('CreateReport')}
        />
      </View>
    );
  };

  const countBadgeActive = reports.length > 0;

  return (
    <View style={styles.container}>
      <ScreenHeader
        showBrandMark
        institutionLabel={institutionLabel}
        title="Mis reportes"
        rightSlot={
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: countBadgeActive
                  ? colors.secondaryContainer
                  : colors.surfaceContainer,
              },
            ]}
          >
            <AppText
              variant="labelMd"
              color={countBadgeActive ? 'onSecondaryContainer' : 'onSurfaceVariant'}
            >
              {reports.length}
            </AppText>
          </View>
        }
      />

      <FlatList
        data={errorMessage ? [] : reports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            variant="compact"
            onPress={() =>
              navigation.navigate('ReportDetail', {
                reportId: item.id,
                initialReport: item,
              })
            }
          />
        )}
        ListHeaderComponent={renderSummaryStrip()}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void fetchMyReports('refresh')}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  countBadge: {
    minWidth: 28,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
    flexGrow: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    marginBottom: spacing.gutterLg,
  },
  summaryCard: {
    flex: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    paddingVertical: spacing.gutterMd,
    paddingHorizontal: spacing.gutterSm,
    alignItems: 'center',
    gap: 2,
  },
  emptyCentered: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.gutterLg,
  },
  separator: {
    height: spacing.gutterMd,
  },
});
