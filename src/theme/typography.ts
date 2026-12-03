import type { TextStyle } from 'react-native';

export const fontFamilies = {
  displaySemiBold: 'WixMadeforDisplay_600SemiBold',
  displayBold: 'WixMadeforDisplay_700Bold',
  bodyRegular: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemiBold: 'InstrumentSans_600SemiBold',
  bodyBold: 'InstrumentSans_700Bold',
  monoMedium: 'RedHatMono_500Medium',
} as const;

export const typography = {
  displayLg: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  displayLgMobile: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.25,
  },
  headlineLg: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  headlineMd: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.1,
  },
  titleLg: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0,
  },
  titleMd: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyLg: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  bodySm: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  labelLg: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  labelMd: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  labelSm: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
  },
  monoSm: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
