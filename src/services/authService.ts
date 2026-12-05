import type {
  AuthResponse,
  InstitutionOption,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types';
import { apiClient } from './apiClient';
import { ApiError } from './apiError';

interface RawInstitution {
  id?: string | number;
  name?: string;
  shortName?: string;
  level?: string;
}

interface RawUser {
  id?: string | number;
  name?: string;
  email?: string;
  institutionId?: string | number;
  institutionName?: string;
  institution?: string | RawInstitution;
  createdAt?: string;
}

interface RawAuthResponse {
  token?: string;
  accessToken?: string;
  jwt?: string;
  user?: RawUser;
  data?: {
    token?: string;
    accessToken?: string;
    user?: RawUser;
  };
}

function normalizeUser(raw: RawUser | undefined, fallback?: Partial<User>): User {
  const institutionObj =
    raw?.institution && typeof raw.institution === 'object' ? raw.institution : undefined;
  const institutionText =
    typeof raw?.institution === 'string' ? raw.institution : institutionObj?.name;

  const institutionId = String(
    raw?.institutionId ?? institutionObj?.id ?? fallback?.institutionId ?? '',
  );
  const institutionName =
    raw?.institutionName ?? institutionText ?? fallback?.institutionName ?? 'Tu campus';

  return {
    id: String(raw?.id ?? fallback?.id ?? ''),
    name: raw?.name ?? fallback?.name ?? '',
    email: raw?.email ?? fallback?.email ?? '',
    institutionId,
    institutionName,
    createdAt: raw?.createdAt ?? fallback?.createdAt ?? new Date().toISOString(),
  };
}

function normalizeAuthResponse(
  raw: RawAuthResponse,
  fallbackUser?: Partial<User>,
): AuthResponse {
  const container = raw.data ?? raw;
  const token = container.token ?? container.accessToken ?? raw.jwt;
  const rawUser = container.user ?? raw.user;

  if (!token || typeof token !== 'string') {
    throw new ApiError('La respuesta del servidor no incluyó un token de autenticación válido.', {
      code: 'SERVER_ERROR',
      details: raw,
    });
  }

  return {
    token,
    user: normalizeUser(rawUser, fallbackUser),
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiClient.post<RawAuthResponse>(
      '/auth/login',
      {
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
      },
      { requiresAuth: false },
    );

    return normalizeAuthResponse(response, {
      email: payload.email.trim().toLowerCase(),
    });
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanName = payload.name.trim();
    const cleanInstitution = payload.institutionName.trim();

    const response = await apiClient.post<RawAuthResponse>(
      '/auth/register',
      {
        name: cleanName,
        email: cleanEmail,
        password: payload.password,
        institutionId: payload.institutionId,
        institutionName: cleanInstitution,
        institution: cleanInstitution,
      },
      { requiresAuth: false },
    );

    return normalizeAuthResponse(response, {
      name: cleanName,
      email: cleanEmail,
      institutionId: payload.institutionId,
      institutionName: cleanInstitution,
    });
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<RawUser | { user: RawUser }>('/auth/me');
    const rawUser =
      response && typeof response === 'object' && 'user' in response
        ? response.user
        : (response as RawUser);

    return normalizeUser(rawUser);
  },

  async getInstitutions(): Promise<InstitutionOption[]> {
    const response = await apiClient.get<RawInstitution[] | { data?: RawInstitution[] }>(
      '/institutions',
      { requiresAuth: false },
    );

    const list = Array.isArray(response) ? response : (response?.data ?? []);

    return list
      .filter((item) => Boolean(item?.name))
      .map((item, index) => ({
        id: String(item.id ?? `inst-${index}`),
        name: String(item.name),
        shortName: item.shortName,
        level: item.level,
      }));
  },
};
