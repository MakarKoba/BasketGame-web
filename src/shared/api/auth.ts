import type { SocialAuthResponse } from "@/entities/auth/model/types";
import { apiClient } from "@/shared/api";
import { clearTokens, setAccessToken } from "@/shared/lib/auth";

export type RegistrationRequest = {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
};

export type RegistrationResponse = {
  detail?: string;
};

export type VerifyEmailRequest = {
  token: string;
};

export type ApiRequestError = Error & {
  status?: number;
  data?: unknown;
};

export type RefreshResponse = {
  access: string;
};

export async function registerUser(
  payload: RegistrationRequest,
): Promise<RegistrationResponse> {
  const { data } = await apiClient.post<RegistrationResponse>(
    "/profile/register",
    payload,
  );

  return data;
}

export async function verifyEmail(
  payload: VerifyEmailRequest,
): Promise<unknown> {
  const { data } = await apiClient.post<unknown>(
    "/profile/register/confirm",
    payload,
  );

  return data;
}

export async function getProviderUrl(provider: string): Promise<string | null> {
  const { data } = await apiClient.get<{
    authorization_url?: string;
  }>(`/user/auth/${provider}/url/`);

  return (data && data.authorization_url) || null;
}

export async function getYandexAuthUrl(): Promise<string> {
  const { data } = await apiClient.get<{ authorization_url: string }>(
    "/user/auth/yandex/url/",
  );
  return data.authorization_url;
}

export async function getMailRuAuthUrl(): Promise<string> {
  const { data } = await apiClient.get<{ authorization_url: string }>(
    "/user/auth/mailru/url/",
  );
  return data.authorization_url;
}

export async function yandexAuth(
  code: string,
  state?: string,
): Promise<SocialAuthResponse> {
  const { data } = await apiClient.post<SocialAuthResponse>(
    "/user/auth/yandex/callback/",
    { code, state },
  );
  return data;
}

export async function mailRuAuth(
  code: string,
  state?: string,
): Promise<SocialAuthResponse> {
  const { data } = await apiClient.post<SocialAuthResponse>(
    "/user/auth/mailru/callback/",
    { code, state },
  );
  return data;
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    clearTokens();
  }
}

export async function refreshToken(): Promise<{ access: string }> {
  const { data } = await apiClient.post<RefreshResponse>("/auth/refresh");

  setAccessToken(data.access);

  return { access: data.access };
}

export default {
  registerUser,
  verifyEmail,
  getProviderUrl,
  getYandexAuthUrl,
  getMailRuAuthUrl,
  yandexAuth,
  mailRuAuth,
  logout,
  refreshToken,
};