import type { ReportCategory, ReportStatus } from '../types';

export const brand = {
  appName: 'Reporta tu Campus',
  tagline: 'Reportes de mantenimiento para tu plantel educativo',
  defaultCampusLabel: 'Tu campus',
  institutionHelper: 'Solo verás los reportes correspondientes a esta institución.',
  emailHelper: 'Usa el correo de estudiante o personal de tu plantel.',
  institutionPlaceholder: 'Busca o selecciona tu escuela o campus',
  reportPhotoHint:
    'Toma una foto clara del problema para ayudar a mantenimiento a ubicarlo rápido.',
  statusLabels: {
    PENDING: 'Pendiente',
    IN_PROGRESS: 'En atención',
    RESOLVED: 'Resuelto',
  } as Record<ReportStatus, string>,
  categoryLabels: {
    LIGHTING: 'Iluminación',
    WATER_LEAK: 'Fugas',
    FURNITURE: 'Mobiliario',
    CLASSROOM: 'Salones',
    CLEANING: 'Limpieza',
    OTHER: 'Otros',
  } as Record<ReportCategory, string>,
  actions: {
    signIn: 'Entrar',
    createAccount: 'Crear cuenta',
    createReport: 'Crear reporte',
    createFirstReport: 'Crear mi primer reporte',
    openCamera: 'Abrir cámara',
    retakePhoto: 'Volver a tomar',
    usePhoto: 'Usar foto',
    publishReport: 'Publicar reporte',
    signOut: 'Cerrar sesión',
    retry: 'Reintentar',
    cancel: 'Cancelar',
  },
} as const;
