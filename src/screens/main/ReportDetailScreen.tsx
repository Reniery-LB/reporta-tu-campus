import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { PlaceholderScreen } from '../PlaceholderScreen';
import type { RootStackParamList } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportDetail'>;

export function ReportDetailScreen({ route }: Props) {
  return (
    <PlaceholderScreen
      title="Detalle del reporte"
      subtitle={`Vista preparada para consultar el reporte (${route.params.reportId}) y habilitar edición/eliminación únicamente para su autor.`}
      stageNote="El detalle completo y gestión de estados se implementarán en las Etapas 5 y 7."
    />
  );
}
