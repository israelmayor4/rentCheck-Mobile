import { apiRequest } from '../../../services/apiClient';
import type {
  MaintenanceCategory,
  MaintenanceUrgency,
  RentScheduleItem,
  TenantDashboardData,
  TenantMaintenanceTicket,
  TenantNoticeItem,
  TenantPaymentItem,
  TenantTenancyItem,
} from '../types/tenant.types';
import { SettlementAccountItem, PaymentObligationItem, PaymentProofDraft } from '../types/tenant.types';
import { TenantProfileData } from '../types/tenant.types';

function computeLeaseMetrics(startDate?: string | null, endDate?: string | null) {
  if (!startDate || !endDate) {
    return { daysLeft: 0, progressPercent: 0 };
  }
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();

  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return { daysLeft: 0, progressPercent: 0 };
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysLeft = Math.max(0, Math.ceil((end - now) / msPerDay));
  const elapsed = Math.min(Math.max(0, now - start), end - start);
  const progressPercent = Math.min(
    100,
    Math.max(5, Math.round((elapsed / (end - start)) * 100)),
  );

  return { daysLeft, progressPercent };
}

export async function fetchTenantDashboardData(): Promise<TenantDashboardData> {
  const [meRes, tenanciesRes, paymentsRes, ticketsRes, noticesRes, notifRes] =
    await Promise.all([
      apiRequest<{
        user?: {
          firstName?: string;
          fullName?: string;
          estateTitle?: string | null;
        };
      }>('/auth/me').catch(() => null),
      apiRequest<{ tenancies?: TenantTenancyItem[] }>(
        '/tenancies?status=active',
      ).catch(() => ({ tenancies: [] })),
      apiRequest<{ payments?: TenantPaymentItem[] }>('/payments').catch(
        () => ({ payments: [] }),
      ),
      apiRequest<
        TenantMaintenanceTicket[] | { data?: TenantMaintenanceTicket[] }
      >('/maintenance').catch(() => []),
      apiRequest<TenantNoticeItem[] | { notices?: TenantNoticeItem[] }>(
        '/notices',
      ).catch(() => []),
      apiRequest<{ unreadCount?: number; notifications?: unknown[] }>(
        '/notifications',
      ).catch(() => null),
    ]);

  const activeTenancy = tenanciesRes?.tenancies?.[0] ?? null;

  let schedules: RentScheduleItem[] = [];
  if (activeTenancy?.id) {
    const detailRes = await apiRequest<{
      tenancy?: TenantTenancyItem;
      schedules?: RentScheduleItem[];
    }>(`/tenancies/${activeTenancy.id}`).catch(() => null);
    schedules = detailRes?.schedules ?? [];
  }

  const annualRent = Number(activeTenancy?.rent_amount ?? 0);

  let outstandingBalance = 0;
  let nextDueDate: string | null = activeTenancy?.end_date ?? null;

  if (schedules.length > 0) {
    for (const s of schedules) {
      const due = Number(s.total_due ?? 0);
      const paid = Number(s.amount_paid ?? 0);
      const rem = Math.max(0, due - paid);
      outstandingBalance += rem;
    }

    const unpaidSchedules = schedules
      .filter((s) => Number(s.total_due ?? 0) > Number(s.amount_paid ?? 0))
      .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)));

    if (unpaidSchedules.length > 0) {
      nextDueDate = unpaidSchedules[0].due_date;
    }
  }

  const allPayments = paymentsRes?.payments ?? [];
  const allTickets = Array.isArray(ticketsRes)
    ? ticketsRes
    : ticketsRes?.data ?? [];
  const allNotices = Array.isArray(noticesRes)
    ? noticesRes
    : noticesRes?.notices ?? [];

  const activeTickets = allTickets.filter((t) => t.status !== 'resolved');

  const { daysLeft, progressPercent } = computeLeaseMetrics(
    activeTenancy?.start_date,
    activeTenancy?.end_date,
  );

  const fullName = meRes?.user?.fullName || 'Tenant';
  const firstName =
    meRes?.user?.firstName || fullName.split(' ')[0] || 'Tenant';

  return {
    firstName,
    fullName,
    estateName:
      meRes?.user?.estateTitle ||
      activeTenancy?.property_name ||
      'RentCheck Estate',
    tenancy: activeTenancy,
    schedules,
    annualRent,
    outstandingBalance,
    nextDueDate,
    isFullyPaid: outstandingBalance <= 0 && activeTenancy !== null,
    daysLeft,
    leaseProgressPercent: progressPercent,
    activeTickets,
    recentPayments: allPayments.slice(0, 3),
    notices: allNotices.slice(0, 3),
    unreadNotificationsCount:
      typeof notifRes?.unreadCount === 'number'
        ? notifRes.unreadCount
        : Array.isArray(notifRes?.notifications)
          ? notifRes.notifications.length
          : 0,
  };
}

export async function fetchTenantTickets(): Promise<TenantMaintenanceTicket[]> {
  const res = await apiRequest<
    TenantMaintenanceTicket[] | { data?: TenantMaintenanceTicket[] }
  >('/maintenance');
  return Array.isArray(res) ? res : res?.data ?? [];
}

export async function fetchTenantTicketDetail(
  ticketId: number,
): Promise<TenantMaintenanceTicket> {
  const res = await apiRequest<
    TenantMaintenanceTicket | { data?: TenantMaintenanceTicket }
  >(`/maintenance/${ticketId}`);
  return 'data' in res && res.data ? res.data : (res as TenantMaintenanceTicket);
}

export async function createTenantTicket(payload: {
  propertyId: number;
  unitId?: number;
  title: string;
  description: string;
  category: MaintenanceCategory;
  urgency: MaintenanceUrgency;
}): Promise<TenantMaintenanceTicket> {
  const res = await apiRequest<
    TenantMaintenanceTicket | { data?: TenantMaintenanceTicket }
  >('/maintenance', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return 'data' in res && res.data ? res.data : (res as TenantMaintenanceTicket);
}

export async function confirmTicketResolution(
  ticketId: number,
): Promise<TenantMaintenanceTicket> {
  const res = await apiRequest<
    TenantMaintenanceTicket | { data?: TenantMaintenanceTicket }
  >(`/maintenance/${ticketId}/confirm`, {
    method: 'POST',
  });
  return 'data' in res && res.data ? res.data : (res as TenantMaintenanceTicket);
}

export async function reopenTenantTicket(
  ticketId: number,
  reason: string,
): Promise<TenantMaintenanceTicket> {
  const res = await apiRequest<
    TenantMaintenanceTicket | { data?: TenantMaintenanceTicket }
  >(`/maintenance/${ticketId}/reopen`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return 'data' in res && res.data ? res.data : (res as TenantMaintenanceTicket);
}

export async function fetchTenantPaymentsLedger(): Promise<{
  payments: TenantPaymentItem[];
  settlementAccounts: SettlementAccountItem[];
}> {
  const [payRes, acctRes] = await Promise.all([
    apiRequest<{ payments?: TenantPaymentItem[] }>('/payments').catch(() => ({
      payments: [],
    })),
    apiRequest<{ settlementAccounts?: SettlementAccountItem[] }>(
      '/settlement-accounts',
    ).catch(() => ({ settlementAccounts: [] })),
  ]);

  return {
    payments: payRes?.payments ?? [],
    settlementAccounts: acctRes?.settlementAccounts ?? [],
  };
}

export async function initiateTenantPaymentProof(payload: {
  tenancyId?: number;
  amount: number;
  category: string;
  channel?: string;
}): Promise<{
  payment: TenantPaymentItem;
  settlementAccount: SettlementAccountItem | null;
}> {
  const res = await apiRequest<{
    payment: TenantPaymentItem;
    checkout?: { settlementAccount?: SettlementAccountItem | null };
  }>('/payments/checkout/initiate', {
    method: 'POST',
    body: JSON.stringify({
      tenancy_id: payload.tenancyId,
      amount: payload.amount,
      category: payload.category,
      channel: payload.channel || 'paystack_transfer',
    }),
  });

  return {
    payment: res.payment,
    settlementAccount: res.checkout?.settlementAccount ?? null,
  };
}export async function fetchTenantProfile(): Promise<TenantProfileData> {
  const [meRes, tenanciesRes] = await Promise.all([
    apiRequest<{
      user?: {
        id?: number;
        firstName?: string;
        lastName?: string;
        fullName?: string;
        email?: string;
        phone?: string;
        nextOfKinName?: string;
        nextOfKinPhone?: string;
        emergencyContactName?: string;
        emergencyContactPhone?: string;
        kycStatus?: string;
        estateTitle?: string | null;
      };
    }>('/auth/me').catch(() => null),
    apiRequest<{ tenancies?: TenantTenancyItem[] }>(
      '/tenancies?status=active',
    ).catch(() => ({ tenancies: [] })),
  ]);

  const u = meRes?.user;
  const activeTenancy = tenanciesRes?.tenancies?.[0] ?? null;

  const fullName =
    u?.fullName ||
    [u?.firstName, u?.lastName].filter(Boolean).join(' ') ||
    'Tenant';

  const unitSummary = activeTenancy
    ? `${activeTenancy.unit_number}, ${activeTenancy.property_name}`
    : 'No active unit assigned';

  const managedBy = u?.estateTitle
    ? `Managed by ${u.estateTitle}.`
    : activeTenancy?.property_name
      ? `Managed by ${activeTenancy.property_name} Management.`
      : 'Managed via RentCheck.';

  return {
    id: Number(u?.id ?? 0),
    fullName,
    email: u?.email || '—',
    phone: u?.phone || 'Not provided',
    tenantCode: activeTenancy?.agreement_ref || 'Pending Assignment',
    emergencyContactName:
      u?.emergencyContactName || u?.nextOfKinName || 'Not provided',
    emergencyContactPhone:
      u?.emergencyContactPhone || u?.nextOfKinPhone || 'Not provided',
    kycVerified: true,
    unitSummary,
    managedBy,
    tenancy: activeTenancy,
  };
}

