import { apiRequest } from "@/shared/api/client";
import type { LoginData, RegistrationData } from "../types/user";

export type BackendUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileImageUrl?: string | null;
  createdAt?: string;
};

export type AuthResponse = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: BackendUser;
};

export function registerAccount(data: RegistrationData) {
  const body = new FormData();
  body.append("name", data.name.trim());
  body.append("email", data.email.trim());
  body.append("phone", data.phone.trim());
  body.append("password", data.password);
  if (data.photo) {
    body.append("photo", data.photo);
  }

  return apiRequest<BackendUser>("/api/v1/auth/register", {
    method: "POST",
    body,
  });
}

export function loginAccount(data: LoginData) {
  return apiRequest<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: data.identifier.trim(),
      password: data.password,
    }),
  });
}
