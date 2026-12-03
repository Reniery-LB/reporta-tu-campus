import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { AuthStackParamList } from '../../types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Crear cuenta"
      subtitle="Registro de usuario con selección o búsqueda de tu institución educativa."
      stageNote="Pantalla base de navegación. El formulario y selector de institución se implementarán en la Etapa 3."
      actions={[
        {
          label: 'Volver a Iniciar sesión',
          onPress: () => navigation.goBack(),
        },
      ]}
    />
  );
}
