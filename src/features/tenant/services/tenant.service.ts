import { apiRequest } from '../../../services/apiClient';
import type {
  RentScheduleItem,
  TenantDashboardData,
  TenantMaintenanceTicket,
  TenantNoticeItem,
  TenantPaymentItem,
  TenantTenancyItem,
} from '../types/tenant.types';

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
        TenantMaintenanceTicket[] | { tickets?: TenantMaintenanceTicket[] }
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
    : ticketsRes?.tickets ?? [];
  const allNotices = Array.isArray(noticesRes)
    ? noticesRes
    : noticesRes?.notices ?? [];

  const activeTickets = allTickets.filter(
    (t) => t.status === 'open' || t.status === 'in_progress',
  );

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