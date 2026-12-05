import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { brand, colors, radius, spacing } from '../theme';
import { AppButton, type MaterialIconName } from './AppButton';
import { AppText } from './AppText';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  icon?: MaterialIconName;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel = brand.actions.cancel,
  destructive = true,
  icon = 'warning-amber',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={loading ? undefined : onCancel}
      statusBarTranslucent
    >
      <Pressable
        style={styles.backdrop}
        onPress={loading ? undefined : onCancel}
        accessibilityRole="button"
        accessibilityLabel="Cerrar confirmación"
      >
        <Pressable
          style={[
            styles.dialog,
            destructive ? styles.dialogDestructive : styles.dialogNeutral,
          ]}
          onPress={(event) => event.stopPropagation()}
        >
          <View style={styles.headerRow}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: destructive
                    ? colors.errorContainer
                    : colors.secondaryContainer,
                },
              ]}
            >
              <MaterialIcons
                name={icon}
                size={22}
                color={destructive ? colors.onErrorContainer : colors.primary}
              />
            </View>

            <View style={styles.textGroup}>
              <AppText variant="titleMd" color="onSurface">
                {title}
              </AppText>
              <AppText variant="bodySm" color="onSurfaceVariant">
                {description}
              </AppText>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <AppButton
              label={cancelLabel}
              variant="secondary"
              size="md"
              fullWidth={false}
              disabled={loading}
              style={styles.actionButton}
              onPress={onCancel}
            />
            <AppButton
              label={confirmLabel}
              variant={destructive ? 'destructiveSolid' : 'primary'}
              size="md"
              fullWidth={false}
              loading={loading}
              disabled={loading}
              style={styles.actionButton}
              onPress={onConfirm}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 19, 27, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.pageMargin,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    padding: spacing.gutterLg,
    gap: spacing.gutterLg,
  },
  dialogDestructive: {
    borderColor: colors.error,
  },
  dialogNeutral: {
    borderColor: colors.primary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
    gap: spacing.gutterXs,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  actionButton: {
    flex: 1,
    paddingHorizontal: spacing.gutterMd,
  },
});
