import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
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
import { DEFAULT_INSTITUTION_OPTIONS } from '../../constants/institutions';
import { useAuth } from '../../context';
import { ApiError, authService, getErrorMessage } from '../../services';
import { brand, colors, sizes, spacing } from '../../theme';
import type { AuthStackParamList, InstitutionOption } from '../../types';
import {
  hasValidationErrors,
  validateRegisterForm,
  type RegisterFormErrors,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

interface FeedbackState {
  variant: 'error';
  title: string;
  message: string;
}

export function RegisterScreen({ navigation }: Props) {
  const { signUp } = useAuth();

  const [institutionOptions, setInstitutionOptions] = useState<InstitutionOption[]>(
    DEFAULT_INSTITUTION_OPTIONS,
  );
  const [institution, setInstitution] = useState<InstitutionOption | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFormErrors>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    let active = true;

    async function loadInstitutions() {
      try {
        const remote = await authService.getInstitutions();
        if (active && remote.length > 0) {
          setInstitutionOptions(remote);
        }
      } catch {
        // Conserva el catálogo neutral local si el backend aún no expone /institutions
      }
    }

    loadInstitutions();

    return () => {
      active = false;
    };
  }, []);

  const clearFieldError = (field: keyof RegisterFormErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    const errors = validateRegisterForm({
      institutionName: institution?.name ?? '',
      name,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);

    if (hasValidationErrors(errors) || !institution) {
      setFeedback({
        variant: 'error',
        title: 'Completa los campos requeridos',
        message: 'Verifica tu institución educativa, datos personales y contraseña.',
      });
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);

    try {
      await signUp({
        name,
        email,
        password,
        institutionId: institution.id,
        institutionName: institution.name,
      });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CONFLICT') {
        setFeedback({
          variant: 'error',
          title: 'Correo ya registrado',
          message: error.message || 'Ya existe una cuenta asociada a este correo electrónico.',
        });
      } else if (error instanceof ApiError && error.isNetworkError) {
        setFeedback({
          variant: 'error',
          title: 'Sin conexión con el servidor',
          message: error.message,
        });
      } else {
        setFeedback({
          variant: 'error',
          title: 'No pudimos crear tu cuenta',
          message: getErrorMessage(error),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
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
                options={institutionOptions}
                disabled={isSubmitting}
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
                editable={!isSubmitting}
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
                editable={!isSubmitting}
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
                editable={!isSubmitting}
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
                editable={!isSubmitting}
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

              <AppButton
                label={isSubmitting ? 'Creando cuenta...' : brand.actions.createAccount}
                loading={isSubmitting}
                disabled={isSubmitting}
                onPress={handleSubmit}
              />
            </View>
          </AppCard>

          <View style={styles.footer}>
            <AppText variant="bodyMd" color="onSurfaceVariant">
              ¿Ya tienes una cuenta?
            </AppText>
            <Pressable
              disabled={isSubmitting}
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
