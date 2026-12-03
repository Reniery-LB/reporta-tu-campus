import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { colors, radius, sizes, spacing, typography } from '../theme';
import type { MaterialIconName } from './AppButton';
import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label: string;
  helperText?: string;
  error?: string;
  leftIcon?: MaterialIconName;
  rightIcon?: MaterialIconName;
  onRightIconPress?: () => void;
  rightIconAccessibilityLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  helperText,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  rightIconAccessibilityLabel,
  containerStyle,
  style,
  multiline,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary
      : colors.outlineVariant;

  return (
    <View style={[styles.container, containerStyle]}>
      <AppText variant="labelMd" color="onSurface">
        {label}
      </AppText>

      <View
        style={[
          styles.fieldWrapper,
          multiline && styles.multilineWrapper,
          { borderColor, borderWidth: focused || error ? 1.5 : 1 },
        ]}
      >
        {leftIcon ? (
          <MaterialIcons
            name={leftIcon}
            size={20}
            color={error ? colors.error : focused ? colors.primary : colors.outline}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          placeholderTextColor={colors.outline}
          multiline={multiline}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            style,
          ]}
          {...rest}
        />

        {rightIcon ? (
          onRightIconPress ? (
            <Pressable
              onPress={onRightIconPress}
              accessibilityRole="button"
              accessibilityLabel={rightIconAccessibilityLabel ?? label}
              style={({ pressed }) => [
                styles.rightButton,
                pressed && styles.rightButtonPressed,
              ]}
            >
              <MaterialIcons name={rightIcon} size={20} color={colors.onSurfaceVariant} />
            </Pressable>
          ) : (
            <MaterialIcons
              name={rightIcon}
              size={20}
              color={colors.outline}
              style={styles.rightIconStatic}
            />
          )
        ) : null}
      </View>

      {error ? (
        <AppText variant="bodySm" color="error">
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="bodySm" color="onSurfaceVariant">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  fieldWrapper: {
    minHeight: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  multilineWrapper: {
    minHeight: 108,
    alignItems: 'flex-start',
    paddingVertical: spacing.gutterSm,
  },
  leftIcon: {
    marginTop: 1,
  },
  input: {
    flex: 1,
    ...typography.bodyLg,
    color: colors.onSurface,
    paddingVertical: 10,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingVertical: 4,
  },
  rightButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightButtonPressed: {
    backgroundColor: colors.surfaceContainerLow,
  },
  rightIconStatic: {
    marginLeft: 2,
  },
});
