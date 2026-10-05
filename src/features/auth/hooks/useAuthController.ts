import { useState } from "react";
import type { LoginData, RegistrationData, User } from "../types/user";

type StoredAccount = User & {
  passwordHash: string;
};

const ACCOUNTS_KEY = "connecta-demo-accounts";
const SESSION_KEY = "connecta-demo-session";

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export function useAuthController() {
  const [user, setUser] = useState<User | null>(() =>
    readJson<User | null>(SESSION_KEY, null),
  );

  async function register(data: RegistrationData) {
    const accounts = readJson<StoredAccount[]>(ACCOUNTS_KEY, []);
    const normalizedEmail = data.email.trim().toLowerCase();

    if (accounts.some((account) => account.email === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }

    const account: StoredAccount = {
      id: crypto.randomUUID(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: normalizedEmail,
      profilePhoto: data.profilePhoto,
      passwordHash: await hashPassword(data.password),
    };

    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
    const { passwordHash: _, ...safeUser } = account;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);
  }

  async function login(data: LoginData) {
    const accounts = readJson<StoredAccount[]>(ACCOUNTS_KEY, []);
    const normalizedIdentifier = data.identifier.trim().toLowerCase();
    const normalizedPhone = normalizePhone(data.identifier);
    const passwordHash = await hashPassword(data.password);
    const account = accounts.find(
      (candidate) =>
        (candidate.email === normalizedIdentifier ||
          normalizePhone(candidate.phone) === normalizedPhone) &&
        candidate.passwordHash === passwordHash,
    );

    if (!account) {
      throw new Error("Incorrect email, phone number, or password.");
    }

    const { passwordHash: _, ...safeUser } = account;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return { user, login, logout, register };
}
