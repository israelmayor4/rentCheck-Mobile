export type TenantTabParamList = {
  TenantHome: undefined;
  TenantPayments: undefined;
  TenantMaintenance: undefined;
  TenantProfile: undefined;
};

export type TenantMaintenanceStackParamList = {
  MaintenanceList: { openNewIssueModal?: boolean } | undefined;
  TicketDetail: { ticketId: number };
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

export type MaintenanceCategory =
  | 'plumbing'
  | 'electrical'
  | 'structural'
  | 'appliance'
  | 'other';

export type MaintenanceUrgency = 'low' | 'medium' | 'high';

export type MaintenanceStatus =
  | 'open'
  | 'acknowledged'
  | 'in_progress'
  | 'reopened'
  | 'resolved';

export interface MaintenanceTimelineEntry {
  id: number;
  authorId: number;
  authorName: string;
  authorRole: string;
  updateType: string;
  oldStatus: string | null;
  newStatus: string | null;
  message: string | null;
  createdAt: string;
}

export interface TenantMaintenanceTicket {
  id: number;
  propertyId: number;
  unitId: number;
  tenancyId: number;
  reportedBy: number;
  title: string;
  description: string;
  category: MaintenanceCategory | string;
  urgency: MaintenanceUrgency | string;
  photos: string[];
  status: MaintenanceStatus | string;
  quoteAmount: number | null;
  quotedAt: string | null;
  dispatchedAt: string | null;
  assignedTo: number | null;
  externalArtisanName: string | null;
  externalArtisanPhone: string | null;
  assignedBy: number | null;
  assignedAt: string | null;
  expectedResolutionDate: string | null;
  resolvedAt: string | null;
  resolvedBy: number | null;
  confirmedAt: string | null;
  confirmedBy: number | null;
  reopenedAt: string | null;
  reopenReason: string | null;
  createdAt: string;
  updatedAt: string;
  propertyName?: string;
  unitNumber?: string;
  reporterName?: string;
  assigneeName?: string | null;
  timeline?: MaintenanceTimelineEntry[];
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

export type TenantPaymentsStackParamList = {
  PaymentsHome: undefined;
  PaymentObligationDetail: {
    obligation: PaymentObligationItem;
    settlementAccount: SettlementAccountItem | null;
  };
  UploadPaymentReceipt: {
    obligation: PaymentObligationItem;
    settlementAccount: SettlementAccountItem | null;
  };
  ReviewPaymentEvidence: {
    obligation: PaymentObligationItem;
    settlementAccount: SettlementAccountItem | null;
    draft: PaymentProofDraft;
  };
  ReceiptSubmitted: {
    payment: TenantPaymentItem;
    obligation: PaymentObligationItem;
    settlementAccount: SettlementAccountItem | null;
    draft: PaymentProofDraft;
  };
  PaymentReceiptDetail: {
    payment: TenantPaymentItem;
    settlementAccount: SettlementAccountItem | null;
    obligationTitle?: string;
    periodLabel?: string;
    dueDate?: string | null;
    draft?: PaymentProofDraft;
  };
};

export interface SettlementAccountItem {
  id: number;
  landlord_id: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  is_primary: number | boolean;
  status: string;
}

export interface PaymentObligationItem {
  id: string;
  refCode: string;
  periodLabel: string;
  title: string;
  category: 'rent' | 'service_charge' | 'q4_levy' | 'caution_deposit' | string;
  amountDue: number;
  dueDate: string | null;
  status: 'not_submitted' | 'pending' | 'paid';
}

export interface PaymentProofDraft {
  amountPaid: string;
  paymentDate: string;
  transactionRef: string;
  notes: string;
  receiptFileName: string;
  receiptUri: string | null;
}

export type TenantProfileStackParamList = {
  ProfileHome: undefined;
  AccountSettings: undefined;
};

export interface TenantProfileData {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  tenantCode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  kycVerified: boolean;
  unitSummary: string;
  managedBy: string;
  tenancy: TenantTenancyItem | null;
}