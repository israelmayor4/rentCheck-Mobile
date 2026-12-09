export type TenantTabParamList = {
  TenantHome: undefined;
  TenantPayments: undefined;
  TenantMaintenance: undefined;
  TenantProfile: undefined;
};

export interface TenantTenancyItem {
  id: number;
  agreement_ref: string;
  tenant_id: number;
  property_id: number;
  unit_id: number;
  rent_amount: string | number;
  service_charge: string | number;
  caution_deposit: string | number;
  payment_frequency: string;
  start_date: string;
  end_date: string | null;
  status: string;
  property_name: string;
  property_address: string;
  property_city?: string;
  property_state?: string;
  unit_number: string;
  unit_type?: string;
}

export interface RentScheduleItem {
  id: number;
  tenancy_id: number;
  item_type: 'rent' | 'service_charge' | 'caution_deposit' | string;
  billing_cycle: string;
  due_date: string;
  total_due: string | number;
  amount_paid: string | number;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | string;
}

export interface TenantPaymentItem {
  id: number;
  tenancy_id: number;
  property_id: number;
  unit_id: number;
  receipt_ref: string | null;
  transaction_ref: string;
  channel: string;
  category: 'rent' | 'service_charge' | 'q4_levy' | 'caution_deposit' | string;
  amount: string | number;
  payment_date: string;
  created_at?: string;
  status: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | string;
  receipt_id?: number | null;
  receipt_number?: string | null;
}

export interface TenantMaintenanceTicket {
  id: number;
  property_id: number;
  unit_id: number | null;
  title: string;
  description: string;
  category: string;
  urgency: 'low' | 'medium' | 'high' | 'urgent' | string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | string;
  created_at: string;
  updated_at: string;
}

export interface TenantNoticeItem {
  id: number;
  property_id: number;
  title: string;
  body: string;
  category?: string;
  created_at: string;
  scheduled_at?: string | null;
  is_acknowledged?: boolean | number;
}

export interface TenantDashboardData {
  firstName: string;
  fullName: string;
  estateName: string;
  tenancy: TenantTenancyItem | null;
  schedules: RentScheduleItem[];
  annualRent: number;
  outstandingBalance: number;
  nextDueDate: string | null;
  isFullyPaid: boolean;
  daysLeft: number;
  leaseProgressPercent: number;
  activeTickets: TenantMaintenanceTicket[];
  recentPayments: TenantPaymentItem[];
  notices: TenantNoticeItem[];
  unreadNotificationsCount: number;
}