import { MaterialIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertBanner,
  AppButton,
  AppCard,
  AppInput,
  AppText,
  CameraCaptureModal,
  FilterChip,
  ScreenHeader,
  SuccessStateCard,
  type CapturedReportPhoto,
} from '../../components';
import { ApiError, getErrorMessage, reportsService } from '../../services';
import { brand, colors, radius, spacing } from '../../theme';
import type { Report, ReportCategory, RootStackParamList } from '../../types';
import { formatReportFolio, formatShortDate } from '../../utils/formatters';
import {
  hasValidationErrors,
  validateCreateReportForm,
  type CreateReportFormErrors,
} from '../../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateReport'>;

const CATEGORY_LIST: ReportCategory[] = [
  'LIGHTING',
  'WATER_LEAK',
  'FURNITURE',
  'CLASSROOM',
  'CLEANING',
  'OTHER',
];

function formatPhotoTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Justo ahora';
  }
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatShortDate(isoDate)}, ${hours}:${minutes}`;
}

export function CreateReportScreen({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReportCategory | null>(null);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<CapturedReportPhoto | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<CreateReportFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [publishedReport, setPublishedReport] = useState<Report | null>(null);

  const clearFieldError = (field: keyof CreateReportFormErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const resetForm = () => {
    setTitle('');
    setCategory(null);
    setLocation('');
    setDescription('');
    setPhoto(null);
    setFieldErrors({});
    setSubmitError(null);
    setPublishedReport(null);
  };

  const handlePublish = async () => {
    if (isSubmitting) {
      return;
    }

    const errors = validateCreateReportForm({
      title,
      category,
      location,
      description,
      photoUri: photo?.uri ?? null,
    });
    setFieldErrors(errors);

    if (hasValidationErrors(errors) || !category || !photo) {
      setSubmitError('Completa todos los campos obligatorios y captura una foto con la cámara.');
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const created = await reportsService.createReport({
        title,
        description,
        category,
        location,
        photo: {
          uri: photo.uri,
          name: `reporte-${Date.now()}.jpg`,
          type: 'image/jpeg',
        },
      });
      setPublishedReport(created);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'TIMEOUT') {
        setSubmitError(
          'El servidor tardó demasiado en responder (puede estar despertando en Render). Inténtalo nuevamente en unos segundos.',
        );
      } else if (error instanceof ApiError && error.isNetworkError) {
        setSubmitError(
          'No pudimos subir el reporte. Verifica tu conexión a internet e inténtalo de nuevo.',
        );
      } else {
        setSubmitError(getErrorMessage(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (publishedReport) {
    const folio = formatReportFolio(publishedReport.id);

    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScreenHeader
          title="Confirmación"
          subtitle={brand.appName}
          onBackPress={() => navigation.navigate('MainTabs', { screen: 'MyReports' })}
          backAccessibilityLabel="Ir a mis reportes"
        />

        <View style={styles.confirmationContainer}>
          <SuccessStateCard
            title="¡Reporte publicado!"
            description={`Tu reporte ${folio} quedó en estado ${brand.statusLabels.PENDING} y ya es visible para mantenimiento.`}
            actionLabel="Ir a mis reportes"
            onActionPress={() =>
              navigation.navigate('MainTabs', { screen: 'MyReports' })
            }
          />
          <AppButton
            label="Crear otro reporte"
            variant="outline"
            leftIcon="add-a-photo"
            onPress={resetForm}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScreenHeader
        title="Crear reporte"
        subtitle="Captura una evidencia en el momento"
        onBackPress={() => navigation.goBack()}
        backAccessibilityLabel="Volver"
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {submitError ? (
            <AlertBanner
              variant="error"
              title="No se pudo publicar el reporte"
              message={submitError}
            />
          ) : null}

          <AppCard style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <AppText variant="labelMd" color="onSurface">
                Fotografía del problema
              </AppText>
              <AppText variant="bodySm" color="onSurfaceVariant">
                Obligatoria
              </AppText>
            </View>

            {photo ? (
              <View style={styles.capturedContainer}>
                <View style={styles.capturedPreviewFrame}>
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.capturedPreviewImage}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.verifiedStrip}>
                  <MaterialIcons name="verified" size={18} color={colors.primary} />
                  <AppText variant="bodySm" color="onSurfaceVariant" style={styles.verifiedText}>
                    Capturada con cámara · {formatPhotoTime(photo.capturedAt)}
                  </AppText>
                </View>

                <AppButton
                  label={brand.actions.retakePhoto}
                  leftIcon="photo-camera"
                  variant="outline"
                  size="md"
                  disabled={isSubmitting}
                  onPress={() => setCameraOpen(true)}
                />
              </View>
            ) : (
              <View
                style={[
                  styles.cameraDropzone,
                  fieldErrors.photoUri && styles.cameraDropzoneError,
                ]}
              >
                <View style={styles.cameraIconCircle}>
                  <MaterialIcons name="photo-camera" size={28} color={colors.primary} />
                </View>
                <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
                  La foto debe tomarse con la cámara en este momento para verificar la ubicación
                  real.
                </AppText>
                <AppButton
                  label={brand.actions.openCamera}
                  leftIcon="photo-camera"
                  disabled={isSubmitting}
                  onPress={() => setCameraOpen(true)}
                />
              </View>
            )}

            {fieldErrors.photoUri ? (
              <AppText variant="bodySm" color="error">
                {fieldErrors.photoUri}
              </AppText>
            ) : null}
          </AppCard>

          <AppCard style={styles.card}>
            <AppInput
              label="Título del reporte"
              placeholder="Ej. Cable de proyector suelto"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                clearFieldError('title');
              }}
              error={fieldErrors.title}
              editable={!isSubmitting}
              returnKeyType="next"
            />

            <View style={styles.categoryGroup}>
              <AppText variant="labelMd" color="onSurface">
                Categoría
              </AppText>
              <View style={styles.categoryChips}>
                {CATEGORY_LIST.map((item) => (
                  <FilterChip
                    key={item}
                    label={brand.categoryLabels[item]}
                    selected={category === item}
                    tone="primary"
                    onPress={() => {
                      if (!isSubmitting) {
                        setCategory(item);
                        clearFieldError('category');
                      }
                    }}
                  />
                ))}
              </View>
              {fieldErrors.category ? (
                <AppText variant="bodySm" color="error">
                  {fieldErrors.category}
                </AppText>
              ) : null}
            </View>

            <AppInput
              label="Ubicación dentro del campus"
              placeholder="Ej. Edificio D · Auditorio 2"
              value={location}
              onChangeText={(text) => {
                setLocation(text);
                clearFieldError('location');
              }}
              error={fieldErrors.location}
              editable={!isSubmitting}
              leftIcon="location-on"
              returnKeyType="next"
            />

            <AppInput
              label="Descripción"
              placeholder="Describe brevemente qué está fallando y si representa algún riesgo..."
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                clearFieldError('description');
              }}
              error={fieldErrors.description}
              editable={!isSubmitting}
              multiline
              numberOfLines={4}
            />
          </AppCard>

          <View style={styles.submitFooter}>
            <AppButton
              label={isSubmitting ? 'Publicando reporte...' : brand.actions.publishReport}
              leftIcon="send"
              loading={isSubmitting}
              disabled={isSubmitting}
              onPress={() => void handlePublish()}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <CameraCaptureModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onConfirmPhoto={(captured) => {
          setPhoto(captured);
          setCameraOpen(false);
          clearFieldError('photoUri');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.section,
    gap: spacing.gutterLg,
  },
  card: {
    gap: spacing.gutterLg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cameraDropzone: {
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant,
    padding: spacing.gutterXl,
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  cameraDropzoneError: {
    borderColor: colors.error,
  },
  cameraIconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capturedContainer: {
    gap: spacing.gutterMd,
  },
  capturedPreviewFrame: {
    height: 204,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  capturedPreviewImage: {
    width: '100%',
    height: '100%',
  },
  verifiedStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    padding: spacing.gutterMd,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLow,
  },
  verifiedText: {
    flex: 1,
  },
  categoryGroup: {
    gap: spacing.gutterSm,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  submitFooter: {
    paddingBottom: spacing.gutterMd,
  },
  confirmationContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
    gap: spacing.gutterMd,
  },
});
