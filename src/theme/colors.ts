import type { ReportStatus } from '../types';

export const semanticColors = {
  success: '#15803D',
  onSuccess: '#FFFFFF',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#14532D',
  warning: '#B45309',
  onWarning: '#FFFFFF',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',
  info: '#1D4ED8',
  onInfo: '#FFFFFF',
  infoContainer: '#DBEAFE',
  onInfoContainer: '#1E3A8A',
} as const;

export const lightColors = {
  ...semanticColors,
  primary: '#003FB1',
  onPrimary: '#FFFFFF',
  primaryContainer: '#1A56DB',
  onPrimaryContainer: '#D4DCFF',
  secondary: '#4B5C92',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#DBE1FF',
  onSecondaryContainer: '#1B2D61',
  tertiary: '#852B00',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFDBCF',
  onTertiaryContainer: '#380D00',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  background: '#FAF8FF',
  onBackground: '#191B23',
  surface: '#FAF8FF',
  surfaceDim: '#D9D9E4',
  surfaceBright: '#FAF8FF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F3F3FE',
  surfaceContainer: '#EDEDF8',
  surfaceContainerHigh: '#E7E7F3',
  surfaceContainerHighest: '#E2E1ED',
  onSurface: '#191B23',
  surfaceVariant: '#DFE1F3',
  onSurfaceVariant: '#434654',
  outline: '#737686',
  outlineVariant: '#C3C5D7',
  inverseSurface: '#2E3039',
  inverseOnSurface: '#F0F0FB',
  inversePrimary: '#B5C4FF',
} as const;

export const darkColors = {
  ...semanticColors,
  primary: '#B5C4FF',
  onPrimary: '#00297A',
  primaryContainer: '#1A56DB',
  onPrimaryContainer: '#D4DCFF',
  secondary: '#B5C4FF',
  onSecondary: '#1B2D61',
  secondaryContainer: '#334479',
  onSecondaryContainer: '#DBE1FF',
  tertiary: '#FFB59A',
  onTertiary: '#5B1B00',
  tertiaryContainer: '#802A00',
  onTertiaryContainer: '#FFDBCF',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  background: '#11131B',
  onBackground: '#E2E1ED',
  surface: '#11131B',
  surfaceDim: '#11131B',
  surfaceBright: '#373941',
  surfaceContainerLowest: '#0C0E15',
  surfaceContainerLow: '#191B23',
  surfaceContainer: '#1D1F27',
  surfaceContainerHigh: '#282A32',
  surfaceContainerHighest: '#33343D',
  onSurface: '#E2E1ED',
  surfaceVariant: '#434654',
  onSurfaceVariant: '#C3C5D7',
  outline: '#8D90A0',
  outlineVariant: '#434654',
  inverseSurface: '#E2E1ED',
  inverseOnSurface: '#2E3039',
  inversePrimary: '#1353D8',
} as const;

export const colors = lightColors;

export type AppColorName = keyof typeof lightColors;

export interface StatusPalette {
  background: string;
  text: string;
  accent: string;
}

export const statusColors: Record<ReportStatus, StatusPalette> = {
  PENDING: {
    background: lightColors.warningContainer,
    text: lightColors.onWarningContainer,
    accent: lightColors.warning,
  },
  IN_PROGRESS: {
    background: lightColors.infoContainer,
    text: lightColors.onInfoContainer,
    accent: lightColors.info,
  },
  RESOLVED: {
    background: lightColors.successContainer,
    text: lightColors.onSuccessContainer,
    accent: lightColors.success,
  },
};
