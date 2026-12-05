import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { User } from '../types';

const TOKEN_STORAGE_KEY = 'reporta_tu_campus_jwt';
const USER_STORAGE_KEY = 'reporta_tu_campus_user';

export interface StoredSession {
  token: string;
  user: User;
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
    return null;
  }

  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
    return;
  }

  await SecureStore.deleteItemAsync(key);
}

export const sessionStorage = {
  async saveSession(session: StoredSession): Promise<void> {
    await Promise.all([
      setItem(TOKEN_STORAGE_KEY, session.token),
      setItem(USER_STORAGE_KEY, JSON.stringify(session.user)),
    ]);
  },

  async getToken(): Promise<string | null> {
    try {
      return await getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  async getSession(): Promise<StoredSession | null> {
    try {
      const [token, rawUser] = await Promise.all([
        getItem(TOKEN_STORAGE_KEY),
        getItem(USER_STORAGE_KEY),
      ]);

      if (!token || !rawUser) {
        return null;
      }

      const parsed = JSON.parse(rawUser) as Partial<User>;
      if (!parsed || typeof parsed.id !== 'string' || typeof parsed.email !== 'string') {
        await this.clearSession();
        return null;
      }

      return {
        token,
        user: parsed as User,
      };
    } catch {
      await this.clearSession();
      return null;
    }
  },

  async clearSession(): Promise<void> {
    await Promise.allSettled([
      deleteItem(TOKEN_STORAGE_KEY),
      deleteItem(USER_STORAGE_KEY),
    ]);
  },
};
