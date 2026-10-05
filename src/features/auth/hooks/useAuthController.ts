import { useState } from "react";
import { loginAccount, registerAccount, type AuthResponse, type BackendUser } from "../api/authApi";
import type { LoginData, RegistrationData, User } from "../types/user";
import { resolveApiUrl } from "@/shared/api/client";

const SESSION_KEY = "connecta-session";

type StoredSession = {
  accessToken: string;
  user: User;
};

function readSession(): StoredSession | null {
  try {
    const value = localStorage.getItem(SESSION_KEY);
    return value ? (JSON.parse(value) as StoredSession) : null;
  } catch {
    return null;
  }
}

function toUser(user: BackendUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    profilePhoto: resolveApiUrl(user.profileImageUrl),
  };
}

function persistSession(session: AuthResponse) {
  const stored: StoredSession = {
    accessToken: session.accessToken,
    user: toUser(session.user),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(stored));
  return stored;
}

export function useAuthController() {
  const [session, setSession] = useState<StoredSession | null>(() => readSession());

  async function register(data: RegistrationData) {
    await registerAccount(data);
    const nextSession = persistSession(
      await loginAccount({ identifier: data.email, password: data.password }),
    );
    setSession(nextSession);
  }

  async function login(data: LoginData) {
    const nextSession = persistSession(await loginAccount(data));
    setSession(nextSession);
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  return {
    user: session?.user ?? null,
    accessToken: session?.accessToken ?? null,
    login,
    logout,
    register,
  };
}
