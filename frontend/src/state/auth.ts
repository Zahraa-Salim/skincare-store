export interface AuthUser {
  id: number;
  email: string;
  first_name: string;
  last_name?: string;
  skin_type: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
}

const TOKEN_KEY = 'lum_token';
const USER_KEY  = 'lum_user';

export function loadAuthState(): AuthState {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw   = localStorage.getItem(USER_KEY);
    const user  = raw ? (JSON.parse(raw) as AuthUser) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function saveAuthState(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthState(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
