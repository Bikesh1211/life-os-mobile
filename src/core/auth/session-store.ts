import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};

const TOKEN_KEY = "lifeos.session_token";
const USER_KEY = "lifeos.session_user";

const webMemory = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    webMemory.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    const mem = webMemory.get(key);
    if (mem !== undefined) return mem;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    webMemory.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
    }
    return;
  }
  await SecureStore.deleteItemAsync(key).catch(() => undefined);
}

export async function saveSession(token: string, user: AuthUser): Promise<void> {
  await setItem(TOKEN_KEY, token);
  await setItem(USER_KEY, JSON.stringify(user));
}

export async function getSessionToken(): Promise<string | null> {
  return getItem(TOKEN_KEY);
}

export async function getStoredUser(): Promise<AuthUser | null> {
  const raw = await getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await deleteItem(TOKEN_KEY);
  await deleteItem(USER_KEY);
}
