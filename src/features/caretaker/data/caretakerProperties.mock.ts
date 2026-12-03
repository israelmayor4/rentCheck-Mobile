import { AssignedProperty, DirectoryTenant } from '../types/caretaker.types';

export const MOCK_ASSIGNED_PROPERTIES: AssignedProperty[] = [
  {
    id: 'prop-1',
    name: 'Lekki Gardens Phase 4, Block B',
    address: 'Ajah, Lekki-Epe Expressway, Lagos',
    unitSummary: '6 Units Luxury Terrace Duplexes',
    occupancyLabel: '6 Units All Occupied',
    openTicketsCount: 2,
    lastInspectedLabel: 'Inspected 12 Nov 2026',
    activeTenantsCount: 6,
    imageUri:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop',
    landlordName: 'Chief Babatunde Adeyemi',
    landlordPhone: '+234 803 412 8890',
    infrastructure: [
      {
        id: 'inf-1',
        title: 'Power & Generator',
        subtitle: '100kVA Perkins Soundproof + 24/7 EKEDC',
        icon: 'flash-outline',
        iconBg: '#FEF3C7',
        iconColor: '#D97706',
      },
      {
        id: 'inf-2',
        title: 'Water Supply',
        subtitle: 'Industrial Borehole + Reverse Osmosis Plant',
        icon: 'water-outline',
        iconBg: '#DBEAFE',
        iconColor: '#2563EB',
      },
      {
        id: 'inf-3',
        title: 'Security & Access',
        subtitle: '24/7 Manned Gatehouse & CCTV Perimeter',
        icon: 'shield-checkmark-outline',
        iconBg: '#DCFCE7',
        iconColor: '#16A34A',
      },
    ],
    tickets: [
      {
        id: 't-2048',
        ticketCode: 'REQ-2048',
        unitLabel: 'Unit 4B',
        title: 'Master bedroom split AC leaking water & tripping DB...',
        propertyName: 'Lekki Gardens Phase 4, Block B',
        timestampLabel: 'Today, 08:15 AM',
        status: 'Pending',
      },
      {
        id: 't-2045',
        ticketCode: 'REQ-2045',
        unitLabel: 'Common Area / Gate',
        title: 'Automated main gate motor sluggish & sensor mis...',
        propertyName: 'Lekki Gardens Phase 4, Block B',
        timestampLabel: 'Today, 08:15 AM',
        status: 'In Progress',
      },
    ],
  },
  {
    id: 'prop-2',
    name: 'Victoria Island Court, Plot 14',
    address: 'Adeola Odeku Street, Victoria Island, Lagos',
    unitSummary: '4 Units Executive Serviced Flats',
    occupancyLabel: '4 Units All Occupied',
    openTicketsCount: 1,
    lastInspectedLabel: 'Inspected 08 Nov 2026',
    activeTenantsCount: 4,
    imageUri:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop',
    landlordName: 'Chief Babatunde Adeyemi',
    landlordPhone: '+234 803 412 8890',
    infrastructure: [
      {
        id: 'inf-21',
        title: 'Power & Generator',
        subtitle: '150kVA Caterpillar + Solar Inverter Backup',
        icon: 'flash-outline',
        iconBg: '#FEF3C7',
        iconColor: '#D97706',
      },
      {
        id: 'inf-22',
        title: 'Water Supply',
        subtitle: 'Automated Overhead Tanks + Treatment Plant',
        icon: 'water-outline',
        iconBg: '#DBEAFE',
        iconColor: '#2563EB',
      },
      {
        id: 'inf-23',
        title: 'Security & Access',
        subtitle: 'Smart Keycard Access + 24/7 Guards',
        icon: 'shield-checkmark-outline',
        iconBg: '#DCFCE7',
        iconColor: '#16A34A',
      },
    ],
    tickets: [],
  },
  {
    id: 'prop-3',
    name: 'Ikeja GRA Pearl Apartments',
    address: 'Isaac John Street, Ikeja GRA, Lagos',
    unitSummary: '8 Units Luxury Apartments',
    occupancyLabel: '8 Units All Occupied',
    openTicketsCount: 2,
    lastInspectedLabel: 'Inspected 03 Nov 2026',
    activeTenantsCount: 8,
    imageUri:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop',
    landlordName: 'Chief Babatunde Adeyemi',
    landlordPhone: '+234 803 412 8890',
    infrastructure: [
      {
        id: 'inf-31',
        title: 'Power & Generator',
        subtitle: '200kVA Soundproof Generator + Band A Grid',
        icon: 'flash-outline',
        iconBg: '#FEF3C7',
        iconColor: '#D97706',
      },
      {
        id: 'inf-32',
        title: 'Water Supply',
        subtitle: 'Deep Borehole + Pressurized Booster Pumps',
        icon: 'water-outline',
        iconBg: '#DBEAFE',
        iconColor: '#2563EB',
      },
      {
        id: 'inf-33',
        title: 'Security & Access',
        subtitle: 'Electric Perimeter Fence + CCTV Control',
        icon: 'shield-checkmark-outline',
        iconBg: '#DCFCE7',
        iconColor: '#16A34A',
      },
    ],
    tickets: [],
  },
];

export const MOCK_TENANT_DIRECTORY: DirectoryTenant[] = [
  {
    id: 'ten-1',
    fullName: 'Chinedu Okafor',
    unitAndProperty: 'Unit 4B . Lekki Gardens Phase 4, Block B',
    moveInLabel: 'Move in: 15 Mar 2025',
    avatarUri:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop',
    phone: '+234 802 111 2233',
  },
  {
    id: 'ten-2',
    fullName: 'Ibrahim Musa',
    unitAndProperty: 'Unit 2A . Lekki Gardens Phase 4, Block B',
    moveInLabel: 'Move in: 01 Aug 2024',
    avatarUri:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop',
    phone: '+234 805 222 3344',
  },
  {
    id: 'ten-3',
    fullName: 'Funke Akindele Bello',
    unitAndProperty: 'Flat 301 . Victoria Island Court, Plot 14',
    moveInLabel: 'Move in: 10 Jan 2025',
    avatarUri:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&auto=format&fit=crop',
    phone: '+234 809 333 4455',
  },
  {
    id: 'ten-4',
    fullName: 'Emeka Nwosu',
    unitAndProperty: 'Flat 102 . Victoria Island Court, Plot 14',
    moveInLabel: 'Move in: 20 Jun 2023',
    avatarUri:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop',
    phone: '+234 803 444 5566',
  },
  {
    id: 'ten-5',
    fullName: 'Zainab Abdullahi',
    unitAndProperty: 'Wing A . Ikeja GRA Pearl Apartments',
    moveInLabel: 'Move in: 05 Feb 2025',
    avatarUri:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop',
    phone: '+234 812 555 6677',
  },
  {
    id: 'ten-6',
    fullName: 'Oluwaseun Adeyemi',
    unitAndProperty: 'Wing B . Ikeja GRA Pearl Apartments',
    moveInLabel: 'Move in: 12 Sep 2023',
    avatarUri:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop',
    phone: '+234 818 666 7788',
  },
];