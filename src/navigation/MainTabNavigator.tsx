import { MaterialIcons } from '@expo/vector-icons';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import type { NavigationProp } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, type MaterialIconName } from '../components';
import { useAuth } from '../context';
import { HomeScreen } from '../screens/main/HomeScreen';
import { MyReportsScreen } from '../screens/main/MyReportsScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { brand, colors, radius, sizes, spacing, typography } from '../theme';
import type { MainTabParamList, RootStackParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_CONFIG: Record<
  keyof MainTabParamList,
  { label: string; icon: MaterialIconName }
> = {
  Home: { label: 'Inicio', icon: 'home' },
  MyReports: { label: 'Mis reportes', icon: 'assignment' },
  Profile: { label: 'Perfil', icon: 'person' },
};

function StitchTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const renderTabItem = (routeIndex: number) => {
    const route = state.routes[routeIndex];
    const routeName = route.name as keyof MainTabParamList;
    const isFocused = state.index === routeIndex;
    const config = TAB_CONFIG[routeName];
    const tintColor = isFocused ? colors.primary : colors.onSurfaceVariant;

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: isFocused }}
        accessibilityLabel={config.label}
        style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
      >
        <MaterialIcons name={config.icon} size={24} color={tintColor} />
        <AppText variant="labelMd" color={tintColor} numberOfLines={1}>
          {config.label}
        </AppText>
      </Pressable>
    );
  };

  const handleOpenCreateReport = () => {
    const parent = navigation.getParent<NavigationProp<RootStackParamList>>();
    parent?.navigate('CreateReport');
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
      ]}
    >
      <View style={styles.tabRow}>
        {renderTabItem(0)}
        {renderTabItem(1)}

        <Pressable
          onPress={handleOpenCreateReport}
          accessibilityRole="button"
          accessibilityLabel={brand.actions.createReport}
          style={({ pressed }) => [styles.centerAction, pressed && styles.pressed]}
        >
          <View style={styles.centerFab}>
            <MaterialIcons name="add-a-photo" size={26} color={colors.onPrimary} />
          </View>
          <AppText variant="labelSm" color="primary" numberOfLines={1}>
            Reportar
          </AppText>
        </Pressable>

        {renderTabItem(2)}
      </View>
    </View>
  );
}

export function MainTabNavigator() {
  const { user } = useAuth();
  const campusTitle = user?.institutionName || brand.defaultCampusLabel;

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <StitchTabBar {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: colors.surfaceContainerLowest },
        headerTintColor: colors.onSurface,
        headerTitleStyle: {
          fontFamily: typography.headlineMd.fontFamily,
          fontSize: typography.headlineMd.fontSize,
        },
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Inicio',
          headerShown: false,
          headerTitle: campusTitle,
        }}
      />
      <Tab.Screen
        name="MyReports"
        component={MyReportsScreen}
        options={{
          title: 'Mis reportes',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
    paddingHorizontal: spacing.gutterSm,
    paddingTop: spacing.gutterSm,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  tabItem: {
    flex: 1,
    minHeight: sizes.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
    borderRadius: radius.md,
  },
  centerAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -24,
    gap: 2,
  },
  centerFab: {
    width: sizes.fabSize,
    height: sizes.fabSize,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
