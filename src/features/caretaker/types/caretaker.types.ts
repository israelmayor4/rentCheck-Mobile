import { NavigatorScreenParams } from '@react-navigation/native';

export type TicketStatus = 'Pending' | 'Acknowledged' | 'In Progress' | 'Completed';

export type TicketPriority = 'Urgent' | 'High' | 'Normal';

export type InspectionRating = 'Pass' | 'Needs Attention' | 'Critical';

export interface MaintenanceActivityItem {
  id: string;
  ticketCode: string;
  unitLabel: string;
  title: string;
  propertyName: string;
  timestampLabel: string;
  status: TicketStatus;
}

export type MaintenanceTicketStatus =
  | 'Pending'
  | 'In Progress'
  | 'Acknowledged'
  | 'Resolved';

export interface CaretakerMaintenanceTicket {
  id: string;
  priority: TicketPriority;
  status: MaintenanceTicketStatus;
  title: string;
  propertyAndLocation: string;
  submittedBy: string;
  dateLabel: string;
}

export interface LandlordAnnouncement {
  id: string;
  title: string;
  description: string;
  timestampLabel: string;
}

export interface FacilitySystemItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'flash-outline' | 'water-outline' | 'shield-checkmark-outline';
  iconBg: string;
  iconColor: string;
}

export interface AssignedProperty {
  id: string;
  name: string;
  address: string;
  unitSummary: string;
  occupancyLabel: string;
  openTicketsCount: number;
  lastInspectedLabel: string;
  activeTenantsCount: number;
  imageUri: string;
  landlordName: string;
  landlordPhone: string;
  infrastructure: FacilitySystemItem[];
  tickets: MaintenanceActivityItem[];
}

export interface DirectoryTenant {
  id: string;
  fullName: string;
  unitAndProperty: string;
  moveInLabel: string;
  avatarUri: string;
  phone: string;
}

export type CaretakerTabParamList = {
  CaretakerHome: undefined;
  CaretakerProperties:
    | NavigatorScreenParams<CaretakerPropertiesStackParamList>
    | undefined;
  CaretakerMaintenance: undefined;
  CaretakerRequests: undefined;
  CaretakerMessages: undefined;
  CaretakerProfile: undefined;
};

export type CaretakerPropertiesStackParamList = {
  AssignedPropertiesList: undefined;
  PropertyDetails: { property: AssignedProperty };
  NewInspectionReport: { propertyId?: string } | undefined;
  TenantDirectory: { propertyName?: string } | undefined;
  RequestSubmitted: { subtitle?: string } | undefined;
};