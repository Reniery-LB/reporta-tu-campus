import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { HomeScreen } from '../screens/main/HomeScreen';
import { MyReportsScreen } from '../screens/main/MyReportsScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import type { MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTintColor: '#191B23',
        headerShadowVisible: false,
        tabBarActiveTintColor: '#003FB1',
        tabBarInactiveTintColor: '#737686',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#C3C5D7',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Inicio', headerTitle: 'Tu campus' }}
      />
      <Tab.Screen
        name="MyReports"
        component={MyReportsScreen}
        options={{ title: 'Mis reportes' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}
