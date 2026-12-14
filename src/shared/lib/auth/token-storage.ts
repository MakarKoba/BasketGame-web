const ACCESS_KEY = "ku_access";
const LEGACY_REFRESH_KEY = "ku_refresh";
const AUTH_CHANGED_EVENT = "ku:auth-changed";

export interface TokenPair {
  access: string;
  refresh?: string;
}

function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function subscribeAuthChanged(listener: () => void): () => void {
  window.addEventListener(AUTH_CHANGED_EVENT, listener);
  window.addEventListener("storage", listener);

  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(ACCESS_KEY);
  } catch {
    return null;
  }
}

/**
 * Refresh token is now stored in an HttpOnly cookie and is not readable from JS.
 * Kept only for backward-compatible imports.
 */
export function getRefreshToken(): string | null {
  return null;
}

export function setTokens({ access }: TokenPair): void {
  try {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.removeItem(LEGACY_REFRESH_KEY);
  } catch {
    // localStorage может быть недоступен
  }

  notifyAuthChanged();
}

export function setAccessToken(access: string): void {
  try {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.removeItem(LEGACY_REFRESH_KEY);
  } catch {
    // localStorage может быть недоступен
  }

  notifyAuthChanged();
}

export function clearTokens(): void {
  try {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(LEGACY_REFRESH_KEY);
  } catch {
    // localStorage может быть недоступен
  }

  notifyAuthChanged();
}
