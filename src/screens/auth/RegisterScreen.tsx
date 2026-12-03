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
import {
  AlertBanner,
  AppButton,
  AppCard,
  AppInput,
  AppText,
  InstitutionPicker,
  ScreenHeader,
} from '../../components';
import { brand, colors, sizes, spacing } from '../../theme';
import type { AuthStackParamList, InstitutionOption } from '../../types';
import {
  hasValidationErrors,
  validateRegisterForm,
  type RegisterFormErrors,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

interface FeedbackState {
  variant: 'error' | 'info';
  title: string;
  message: string;
}

export function RegisterScreen({ navigation }: Props) {
  const [institution, setInstitution] = useState<InstitutionOption | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFormErrors>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const clearFieldError = (field: keyof RegisterFormErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleSubmit = () => {
    const errors = validateRegisterForm({
      institutionName: institution?.name ?? '',
      name,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);

    if (hasValidationErrors(errors)) {
      setFeedback({
        variant: 'error',
        title: 'Completa los campos requeridos',
        message: 'Verifica tu institución educativa, datos personales y contraseña.',
      });
      return;
    }

    setFeedback({
      variant: 'info',
      title: 'Registro validado',
      message: `Institución seleccionada: ${institution?.name}. La creación real de cuenta con /auth/register se conectará en la Etapa 4.`,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScreenHeader
        title="Crear cuenta"
        subtitle={brand.appName}
        onBackPress={() => navigation.goBack()}
        backAccessibilityLabel="Volver a iniciar sesión"
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppCard style={styles.card}>
            <AppText variant="bodyMd" color="onSurfaceVariant">
              Selecciona tu institución educativa y regístrate con tu correo para ver y enviar
              reportes de tu plantel.
            </AppText>

            {feedback ? (
              <AlertBanner
                variant={feedback.variant}
                title={feedback.title}
                message={feedback.message}
              />
            ) : null}

            <View style={styles.form}>
              <InstitutionPicker
                value={institution}
                error={fieldErrors.institutionName}
                onSelect={(selected) => {
                  setInstitution(selected);
                  clearFieldError('institutionName');
                }}
              />

              <AppInput
                label="Nombre completo"
                placeholder="Ej. Nombre y apellidos"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  clearFieldError('name');
                }}
                error={fieldErrors.name}
                leftIcon="person-outline"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
              />

              <AppInput
                label="Correo institucional"
                placeholder="correo@institucion.edu"
                helperText={brand.emailHelper}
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
                placeholder="Mínimo 8 caracteres"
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
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
              />

              <AppInput
                label="Confirmar contraseña"
                placeholder="Repite tu contraseña"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  clearFieldError('confirmPassword');
                }}
                error={fieldErrors.confirmPassword}
                leftIcon="lock-outline"
                rightIcon={showConfirmPassword ? 'visibility-off' : 'visibility'}
                onRightIconPress={() => setShowConfirmPassword((prev) => !prev)}
                rightIconAccessibilityLabel={
                  showConfirmPassword
                    ? 'Ocultar confirmación de contraseña'
                    : 'Mostrar confirmación de contraseña'
                }
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />

              <AppButton label={brand.actions.createAccount} onPress={handleSubmit} />
            </View>
          </AppCard>

          <View style={styles.footer}>
            <AppText variant="bodyMd" color="onSurfaceVariant">
              ¿Ya tienes una cuenta?
            </AppText>
            <Pressable
              onPress={() => navigation.navigate('Login')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.footerLink, pressed && styles.footerLinkPressed]}
            >
              <AppText variant="labelLg" color="primary">
                Iniciar sesión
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
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterLg,
    gap: spacing.gutterXl,
  },
  card: {
    padding: spacing.gutterXl,
    gap: spacing.gutterLg,
  },
  form: {
    gap: spacing.gutterLg,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterXs,
    paddingBottom: spacing.gutterSm,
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
