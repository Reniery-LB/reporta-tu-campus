import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { MainTabParamList, RootStackParamList } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Perfil"
      subtitle="Datos de tu cuenta, institución educativa asociada y opción para cerrar sesión."
      stageNote="La sesión persistente y el cierre de sesión seguro se integrarán en las Etapas 4 y 7."
      actions={[
        {
          label: 'Ir a Iniciar sesión',
          onPress: () => navigation.navigate('Auth', { screen: 'Login' }),
        },
      ]}
    />
  );
}
