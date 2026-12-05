import { MaterialIcons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText } from '../components';
import { useAuth } from '../context';
import { CreateReportScreen } from '../screens/main/CreateReportScreen';
import { ReportDetailScreen } from '../screens/main/ReportDetailScreen';
import { brand, colors, navigationTheme, radius, spacing, typography } from '../theme';
import type { RootStackParamList } from '../types';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

const RootStack = createNativeStackNavigator<RootStackParamList>();

function SessionLoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <View style={styles.brandIcon}>
        <MaterialIcons name="apartment" size={32} color={colors.onPrimary} />
      </View>
      <AppText variant="headlineMd" color="onSurface">
        {brand.appName}
      </AppText>
      <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
      <AppText variant="bodyMd" color="onSurfaceVariant">
        Verificando sesión...
      </AppText>
    </View>
  );
}

export function RootNavigator() {
  const { isAuthenticated, isHydrating } = useAuth();

  if (isHydrating) {
    return <SessionLoadingScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surfaceContainerLowest },
          headerTintColor: colors.onSurface,
          headerTitleStyle: {
            fontFamily: typography.headlineMd.fontFamily,
            fontSize: typography.titleLg.fontSize,
          },
          headerShadowVisible: false,
        }}
      >
        {isAuthenticated ? (
          <>
            <RootStack.Screen
              name="MainTabs"
              component={MainTabNavigator}
              options={{ headerShown: false }}
            />
            <RootStack.Screen
              name="CreateReport"
              component={CreateReportScreen}
              options={{ title: 'Crear reporte' }}
            />
            <RootStack.Screen
              name="ReportDetail"
              component={ReportDetailScreen}
              options={{ title: 'Detalle del reporte' }}
            />
          </>
        ) : (
          <RootStack.Screen
            name="Auth"
            component={AuthNavigator}
            options={{ headerShown: false }}
          />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    padding: spacing.gutterXl,
    gap: spacing.gutterSm,
  },
  brandIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.gutterXs,
  },
  spinner: {
    marginTop: spacing.gutterSm,
  },
});
