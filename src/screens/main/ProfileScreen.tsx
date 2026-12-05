import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { useAuth } from '../../context';
import { brand } from '../../theme';
import type { MainTabParamList, RootStackParamList } from '../../types';
import { PlaceholderScreen } from '../PlaceholderScreen';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileScreen(_props: Props) {
  const { user, signOut } = useAuth();

  return (
    <PlaceholderScreen
      title={user?.name || 'Perfil'}
      subtitle={
        user
          ? `${user.email} · ${user.institutionName}`
          : 'Datos de tu cuenta, institución educativa asociada y opción para cerrar sesión.'
      }
      stageNote="La vista detallada de perfil y confirmación de cierre de sesión se completarán en la Etapa 7."
      actions={[
        {
          label: brand.actions.signOut,
          onPress: () => {
            void signOut();
          },
        },
      ]}
    />
  );
}
