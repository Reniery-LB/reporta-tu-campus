import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { CreateReportScreen } from '../screens/main/CreateReportScreen';
import { ReportDetailScreen } from '../screens/main/ReportDetailScreen';
import type { RootStackParamList } from '../types';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#003FB1',
    background: '#FAF8FF',
    card: '#FFFFFF',
    text: '#191B23',
    border: '#C3C5D7',
    notification: '#BA1A1A',
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTintColor: '#191B23',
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
