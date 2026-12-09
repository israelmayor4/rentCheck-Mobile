import { apiRequest, setAuthToken } from '../../../services/apiClient';
import type { TenantProfileFormData } from '../../auth/types/inviteOnboarding.types';

export interface BackendUser {
  id: number;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: 'tenant' | 'caretaker' | 'landlord' | 'admin' | string;
  accountStatus: string;
  emailVerifiedAt: string | null;
}

export interface RoleRouting {
  dashboard: string;
  propertyId: number | null;
  unitId?: number | null;
}

export interface RegisterTenantResponse {
  user: BackendUser;
  token: string;
  routing: RoleRouting;
  otpRequired?: boolean;
  otpExpiresAt?: string;
  devOtp?: string;
}

export interface VerifyOtpResponse {
  user: BackendUser;
  token: string;
  routing: RoleRouting;
  verified: boolean;
}

export interface LoginResponse {
  user: BackendUser;
  token: string;
  routing: RoleRouting;
}

export async function registerTenantAccount(params: {
  inviteToken: string;
  profile: TenantProfileFormData;
}): Promise<RegisterTenantResponse> {
  const { inviteToken, profile } = params;

  const data = await apiRequest<RegisterTenantResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phoneNumber.replace(/\s+/g, ''),
      password: profile.password,
      role: 'tenant',
      inviteToken,
    }),
  });

  if (data.token) {
    await setAuthToken(data.token);
  }

  // Persist Next of Kin details into tenant_profiles immediately after signup
  await apiRequest('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify({
      nextOfKinName: profile.nextOfKinName,
      nextOfKinPhone: profile.nextOfKinPhone.replace(/\s+/g, ''),
      nextOfKinRelationship: profile.relationship,
    }),
  }).catch(() => null);

  return data;
}

export async function verifyTenantRegistrationOtp(params: {
  identifier: string;
  otp: string;
}): Promise<VerifyOtpResponse> {
  const data = await apiRequest<VerifyOtpResponse>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({
      identifier: params.identifier,
      otp: params.otp,
    }),
  });

  if (data.token) {
    await setAuthToken(data.token);
  }

  return data;
}

export async function resendTenantRegistrationOtp(
  identifier: string,
): Promise<{ otpExpiresAt: string; devOtp?: string }> {
  return apiRequest<{ otpExpiresAt: string; devOtp?: string }>(
    '/auth/resend-otp',
    {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    },
  );
}

export async function loginTenantUser(params: {
  identifier: string;
  password: string;
}): Promise<LoginResponse> {
  const data = await apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identifier: params.identifier,
      password: params.password,
    }),
  });

  if (data.user?.role && data.user.role !== 'tenant') {
    throw new Error(
      `This account is registered as a ${data.user.role}. Please use the ${data.user.role} portal.`,
    );
  }

  if (data.token) {
    await setAuthToken(data.token);
  }

  return data;
}