export type TicketStatus = 'Pending' | 'Acknowledged' | 'In Progress' | 'Completed';

export interface MaintenanceActivityItem {
  id: string;
  ticketCode: string;
  unitLabel: string;
  title: string;
  propertyName: string;
  timestampLabel: string;
  status: TicketStatus;
}

export interface LandlordAnnouncement {
  id: string;
  title: string;
  description: string;
  timestampLabel: string;
}

export type CaretakerTabParamList = {
  CaretakerHome: undefined;
  CaretakerProperties: undefined;
  CaretakerRequests: undefined;
  CaretakerMessages: undefined;
  CaretakerProfile: undefined;
};