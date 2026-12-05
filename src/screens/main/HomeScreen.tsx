import { MaterialIcons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  EmptyStateCard,
  ErrorStateCard,
  FilterChip,
  IconButton,
  LoadingStateCard,
  ReportCard,
  ScreenHeader,
  type FilterChipTone,
} from '../../components';
import { useAuth } from '../../context';
import { getErrorMessage, reportsService } from '../../services';
import { brand, colors, radius, spacing } from '../../theme';
import type {
  MainTabParamList,
  Report,
  ReportCategory,
  ReportStatus,
  RootStackParamList,
} from '../../types';
import { matchesUserInstitution } from '../../utils/formatters';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

const CATEGORY_OPTIONS: { value: ReportCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Todas' },
  { value: 'LIGHTING', label: brand.categoryLabels.LIGHTING },
  { value: 'WATER_LEAK', label: brand.categoryLabels.WATER_LEAK },
  { value: 'FURNITURE', label: brand.categoryLabels.FURNITURE },
  { value: 'CLASSROOM', label: brand.categoryLabels.CLASSROOM },
  { value: 'CLEANING', label: brand.categoryLabels.CLEANING },
  { value: 'OTHER', label: brand.categoryLabels.OTHER },
];

const STATUS_OPTIONS: {
  value: ReportStatus | 'ALL';
  label: string;
  tone: FilterChipTone;
}[] = [
  { value: 'ALL', label: 'Todos', tone: 'secondary' },
  { value: 'PENDING', label: brand.statusLabels.PENDING, tone: 'warning' },
  { value: 'IN_PROGRESS', label: brand.statusLabels.IN_PROGRESS, tone: 'info' },
  { value: 'RESOLVED', label: brand.statusLabels.RESOLVED, tone: 'success' },
];

export function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const institutionLabel = user?.institutionName || brand.defaultCampusLabel;

  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | 'ALL'>('ALL');
  const hasLoadedRef = useRef(false);

  const fetchReports = useCallback(
    async (mode: 'initial' | 'refresh') => {
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await reportsService.getCampusReports({
          institutionId: user?.institutionId || undefined,
        });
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
      void fetchReports(hasLoadedRef.current ? 'refresh' : 'initial');
    }, [fetchReports]),
  );

  const filteredReports = useMemo(() => {
    return reports.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedStatus !== 'ALL' && item.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [reports, selectedCategory, selectedStatus]);

  const hasActiveFilters = selectedCategory !== 'ALL' || selectedStatus !== 'ALL';

  const handleResetFilters = () => {
    setSelectedCategory('ALL');
    setSelectedStatus('ALL');
  };

  const renderListHeader = () => (
    <View style={styles.headerSections}>
      <Pressable
        onPress={() => navigation.navigate('CreateReport')}
        accessibilityRole="button"
        accessibilityLabel={brand.actions.createReport}
        style={({ pressed }) => [styles.ctaBanner, pressed && styles.ctaBannerPressed]}
      >
        <View style={styles.ctaLeft}>
          <View style={styles.ctaIconBox}>
            <MaterialIcons name="add-a-photo" size={24} color={colors.onPrimary} />
          </View>
          <View style={styles.ctaTexts}>
            <AppText variant="titleMd" color="onPrimary">
              ¿Viste algún problema?
            </AppText>
            <AppText variant="bodySm" color="onPrimaryContainer">
              Toma una foto y repórtalo al instante
            </AppText>
          </View>
        </View>
        <View style={styles.ctaPill}>
          <AppText variant="labelMd" color="primary">
            {brand.actions.createReport}
          </AppText>
        </View>
      </Pressable>

      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORY_OPTIONS.map((option) => (
            <FilterChip
              key={option.value}
              label={option.label}
              selected={selectedCategory === option.value}
              tone="primary"
              onPress={() => setSelectedCategory(option.value)}
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          <AppText variant="labelMd" color="onSurfaceVariant" style={styles.statusFilterLabel}>
            Estado:
          </AppText>
          {STATUS_OPTIONS.map((option) => (
            <FilterChip
              key={option.value}
              label={option.label}
              selected={selectedStatus === option.value}
              tone={option.tone}
              onPress={() => setSelectedStatus(option.value)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  const renderEmptyState = () => {
    if (isLoading) {
      return <LoadingStateCard message="Actualizando reportes del campus..." />;
    }

    if (errorMessage) {
      return (
        <ErrorStateCard
          title="No pudimos cargar los reportes"
          description={errorMessage}
          onRetry={() => void fetchReports('initial')}
        />
      );
    }

    if (hasActiveFilters) {
      return (
        <EmptyStateCard
          icon="filter-list-off"
          title="Sin coincidencias"
          description="No encontramos reportes con los filtros seleccionados en tu campus."
          actionLabel="Limpiar filtros"
          onActionPress={handleResetFilters}
        />
      );
    }

    return (
      <EmptyStateCard
        icon="add-a-photo"
        title="Aún no hay reportes recientes"
        description={`Sé la primera persona en reportar una incidencia de infraestructura en ${institutionLabel}.`}
        actionLabel={brand.actions.createReport}
        actionIcon="photo-camera"
        onActionPress={() => navigation.navigate('CreateReport')}
      />
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        showBrandMark
        institutionLabel={institutionLabel}
        title="Reportes recientes"
        rightSlot={
          <IconButton
            icon="refresh"
            onPress={() => void fetchReports('refresh')}
            disabled={isLoading || isRefreshing}
            accessibilityLabel="Refrescar reportes"
          />
        }
      />

      <FlatList
        data={errorMessage ? [] : filteredReports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            variant="feed"
            onPress={() =>
              navigation.navigate('ReportDetail', {
                reportId: item.id,
                initialReport: item,
              })
            }
          />
        )}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void fetchReports('refresh')}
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
  listContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
    flexGrow: 1,
  },
  headerSections: {
    gap: spacing.gutterLg,
    marginBottom: spacing.gutterLg,
  },
  ctaBanner: {
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    padding: spacing.gutterLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
  },
  ctaBannerPressed: {
    backgroundColor: colors.primaryContainer,
  },
  ctaLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    minWidth: 0,
  },
  ctaIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTexts: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  ctaPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLowest,
  },
  filtersContainer: {
    gap: spacing.gutterMd,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    paddingVertical: 2,
  },
  statusFilterLabel: {
    marginRight: spacing.gutterXs,
  },
  separator: {
    height: spacing.gutterLg,
  },
});
