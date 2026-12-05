import React from 'react';
import { Text, type TextProps } from 'react-native';
import { colors, typography, type AppColorName, type TypographyVariant } from '../theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: AppColorName | string;
  align?: 'left' | 'center' | 'right';
}

export function AppText({
  variant = 'bodyMd',
  color = 'onSurface',
  align,
  style,
  ...rest
}: AppTextProps) {
  const resolvedColor = color in colors ? colors[color as AppColorName] : color;

  return (
    <Text
      style={[
        typography[variant],
        { color: resolvedColor },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    />
  );
}
