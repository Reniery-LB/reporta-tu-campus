import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { useAuth } from '../../context';
import { brand } from '../../theme';
import type { MainTabParamList, RootStackParamList } from '../../types';
import { PlaceholderScreen } from '../PlaceholderScreen';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const institutionLabel = user?.institutionName || brand.defaultCampusLabel;

  return (
    <PlaceholderScreen
      title={`Inicio — ${institutionLabel}`}
      subtitle="Listado de reportes recientes correspondientes a la institución seleccionada por tu cuenta."
      stageNote="Sesión protegida activa. El feed de reportes filtrado por institución se implementará en la Etapa 5."
      actions={[
        {
          label: 'Abrir Crear reporte',
          onPress: () => navigation.navigate('CreateReport'),
        },
      ]}
    />
  );
}
