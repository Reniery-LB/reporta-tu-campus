import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { MainTabParamList, RootStackParamList } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'MyReports'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MyReportsScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Mis reportes"
      subtitle="Historial de incidencias creadas por tu cuenta dentro de tu campus."
      stageNote="Esta vista mostrará tus reportes reales o el estado vacío cuando la API esté conectada (Etapa 5)."
      actions={[
        {
          label: 'Ir a Crear reporte',
          onPress: () => navigation.navigate('CreateReport'),
        },
      ]}
    />
  );
}
