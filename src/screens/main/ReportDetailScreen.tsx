import { MaterialIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertBanner,
  AppButton,
  AppCard,
  AppText,
  CategoryBadge,
  ConfirmDialog,
  ErrorStateCard,
  LoadingStateCard,
  ScreenHeader,
  StatusBadge,
  SuccessStateCard,
} from '../../components';
import { useAuth } from '../../context';
import { getErrorMessage, reportsService } from '../../services';
import { brand, colors, radius, sizes, spacing, statusColors } from '../../theme';
import type { Report, ReportStatus, RootStackParamList } from '../../types';
import {
  formatFullDateTime,
  formatReportFolio,
  isReportAuthor,
} from '../../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportDetail'>;

const STATUS_SEQUENCE: ReportStatus[] = ['PENDING', 'IN_PROGRESS', 'RESOLVED'];

interface ActionFeedback {
  variant: 'success' | 'error';
  title: string;
  message: string;
}

export function ReportDetailScreen({ navigation, route }: Props) {
  const { reportId, initialReport } = route.params;
  const { user } = useAuth();

  const [report, setReport] = useState<Report | null>(initialReport ?? null);
  const [isLoading, setIsLoading] = useState(!initialReport);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState<ReportStatus | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<ActionFeedback | null>(null);

  const fetchDetail = useCallback(
    async (mode: 'initial' | 'refresh') => {
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else if (!initialReport) {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const latest = await reportsService.getReportById(reportId);
        setReport(latest);
        setImageError(false);
      } catch (error) {
        if (!report) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [initialReport, report, reportId],
  );

  useEffect(() => {
    void fetchDetail(initialReport ? 'refresh' : 'initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportId]);

  const authorOwned = report ? isReportAuthor(report, user) : false;
  const folio = formatReportFolio(report?.id ?? reportId);
  const isBusy = updatingStatus !== null || isDeleting;

  const handleUpdateStatus = async (nextStatus: ReportStatus) => {
    if (!report || !authorOwned || isBusy || report.status === nextStatus) {
      return;
    }

    setActionFeedback(null);
    setUpdatingStatus(nextStatus);

    try {
      const updated = await reportsService.updateReportStatus(report.id, nextStatus);
      setReport((prev) => (prev ? { ...prev, ...updated, status: updated.status } : updated));
      setActionFeedback({
        variant: 'success',
        title: 'Estado actualizado',
        message: `El reporte ahora se encuentra en estado «${brand.statusLabels[nextStatus]}».`,
      });
    } catch (error) {
      setActionFeedback({
        variant: 'error',
        title: 'No se pudo actualizar el estado',
        message: getErrorMessage(error),
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!report || !authorOwned || isDeleting) {
      return;
    }

    setActionFeedback(null);
    setIsDeleting(true);

    try {
      await reportsService.deleteReport(report.id);
      setDeleteDialogOpen(false);
      setIsDeleted(true);
    } catch (error) {
      setDeleteDialogOpen(false);
      setActionFeedback({
        variant: 'error',
        title: 'No se pudo eliminar el reporte',
        message: getErrorMessage(error),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isDeleted) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScreenHeader
          title="Reporte eliminado"
          onBackPress={() => navigation.goBack()}
          backAccessibilityLabel="Volver al listado"
        />
        <View style={styles.deletedContainer}>
          <SuccessStateCard
            title="Reporte eliminado"
            description={`El reporte ${folio} fue eliminado permanentemente y ya no se mostrará en tu campus.`}
            actionLabel="Volver al listado"
            onActionPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScreenHeader
        title="Detalle del reporte"
        onBackPress={() => navigation.goBack()}
        backAccessibilityLabel="Volver"
        rightSlot={
          <AppText variant="monoSm" color="onSurfaceVariant">
            {folio}
          </AppText>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void fetchDetail('refresh')}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {isLoading && !report ? (
          <LoadingStateCard message="Cargando detalle del reporte..." />
        ) : errorMessage && !report ? (
          <ErrorStateCard
            title="No pudimos cargar el reporte"
            description={errorMessage}
            onRetry={() => void fetchDetail('initial')}
          />
        ) : report ? (
          <>
            <View style={styles.photoCard}>
              {report.photoUrl?.trim() && !imageError ? (
                <Image
                  source={{ uri: report.photoUrl }}
                  style={styles.photo}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.photoFallback}>
                  <MaterialIcons name="image-not-supported" size={36} color={colors.outline} />
                  <AppText variant="bodySm" color="outline">
                    No se pudo mostrar la fotografía
                  </AppText>
                </View>
              )}
            </View>

            <AppCard style={styles.infoCard}>
              <View style={styles.badgesRow}>
                <CategoryBadge category={report.category} />
                <StatusBadge status={report.status} />
              </View>

              <AppText variant="headlineMd" color="onSurface">
                {report.title}
              </AppText>

              <AppText variant="bodyMd" color="onSurfaceVariant">
                {report.description}
              </AppText>

              <View style={styles.divider} />

              <View style={styles.metaList}>
                <View style={styles.metaItem}>
                  <MaterialIcons name="location-on" size={20} color={colors.primary} />
                  <AppText variant="bodyMd" color="onSurface" style={styles.metaText}>
                    {report.location}
                  </AppText>
                </View>

                <View style={styles.metaItem}>
                  <MaterialIcons name="calendar-today" size={20} color={colors.primary} />
                  <AppText variant="bodyMd" color="onSurface" style={styles.metaText}>
                    {formatFullDateTime(report.createdAt)}
                  </AppText>
                </View>

                <View style={styles.metaItem}>
                  <MaterialIcons name="person" size={20} color={colors.primary} />
                  <AppText variant="bodyMd" color="onSurface" style={styles.metaText}>
                    {authorOwned
                      ? `Publicado por ${report.authorName} (Tú)`
                      : `Publicado por ${report.authorName}`}
                  </AppText>
                </View>
              </View>
            </AppCard>

            {authorOwned ? (
              <AppCard style={styles.ownerCard}>
                <AppText variant="titleMd" color="onSurface">
                  Actualizar estado del reporte
                </AppText>

                {actionFeedback ? (
                  <AlertBanner
                    variant={actionFeedback.variant}
                    title={actionFeedback.title}
                    message={actionFeedback.message}
                  />
                ) : null}

                <View style={styles.statusButtonsRow}>
                  {STATUS_SEQUENCE.map((statusOption) => {
                    const isCurrent = report.status === statusOption;
                    const isSavingThis = updatingStatus === statusOption;
                    const palette = statusColors[statusOption];
                    return (
                      <Pressable
                        key={statusOption}
                        disabled={isBusy || isCurrent}
                        onPress={() => void handleUpdateStatus(statusOption)}
                        accessibilityRole="button"
                        accessibilityState={{
                          selected: isCurrent,
                          disabled: isBusy || isCurrent,
                          busy: isSavingThis,
                        }}
                        style={({ pressed }) => [
                          styles.statusOptionButton,
                          isCurrent
                            ? {
                                backgroundColor: palette.background,
                                borderColor: palette.accent,
                                borderWidth: 2,
                              }
                            : {
                                backgroundColor: colors.surfaceContainerLow,
                                borderColor: colors.outlineVariant,
                                borderWidth: 1,
                              },
                          pressed && !isBusy && styles.pressed,
                          isBusy && !isSavingThis && styles.disabledOption,
                        ]}
                      >
                        {isSavingThis ? (
                          <ActivityIndicator size="small" color={palette.accent} />
                        ) : (
                          <AppText
                            variant="labelMd"
                            color={isCurrent ? palette.text : 'onSurfaceVariant'}
                            align="center"
                            numberOfLines={1}
                          >
                            {brand.statusLabels[statusOption]}
                          </AppText>
                        )}
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.divider} />

                <AppButton
                  label="Eliminar reporte"
                  leftIcon="delete-outline"
                  variant="destructive"
                  disabled={isBusy}
                  onPress={() => setDeleteDialogOpen(true)}
                />
              </AppCard>
            ) : (
              <View style={styles.readOnlyNotice}>
                <MaterialIcons name="info-outline" size={20} color={colors.primary} />
                <AppText variant="bodySm" color="onSurfaceVariant" style={styles.readOnlyText}>
                  Solo la persona que publicó este reporte puede actualizar su estado o eliminarlo.
                </AppText>
              </View>
            )}
          </>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={deleteDialogOpen}
        title="¿Eliminar este reporte?"
        description="Esta acción no se puede deshacer y el reporte dejará de mostrarse en el campus."
        confirmLabel={isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
        destructive
        icon="warning-amber"
        loading={isDeleting}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.section,
    gap: spacing.gutterLg,
    flexGrow: 1,
  },
  deletedContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
  },
  photoCard: {
    height: 224,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  photo: {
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
  infoCard: {
    gap: spacing.gutterMd,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    flexWrap: 'wrap',
  },
  divider: {
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  metaList: {
    gap: spacing.gutterSm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  metaText: {
    flex: 1,
  },
  ownerCard: {
    gap: spacing.gutterMd,
  },
  statusButtonsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  statusOptionButton: {
    flex: 1,
    minHeight: sizes.minTouchTarget,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.gutterXs,
    paddingVertical: spacing.gutterSm,
  },
  pressed: {
    opacity: 0.85,
  },
  disabledOption: {
    opacity: 0.55,
  },
  readOnlyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    padding: spacing.gutterMd,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLow,
  },
  readOnlyText: {
    flex: 1,
  },
});
