import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { MainTabParamList, RootStackParamList } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Inicio — Tu campus"
      subtitle="Listado de reportes recientes correspondientes a la institución seleccionada por tu cuenta."
      stageNote="Estructura base de navegación lista. La conexión al backend y los reportes reales se agregarán en las Etapas 4 y 5."
      actions={[
        {
          label: 'Abrir Crear reporte',
          onPress: () => navigation.navigate('CreateReport'),
        },
        {
          label: 'Ver flujo de acceso',
          onPress: () => navigation.navigate('Auth', { screen: 'Login' }),
        },
      ]}
    />
  );
}
