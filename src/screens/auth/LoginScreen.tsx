import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { AuthStackParamList } from '../../types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Iniciar sesión"
      subtitle="Acceso con correo y contraseña vinculados a tu institución educativa."
      stageNote="Pantalla base de navegación. El diseño completo y la validación se implementarán en la Etapa 3."
      actions={[
        {
          label: 'Ir a Crear cuenta',
          onPress: () => navigation.navigate('Register'),
        },
      ]}
    />
  );
}
