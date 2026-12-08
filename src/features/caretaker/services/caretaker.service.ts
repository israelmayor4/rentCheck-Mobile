import {
  apiRequest,
  clearAuthToken,
  setAuthToken,
} from '../../../services/apiClient';
import {
  AssignedProperty,
  CaretakerMaintenanceTicket,
  DirectoryTenant,
  MaintenanceActivityItem,
  MaintenanceTicketStatus,
  TicketPriority,
  TicketStatus,
} from '../types/caretaker.types';

const DEFAULT_PROPERTY_IMAGE =
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80';
const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

// ── Status & Priority Mappers ─────────────────────────────────────────

function mapActivityStatus(backendStatus: string): TicketStatus {
  switch (backendStatus) {
    case 'acknowledged':
      return 'Acknowledged';
    case 'in_progress':
      return 'In Progress';
    case 'resolved':
      return 'Completed';
    default:
      return 'Pending';
  }
}

function mapMaintenanceStatus(backendStatus: string): MaintenanceTicketStatus {
  switch (backendStatus) {
    case 'acknowledged':
      return 'Acknowledged';
    case 'in_progress':
      return 'In Progress';
    case 'resolved':
      return 'Resolved';
    default:
      return 'Pending';
  }
}

export function mapToBackendTicketStatus(
  uiStatus: MaintenanceTicketStatus,
): 'acknowledged' | 'in_progress' | 'resolved' {
  switch (uiStatus) {
    case 'Acknowledged':
      return 'acknowledged';
    case 'In Progress':
      return 'in_progress';
    case 'Resolved':
      return 'resolved';
    default:
      return 'acknowledged';
  }
}

function mapUrgencyToPriority(urgency: string): TicketPriority {
  switch (urgency) {
    case 'high':
      return 'Urgent';
    case 'medium':
      return 'High';
    default:
      return 'Normal';
  }
}

function formatDateLabel(rawDate?: string | null): string {
  if (!rawDate) return 'Recently';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return 'Recently';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Auth & Profile ────────────────────────────────────────────────────

export async function loginCaretaker(email: string, password: string) {
  const data = await apiRequest<{ token: string; user: Record<string, unknown> }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
  );
  if (data?.token) {
    await setAuthToken(data.token);
  }
  return data;
}

export async function getCaretakerProfile() {
  return apiRequest<{ user: Record<string, unknown> }>('/auth/me');
}

export async function logoutCaretaker() {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } finally {
    await clearAuthToken();
  }
}

// ── Properties ────────────────────────────────────────────────────────

export async function getAssignedProperties(): Promise<AssignedProperty[]> {
  const [propData, rawTickets] = await Promise.all([
    apiRequest<{ properties: any[] }>('/properties'),
    apiRequest<any[]>('/maintenance').catch(() => []),
  ]);

  const ticketsByProperty = new Map<string, any[]>();
  for (const t of rawTickets || []) {
    const key = String(t.propertyId);
    const list = ticketsByProperty.get(key) ?? [];
    list.push(t);
    ticketsByProperty.set(key, list);
  }

  return (propData.properties || []).map((p): AssignedProperty => {
    const propertyId = String(p.id);
    const totalUnits = Number(p.unit_count ?? p.total_units ?? 0);
    const occupiedUnits = Number(p.occupied_units ?? 0);
    const propTickets = ticketsByProperty.get(propertyId) ?? [];

    const openTicketsCount = propTickets.filter(
      (t) => t.status !== 'resolved',
    ).length;

    const mappedTickets: MaintenanceActivityItem[] = propTickets.map((t) => ({
      id: String(t.id),
      ticketCode: `#MT-${String(t.id).padStart(3, '0')}`,
      unitLabel: t.unitNumber ? `Unit ${t.unitNumber}` : 'General',
      title: t.title ?? 'Maintenance Request',
      propertyName: p.name ?? 'Assigned Property',
      timestampLabel: formatDateLabel(t.createdAt),
      status: mapActivityStatus(t.status),
    }));

    return {
      id: propertyId,
      name: p.name ?? 'Unnamed Property',
      address: [p.address, p.city, p.state].filter(Boolean).join(', '),
      unitSummary: `${totalUnits} ${totalUnits === 1 ? 'Unit' : 'Units'} • ${p.property_type || 'Residential'}`,
      occupancyLabel: `${occupiedUnits}/${totalUnits} Occupied`,
      openTicketsCount,
      lastInspectedLabel: formatDateLabel(p.updated_at ?? p.created_at),
      activeTenantsCount: occupiedUnits,
      imageUri: p.image_url || DEFAULT_PROPERTY_IMAGE,
      landlordName: p.landlord_name || `Landlord #${p.landlord_id ?? ''}`,
      landlordPhone: p.landlord_phone || '',
      infrastructure: [
        {
          id: `${propertyId}-power`,
          title: 'Power Supply',
          subtitle: 'Grid & Backup Monitored',
          icon: 'flash-outline',
          iconBg: '#FEF3C7',
          iconColor: '#D97706',
        },
        {
          id: `${propertyId}-water`,
          title: 'Water System',
          subtitle: 'Borehole & Overhead Tank',
          icon: 'water-outline',
          iconBg: '#DBEAFE',
          iconColor: '#2563EB',
        },
        {
          id: `${propertyId}-security`,
          title: 'Site Security',
          subtitle: 'Perimeter & Gate Access',
          icon: 'shield-checkmark-outline',
          iconBg: '#DCFCE7',
          iconColor: '#16A34A',
        },
      ],
      tickets: mappedTickets,
    };
  });
}

// ── Maintenance Tickets ───────────────────────────────────────────────

export async function getMaintenanceTickets(filters?: {
  propertyId?: string;
}): Promise<CaretakerMaintenanceTicket[]> {
  const query = filters?.propertyId
    ? `?propertyId=${encodeURIComponent(filters.propertyId)}`
    : '';
  const tickets = await apiRequest<any[]>(`/maintenance${query}`);

  return (tickets || []).map(
    (t): CaretakerMaintenanceTicket => ({
      id: String(t.id),
      priority: mapUrgencyToPriority(t.urgency),
      status: mapMaintenanceStatus(t.status),
      title: t.title ?? 'Maintenance Ticket',
      propertyAndLocation: [
        t.propertyName,
        t.unitNumber ? `Unit ${t.unitNumber}` : null,
      ]
        .filter(Boolean)
        .join(' • '),
      submittedBy: t.reporterName ?? 'Resident',
      dateLabel: formatDateLabel(t.createdAt),
    }),
  );
}

export async function updateMaintenanceTicketStatus(
  ticketId: string,
  nextStatus: MaintenanceTicketStatus,
  resolutionMessage?: string,
) {
  const backendStatus = mapToBackendTicketStatus(nextStatus);
  const body: Record<string, string> = { status: backendStatus };

  if (backendStatus === 'resolved') {
    body.message =
      resolutionMessage?.trim() || 'Issue resolved and verified on site.';
  } else if (resolutionMessage?.trim()) {
    body.message = resolutionMessage.trim();
  }

  return apiRequest(`/maintenance/${ticketId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

// ── Tenant Directory ──────────────────────────────────────────────────

export async function getCaretakerTenantDirectory(
  properties: AssignedProperty[],
): Promise<DirectoryTenant[]> {
  const results = await Promise.all(
    properties.map(async (prop) => {
      const data = await apiRequest<{ tenancies: any[] }>(
        `/properties/${prop.id}/tenancies`,
      ).catch(() => ({ tenancies: [] }));

      return (data.tenancies || []).map(
        (t): DirectoryTenant => ({
          id: String(t.id),
          fullName:
            `${t.first_name ?? ''} ${t.last_name ?? ''}`.trim() || 'Tenant',
          unitAndProperty: `${t.unit_number ? `Unit ${t.unit_number}` : 'Unit'} • ${prop.name}`,
          moveInLabel: t.start_date
            ? `Moved in ${formatDateLabel(t.start_date)}`
            : 'Active Lease',
          avatarUri: t.avatar_url || DEFAULT_AVATAR,
          phone: t.phone ?? '',
        }),
      );
    }),
  );

  return results.flat();
}

// ── Facility Issue & Inspection Reports -> Landlord Conversation ──────

export async function sendReportToLandlord(params: {
  landlordId: string;
  propertyId: string;
  subject: string;
  body: string;
}) {
  const convData = await apiRequest<{ conversation?: any; id?: number }>(
    '/conversations',
    {
      method: 'POST',
      body: JSON.stringify({
        participantId: Number(params.landlordId),
        recipientId: Number(params.landlordId),
        propertyId: Number(params.propertyId),
        subject: params.subject,
      }),
    },
  );

  const conversationId = convData?.conversation?.id ?? convData?.id;
  if (!conversationId) {
    throw new Error('Could not open landlord conversation thread');
  }

  return apiRequest(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      content: `${params.subject}\n\n${params.body}`,
      body: `${params.subject}\n\n${params.body}`,
    }),
  });
}