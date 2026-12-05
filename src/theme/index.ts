import { DefaultTheme, type Theme } from '@react-navigation/native';
import { brand } from './brand';
import { colors, darkColors, lightColors, semanticColors, statusColors } from './colors';
import { useAppFonts } from './fonts';
import { motion, radius, sizes, spacing } from './spacing';
import { fontFamilies, typography } from './typography';

export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: lightColors.primary,
    background: lightColors.surface,
    card: lightColors.surfaceContainerLowest,
    text: lightColors.onSurface,
    border: lightColors.outlineVariant,
    notification: lightColors.error,
  },
};

export const theme = {
  colors,
  lightColors,
  darkColors,
  semanticColors,
  statusColors,
  typography,
  fontFamilies,
  spacing,
  radius,
  sizes,
  motion,
  brand,
  navigationTheme,
} as const;

export {
  brand,
  colors,
  darkColors,
  fontFamilies,
  lightColors,
  motion,
  radius,
  semanticColors,
  sizes,
  spacing,
  statusColors,
  typography,
  useAppFonts,
};

export type { AppColorName, StatusPalette } from './colors';
export type { TypographyVariant } from './typography';
