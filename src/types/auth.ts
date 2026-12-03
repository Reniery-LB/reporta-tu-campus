import type { Institution, User } from './domain';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  institutionId: string;
  institutionName: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface InstitutionOption extends Institution {
  level?: string;
}
