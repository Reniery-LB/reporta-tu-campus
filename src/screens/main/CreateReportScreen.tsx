import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { RootStackParamList } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateReport'>;

export function CreateReportScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Crear reporte"
      subtitle="Formulario de incidencia con fotografía obligatoria capturada desde la cámara nativa."
      stageNote="La integración con la cámara del dispositivo y publicación de reportes se implementarán en la Etapa 6."
      actions={[
        {
          label: 'Volver',
          onPress: () => navigation.goBack(),
        },
      ]}
    />
  );
}
