import { MaterialIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertBanner, AppButton, AppCard, AppInput, AppText } from '../../components';
import { brand, colors, radius, sizes, spacing } from '../../theme';
import type { AuthStackParamList } from '../../types';
import {
  hasValidationErrors,
  validateLoginForm,
  type LoginFormErrors,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

interface FeedbackState {
  variant: 'error' | 'info';
  title: string;
  message: string;
}

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const clearFieldError = (field: keyof LoginFormErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleSubmit = () => {
    const errors = validateLoginForm({ email, password });
    setFieldErrors(errors);

    if (hasValidationErrors(errors)) {
      setFeedback({
        variant: 'error',
        title: 'Revisa tus datos',
        message: 'Completa tu correo institucional y contraseña para continuar.',
      });
      return;
    }

    setFeedback({
      variant: 'info',
      title: 'Formulario validado',
      message:
        'La conexión con el endpoint /auth/login y la persistencia del token JWT se integrarán en la Etapa 4.',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandHeader}>
            <View style={styles.brandIcon}>
              <MaterialIcons name="apartment" size={32} color={colors.onPrimary} />
            </View>
            <View style={styles.brandTexts}>
              <AppText variant="displayLgMobile" color="onSurface" align="center">
                {brand.appName}
              </AppText>
              <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
                {brand.tagline}
              </AppText>
            </View>
          </View>

          <AppCard style={styles.card}>
            <View style={styles.cardHeader}>
              <AppText variant="headlineMd" color="onSurface">
                Iniciar sesión
              </AppText>
              <AppText variant="bodyMd" color="onSurfaceVariant">
                Ingresa con tu correo institucional para ver los reportes de tu campus.
              </AppText>
            </View>

            {feedback ? (
              <AlertBanner
                variant={feedback.variant}
                title={feedback.title}
                message={feedback.message}
              />
            ) : null}

            <View style={styles.form}>
              <AppInput
                label="Correo institucional"
                placeholder="correo@institucion.edu"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  clearFieldError('email');
                }}
                error={fieldErrors.email}
                leftIcon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
              />

              <AppInput
                label="Contraseña"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  clearFieldError('password');
                }}
                error={fieldErrors.password}
                leftIcon="lock-outline"
                rightIcon={showPassword ? 'visibility-off' : 'visibility'}
                onRightIconPress={() => setShowPassword((prev) => !prev)}
                rightIconAccessibilityLabel={
                  showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                }
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />

              <AppButton label={brand.actions.signIn} onPress={handleSubmit} />
            </View>
          </AppCard>

          <View style={styles.footer}>
            <AppText variant="bodyMd" color="onSurfaceVariant">
              ¿Aún no tienes cuenta?
            </AppText>
            <Pressable
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.footerLink, pressed && styles.footerLinkPressed]}
            >
              <AppText variant="labelLg" color="primary">
                {brand.actions.createAccount}
              </AppText>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterXl,
    gap: spacing.gutterXl,
  },
  brandHeader: {
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  brandIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTexts: {
    gap: spacing.gutterXs,
    alignItems: 'center',
  },
  card: {
    padding: spacing.gutterXl,
    gap: spacing.gutterLg,
  },
  cardHeader: {
    gap: spacing.gutterXs,
  },
  form: {
    gap: spacing.gutterLg,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterXs,
    flexWrap: 'wrap',
  },
  footerLink: {
    minHeight: sizes.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.gutterXs,
  },
  footerLinkPressed: {
    opacity: 0.7,
  },
});
