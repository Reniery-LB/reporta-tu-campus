import { MaterialIcons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AlertBanner,
  AppButton,
  AppCard,
  AppText,
  ConfirmDialog,
  ScreenHeader,
} from '../../components';
import { useAuth } from '../../context';
import { getErrorMessage, reportsService } from '../../services';
import { brand, colors, radius, spacing } from '../../theme';
import type { MainTabParamList, RootStackParamList } from '../../types';
import { matchesUserInstitution } from '../../utils/formatters';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

function getUserInitials(name?: string): string {
  if (!name?.trim()) {
    return 'RC';
  }
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function ProfileScreen(_props: Props) {
  const { user, signOut } = useAuth();
  const institutionLabel = user?.institutionName || brand.defaultCampusLabel;

  const [reportsCount, setReportsCount] = useState<number | null>(null);
  const [isLoadingCount, setIsLoadingCount] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [countError, setCountError] = useState<string | null>(null);

  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const fetchReportCount = useCallback(
    async (mode: 'initial' | 'refresh') => {
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoadingCount(true);
      }
      setCountError(null);

      try {
        const myReports = await reportsService.getMyReports();
        const scoped = myReports.filter((item) => matchesUserInstitution(item, user));
        setReportsCount(scoped.length);
      } catch (error) {
        setCountError(getErrorMessage(error));
      } finally {
        setIsLoadingCount(false);
        setIsRefreshing(false);
      }
    },
    [user],
  );

  useFocusEffect(
    useCallback(() => {
      void fetchReportCount('initial');
    }, [fetchReportCount]),
  );

  const handleConfirmSignOut = async () => {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
      setLogoutDialogOpen(false);
    }
  };

  const reportsCountLabel =
    reportsCount === null
      ? 'No disponible'
      : reportsCount === 1
        ? '1 reporte'
        : `${reportsCount} reportes`;

  return (
    <View style={styles.container}>
      <ScreenHeader
        showBrandMark
        institutionLabel={institutionLabel}
        title="Perfil"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void fetchReportCount('refresh')}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.topSection}>
          <AppCard style={styles.identityCard}>
            <View style={styles.avatarCircle}>
              <AppText variant="headlineLg" color="primary">
                {getUserInitials(user?.name)}
              </AppText>
            </View>

            <View style={styles.identityTexts}>
              <AppText variant="headlineMd" color="onSurface" align="center">
                {user?.name || 'Cuenta activa'}
              </AppText>
              <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
                {user?.email || ''}
              </AppText>
            </View>

            <View style={styles.rolePill}>
              <AppText variant="labelMd" color="onSecondaryContainer">
                Comunidad educativa
              </AppText>
            </View>
          </AppCard>

          <AppCard padded={false} style={styles.infoListCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoRowLabel}>
                <MaterialIcons name="apartment" size={20} color={colors.primary} />
                <AppText variant="bodyMd" color="onSurface">
                  Institución
                </AppText>
              </View>
              <AppText
                variant="labelMd"
                color="onSurfaceVariant"
                align="right"
                numberOfLines={2}
                style={styles.infoRowValue}
              >
                {institutionLabel}
              </AppText>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoRowLabel}>
                <MaterialIcons name="assignment-turned-in" size={20} color={colors.primary} />
                <AppText variant="bodyMd" color="onSurface">
                  Reportes enviados
                </AppText>
              </View>
              {isLoadingCount ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <AppText variant="monoSm" color="onSurface">
                  {reportsCountLabel}
                </AppText>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoRowLabel}>
                <MaterialIcons name="verified-user" size={20} color={colors.primary} />
                <AppText variant="bodyMd" color="onSurface">
                  Sesión
                </AppText>
              </View>
              <AppText variant="labelMd" color="success">
                Activa y segura
              </AppText>
            </View>
          </AppCard>

          {countError ? (
            <AlertBanner
              variant="warning"
              title="No pudimos actualizar tu resumen"
              message={`${countError} Puedes deslizar hacia abajo para reintentar o cerrar sesión en cualquier momento.`}
            />
          ) : null}
        </View>

        <View style={styles.signOutSection}>
          <AppButton
            label={brand.actions.signOut}
            leftIcon="logout"
            variant="destructive"
            onPress={() => setLogoutDialogOpen(true)}
          />
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={logoutDialogOpen}
        title="¿Cerrar sesión?"
        description="Se eliminará el token guardado en este dispositivo y volverás a la pantalla de inicio de sesión."
        confirmLabel={isSigningOut ? 'Cerrando...' : brand.actions.signOut}
        destructive
        icon="logout"
        loading={isSigningOut}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => void handleConfirmSignOut()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
    gap: spacing.gutterXl,
  },
  topSection: {
    gap: spacing.gutterLg,
  },
  identityCard: {
    padding: spacing.gutterXl,
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  avatarCircle: {
    width: 92,
    height: 92,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityTexts: {
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  rolePill: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
  },
  infoListCard: {
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    padding: spacing.gutterLg,
  },
  infoRowLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  infoRowValue: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  signOutSection: {
    paddingTop: spacing.gutterSm,
  },
});
