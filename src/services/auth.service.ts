import { apiRequest, setAuthToken } from './apiClient';

export interface AuthRouting {
  dashboard: 'caretaker' | 'landlord' | 'tenant' | 'admin';
  propertyId: number | null;
  propertyIds?: number[];
  unitId?: number | null;
  permissions: string[];
}

export interface RegisterPayload {
  fullName: string;
  email?: string;
  phone?: string;
  password: string;
  role: 'landlord' | 'caretaker' | 'tenant';
  inviteToken?: string;
  estateTitle?: string;
  title?: string;
}

export interface AuthResponse {
  user: Record<string, any>;
  token: string;
  routing: AuthRouting;
  otpRequired?: boolean;
  otpExpiresAt?: string;
  devOtp?: string;
  verified?: boolean;
}

export async function registerAccount(payload: RegisterPayload) {
  const data = await apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (data?.token) {
    await setAuthToken(data.token);
  }
  return data;
}

export async function verifyRegistrationOtp(identifier: string, otp: string) {
  const data = await apiRequest<AuthResponse>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier, otp }),
  });
  if (data?.token) {
    await setAuthToken(data.token);
  }
  return data;
}

export async function resendRegistrationOtp(identifier: string) {
  return apiRequest<{ otpExpiresAt: string; devOtp?: string }>(
    '/auth/resend-otp',
    {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    },
  );
}

export async function loginAccount(identifier: string, password: string) {
  const data = await apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
  if (data?.token) {
    await setAuthToken(data.token);
  }
  return data;
}

export async function requestPasswordReset(identifier: string) {
  return apiRequest<{ otpExpiresAt: string; devOtp?: string }>(
    '/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    },
  );
}

export async function verifyRecoveryOtpCode(identifier: string, otp: string) {
  return apiRequest<{ verified: boolean }>('/auth/verify-recovery-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier, otp }),
  });
}

export async function resetAccountPassword(params: {
  identifier: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}