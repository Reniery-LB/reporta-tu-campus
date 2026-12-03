import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { CreateReportScreen } from '../screens/main/CreateReportScreen';
import { ReportDetailScreen } from '../screens/main/ReportDetailScreen';
import { colors, navigationTheme, typography } from '../theme';
import type { RootStackParamList } from '../types';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator
        initialRouteName="MainTabs"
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
        <RootStack.Screen
          name="MainTabs"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <RootStack.Screen
          name="Auth"
          component={AuthNavigator}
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
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
