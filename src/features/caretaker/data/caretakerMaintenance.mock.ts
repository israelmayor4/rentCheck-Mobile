import { CaretakerMaintenanceTicket } from '../types/caretaker.types';

export const MOCK_CARETAKER_MAINTENANCE_TICKETS: CaretakerMaintenanceTicket[] = [
  {
    id: 'mnt-1',
    priority: 'Urgent',
    status: 'Pending',
    title: 'Diesel Generator Automatic Transfer Switch (ATS) Fault',
    propertyAndLocation: 'Lekki Palm Residences. Common Power House',
    submittedBy: 'By Chinedu Okafor',
    dateLabel: 'Today, 7:45 AM',
  },
  {
    id: 'mnt-2',
    priority: 'High',
    status: 'In Progress',
    title: 'Borehole Submersible Pump Pressure Drop & Control Box',
    propertyAndLocation: 'Yaba Tech Courts. Water Treatment Plant',
    submittedBy: 'By Amina Yusuf',
    dateLabel: '29 Nov, 2026',
  },
  {
    id: 'mnt-3',
    priority: 'Normal',
    status: 'Acknowledged',
    title: 'Prepaid Meter CIU Keypad Unresponsive',
    propertyAndLocation: 'Ikeja GRA Duplex. Duplex B',
    submittedBy: 'By Ibrahim Danjuma',
    dateLabel: '28 Nov, 2026',
  },
  {
    id: 'mnt-4',
    priority: 'Normal',
    status: 'Resolved',
    title: 'Main Gate Intercom & Electric Fence Energizer Reset',
    propertyAndLocation: 'Yaba Tech Courts. Security Gate House',
    submittedBy: 'By Ngozi Eze',
    dateLabel: '24 Nov, 2026',
  },
  {
    id: 'mnt-5',
    priority: 'High',
    status: 'Pending',
    title: 'Rooftop Pressure Tank Float Valve Replacement',
    propertyAndLocation: 'Lekki Palm Residences. Block A',
    submittedBy: 'By Tunde Balogun',
    dateLabel: '22 Nov, 2026',
  },
];