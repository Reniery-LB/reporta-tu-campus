import { MaterialIcons } from '@expo/vector-icons';
import {
  CameraView,
  useCameraPermissions,
  type CameraType,
  type FlashMode,
} from 'expo-camera';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { brand, colors, darkColors, radius, sizes, spacing } from '../theme';
import { formatShortDate } from '../utils/formatters';
import { AlertBanner } from './AlertBanner';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { ScreenHeader } from './ScreenHeader';

export interface CapturedReportPhoto {
  uri: string;
  capturedAt: string;
}

export interface CameraCaptureModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirmPhoto: (photo: CapturedReportPhoto) => void;
}

const FLASH_CYCLE: FlashMode[] = ['auto', 'on', 'off'];

function getFlashIcon(flash: FlashMode): 'flash-auto' | 'flash-on' | 'flash-off' {
  if (flash === 'on') {
    return 'flash-on';
  }
  if (flash === 'off') {
    return 'flash-off';
  }
  return 'flash-auto';
}

function formatCaptureTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Justo ahora';
  }
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatShortDate(isoDate)}, ${hours}:${minutes}`;
}

export function CameraCaptureModal({
  visible,
  onClose,
  onConfirmPhoto,
}: CameraCaptureModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('auto');
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<CapturedReportPhoto | null>(null);

  const handleClose = () => {
    setPreviewPhoto(null);
    setCaptureError(null);
    setIsCapturing(false);
    onClose();
  };

  const handleToggleFlash = () => {
    setFlash((current) => {
      const idx = FLASH_CYCLE.indexOf(current);
      return FLASH_CYCLE[(idx + 1) % FLASH_CYCLE.length];
    });
  };

  const handleToggleFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const handleCapture = async () => {
    if (isCapturing || !cameraRef.current) {
      return;
    }

    setCaptureError(null);
    setIsCapturing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.65,
        exif: false,
      });

      if (!photo?.uri) {
        setCaptureError('No se pudo obtener la fotografía. Inténtalo nuevamente.');
        return;
      }

      let optimizedUri = photo.uri;
      try {
        const resized = await manipulateAsync(
          photo.uri,
          photo.width && photo.width > 1280 ? [{ resize: { width: 1280 } }] : [],
          { compress: 0.7, format: SaveFormat.JPEG },
        );
        if (resized?.uri) {
          optimizedUri = resized.uri;
        }
      } catch {
        // Si falla la compresión auxiliar, conserva la foto original capturada
      }

      setPreviewPhoto({
        uri: optimizedUri,
        capturedAt: new Date().toISOString(),
      });
    } catch {
      setCaptureError('Ocurrió un problema al capturar la foto. Inténtalo de nuevo.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setPreviewPhoto(null);
    setCaptureError(null);
  };

  const handleConfirm = () => {
    if (!previewPhoto) {
      return;
    }
    const confirmed = previewPhoto;
    setPreviewPhoto(null);
    setCaptureError(null);
    onConfirmPhoto(confirmed);
  };

  const renderPermissionContent = () => {
    if (!permission) {
      return (
        <SafeAreaView style={styles.permissionSafeArea} edges={['top', 'bottom']}>
          <View style={styles.permissionCenter}>
            <ActivityIndicator size="large" color={colors.primary} />
            <AppText variant="bodyMd" color="onSurfaceVariant">
              Verificando permiso de cámara...
            </AppText>
          </View>
        </SafeAreaView>
      );
    }

    const permanentlyDenied = !permission.granted && !permission.canAskAgain;

    return (
      <SafeAreaView style={styles.permissionSafeArea} edges={['bottom']}>
        <ScreenHeader
          title="Permiso de cámara"
          subtitle={brand.appName}
          onBackPress={handleClose}
          backAccessibilityLabel="Cerrar cámara"
        />
        <View style={styles.permissionCenter}>
          <View style={styles.permissionCard}>
            <View style={styles.permissionIconCircle}>
              <MaterialIcons name="photo-camera" size={34} color={colors.primary} />
            </View>
            <AppText variant="headlineMd" color="onSurface" align="center">
              Activa el acceso a la cámara
            </AppText>
            <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
              Para publicar un reporte es obligatorio capturar la evidencia directamente con la
              cámara del dispositivo.
            </AppText>

            {permanentlyDenied ? (
              <AppButton
                label="Abrir configuración"
                leftIcon="settings"
                onPress={() => {
                  void Linking.openSettings();
                }}
              />
            ) : (
              <AppButton
                label="Permitir cámara"
                leftIcon="photo-camera"
                onPress={() => {
                  void requestPermission();
                }}
              />
            )}

            <AppButton
              label={brand.actions.cancel}
              variant="outline"
              onPress={handleClose}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  };

  const renderPreviewContent = (photo: CapturedReportPhoto) => (
    <SafeAreaView style={styles.previewSafeArea} edges={['bottom']}>
      <ScreenHeader
        title="Vista previa de foto"
        subtitle="Confirma que el problema se distinga bien"
        onBackPress={handleRetake}
        backAccessibilityLabel="Volver a la cámara"
      />

      <View style={styles.previewBody}>
        <View style={styles.previewFrame}>
          <Image source={{ uri: photo.uri }} style={styles.previewImage} resizeMode="cover" />
        </View>

        <View style={styles.verifiedStrip}>
          <MaterialIcons name="verified" size={20} color={colors.primary} />
          <AppText variant="bodySm" color="onSurfaceVariant" style={styles.verifiedText}>
            Capturada con cámara en tiempo real · {formatCaptureTimestamp(photo.capturedAt)}
          </AppText>
        </View>
      </View>

      <View style={styles.previewFooter}>
        <AppButton
          label={brand.actions.retakePhoto}
          leftIcon="refresh"
          variant="outline"
          fullWidth={false}
          style={styles.previewFooterButton}
          onPress={handleRetake}
        />
        <AppButton
          label={brand.actions.usePhoto}
          leftIcon="check"
          variant="primary"
          fullWidth={false}
          style={styles.previewFooterButton}
          onPress={handleConfirm}
        />
      </View>
    </SafeAreaView>
  );

  const renderCameraContent = () => (
    <SafeAreaView style={styles.cameraSafeArea} edges={['top', 'bottom']}>
      <View style={styles.cameraTopBar}>
        <Pressable
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar cámara"
          style={({ pressed }) => [styles.cameraCircleBtn, pressed && styles.pressed]}
        >
          <MaterialIcons name="close" size={22} color={darkColors.onSurface} />
        </Pressable>

        <View style={styles.cameraBadge}>
          <AppText variant="labelMd" color={darkColors.onSurface}>
            Foto del reporte
          </AppText>
        </View>

        <Pressable
          onPress={handleToggleFlash}
          accessibilityRole="button"
          accessibilityLabel={`Cambiar flash (actual: ${flash})`}
          style={({ pressed }) => [styles.cameraCircleBtn, pressed && styles.pressed]}
        >
          <MaterialIcons name={getFlashIcon(flash)} size={22} color={darkColors.onSurface} />
        </Pressable>
      </View>

      <View style={styles.viewfinderSection}>
        {captureError ? (
          <AlertBanner variant="error" message={captureError} style={styles.captureAlert} />
        ) : null}

        <View style={styles.viewfinderFrame}>
          <CameraView
            ref={cameraRef}
            style={styles.cameraView}
            facing={facing}
            flash={flash}
            mode="picture"
          />
          <View pointerEvents="none" style={styles.viewfinderGuide} />
          <View pointerEvents="none" style={styles.helperPill}>
            <AppText variant="labelMd" color={darkColors.onSurface}>
              Enfoca claramente la incidencia
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.cameraFooter}>
        <View style={styles.footerSpacer} />

        <Pressable
          onPress={() => void handleCapture()}
          disabled={isCapturing}
          accessibilityRole="button"
          accessibilityLabel="Capturar fotografía"
          style={({ pressed }) => [
            styles.shutterOuter,
            pressed && styles.shutterPressed,
            isCapturing && styles.pressed,
          ]}
        >
          <View style={styles.shutterInner}>
            {isCapturing ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <MaterialIcons name="photo-camera" size={28} color={colors.primary} />
            )}
          </View>
        </Pressable>

        <Pressable
          onPress={handleToggleFacing}
          accessibilityRole="button"
          accessibilityLabel="Cambiar cámara"
          style={({ pressed }) => [styles.switchCameraBtn, pressed && styles.pressed]}
        >
          <MaterialIcons name="flip-camera-android" size={22} color={darkColors.onSurface} />
        </Pressable>
      </View>
    </SafeAreaView>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={previewPhoto ? handleRetake : handleClose}
      statusBarTranslucent
    >
      {!permission?.granted
        ? renderPermissionContent()
        : previewPhoto
          ? renderPreviewContent(previewPhoto)
          : renderCameraContent()}
    </Modal>
  );
}

const styles = StyleSheet.create({
  permissionSafeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  permissionCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
  },
  permissionCard: {
    width: '100%',
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: spacing.gutterXl,
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  permissionIconCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraSafeArea: {
    flex: 1,
    backgroundColor: darkColors.surface,
    justifyContent: 'space-between',
  },
  cameraTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterMd,
  },
  cameraCircleBtn: {
    width: sizes.iconButton,
    height: sizes.iconButton,
    borderRadius: radius.full,
    backgroundColor: darkColors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: darkColors.surfaceContainer,
  },
  viewfinderSection: {
    flex: 1,
    paddingHorizontal: spacing.pageMargin,
    justifyContent: 'center',
    gap: spacing.gutterMd,
  },
  captureAlert: {
    width: '100%',
  },
  viewfinderFrame: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: darkColors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: darkColors.outlineVariant,
    position: 'relative',
  },
  cameraView: {
    flex: 1,
  },
  viewfinderGuide: {
    position: 'absolute',
    top: 24,
    right: 24,
    bottom: 56,
    left: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(226, 225, 237, 0.45)',
    borderRadius: radius.lg,
  },
  helperPill: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(17, 19, 27, 0.82)',
  },
  cameraFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterXl,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  footerSpacer: {
    width: 48,
    height: 48,
  },
  shutterOuter: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 4,
    borderColor: darkColors.outline,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterPressed: {
    transform: [{ scale: 0.96 }],
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: darkColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchCameraBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: darkColors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  previewSafeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  previewBody: {
    flex: 1,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterLg,
    justifyContent: 'center',
    gap: spacing.gutterLg,
  },
  previewFrame: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  previewImage: {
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
  previewFooter: {
    flexDirection: 'row',
    gap: spacing.gutterMd,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    paddingBottom: spacing.gutterLg,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  previewFooterButton: {
    flex: 1,
    paddingHorizontal: spacing.gutterMd,
  },
});
