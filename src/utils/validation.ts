export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export interface RegisterFormValues {
  institutionName: string;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterFormErrors {
  institutionName?: string;
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};
  const email = values.email.trim();
  const password = values.password;

  if (!email) {
    errors.email = 'Ingresa tu correo institucional.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!password.trim()) {
    errors.password = 'Ingresa tu contraseña.';
  }

  return errors;
}

export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};
  const institutionName = values.institutionName.trim();
  const name = values.name.trim();
  const email = values.email.trim();
  const password = values.password;
  const confirmPassword = values.confirmPassword;

  if (!institutionName) {
    errors.institutionName = 'Selecciona o escribe tu institución educativa.';
  } else if (institutionName.length < 3) {
    errors.institutionName = 'El nombre de la institución debe tener al menos 3 caracteres.';
  }

  if (!name) {
    errors.name = 'Ingresa tu nombre completo.';
  } else if (name.length < 3) {
    errors.name = 'Ingresa al menos 3 caracteres para tu nombre.';
  }

  if (!email) {
    errors.email = 'Ingresa tu correo institucional.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!password) {
    errors.password = 'Crea una contraseña para tu cuenta.';
  } else if (password.length < 8) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
}

export function hasValidationErrors<T extends object>(errors: T): boolean {
  return Object.values(errors).some(Boolean);
}

export interface CreateReportFormValues {
  title: string;
  category: string | null;
  location: string;
  description: string;
  photoUri: string | null;
}

export interface CreateReportFormErrors {
  title?: string;
  category?: string;
  location?: string;
  description?: string;
  photoUri?: string;
}

export function validateCreateReportForm(
  values: CreateReportFormValues,
): CreateReportFormErrors {
  const errors: CreateReportFormErrors = {};

  if (!values.photoUri?.trim()) {
    errors.photoUri = 'Toma una fotografía con la cámara antes de publicar el reporte.';
  }

  const title = values.title.trim();
  if (!title) {
    errors.title = 'Ingresa un título breve para la incidencia.';
  } else if (title.length < 4) {
    errors.title = 'El título debe tener al menos 4 caracteres.';
  }

  if (!values.category) {
    errors.category = 'Selecciona una categoría.';
  }

  const location = values.location.trim();
  if (!location) {
    errors.location = 'Indica la ubicación dentro del campus.';
  } else if (location.length < 3) {
    errors.location = 'Describe con un poco más de detalle la ubicación.';
  }

  const description = values.description.trim();
  if (!description) {
    errors.description = 'Describe el problema observado.';
  } else if (description.length < 10) {
    errors.description = 'La descripción debe tener al menos 10 caracteres.';
  }

  return errors;
}
