const BASE_URL = 'http://localhost:8080/api';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'BUYER' | 'SELLER' | 'INSPECTOR' | 'SHIPPER' | 'ADMIN';
}

export interface BuyerRegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'BUYER' | 'SELLER';
}

const STORAGE_KEY = 'rebike_user';

/**
 * Login — calls POST /api/users/login
 */
export async function login(email: string, password: string): Promise<AuthUser> {
  const response = await fetch(`${BASE_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.error || json.message || 'Đăng nhập thất bại');
  }

  const user: AuthUser = json.data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth-change'));
  return user;
}

/** Sign in or create a buyer account using a Google ID token. */
export async function loginWithGoogle(credential: string): Promise<AuthUser> {
  const response = await fetch(`${BASE_URL}/users/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });

  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.error || json.message || 'Đăng nhập Google thất bại');
  }

  const user: AuthUser = {
    ...json.data,
    phone: json.data.phone || '',
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth-change'));
  return user;
}

export function getPostLoginPath(user: AuthUser): string {
  switch (user.role) {
    case 'SELLER': return '/seller/dashboard';
    case 'SHIPPER': return '/shipper';
    case 'INSPECTOR': return '/inspector/dashboard';
    case 'ADMIN': return '/admin/users';
    default: return '/';
  }
}

/**
 * Register buyer account — calls POST /api/users/register
 */
export async function requestRegistrationOtp(payload: BuyerRegisterPayload): Promise<void> {
  const response = await fetch(`${BASE_URL}/users/register/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.error || json.message || 'Không gửi được mã OTP');
  }
}

export async function registerBuyer(payload: BuyerRegisterPayload, code: string): Promise<AuthUser> {
  const response = await fetch(`${BASE_URL}/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, code }),
  });

  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.error || json.message || 'Đăng ký thất bại');
  }

  const user: AuthUser = {
    ...json.data,
    phone: json.data.phone || '',
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth-change'));
  return user;
}

export async function requestPasswordResetOtp(email: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/users/forgot-password/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.error || json.message || 'Không gửi được mã OTP');
  }
}

export async function resetPasswordWithOtp(email: string, code: string, newPassword: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/users/forgot-password/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, newPassword }),
  });
  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.error || json.message || 'Không đặt lại được mật khẩu');
  }
}

/**
 * Logout — clear stored user
 */
export function logout(): void {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event('auth-change'));
}

/**
 * Get current logged-in user (from localStorage)
 */
export function getCurrentUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function isLoggedIn(): boolean {
  return getCurrentUser() !== null;
}

export function isSeller(): boolean {
  const user = getCurrentUser();
  return user?.role === 'SELLER';
}

export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user?.role === 'ADMIN';
}

export function isShipper(): boolean {
  const user = getCurrentUser();
  return user?.role === 'SHIPPER';
}
