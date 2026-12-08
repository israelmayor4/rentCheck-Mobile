import React from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  LandlordAnnouncement,
  MaintenanceActivityItem,
  TicketStatus,
} from '../types/caretaker.types';
import { MOCK_ASSIGNED_PROPERTIES } from '../data/caretakerProperties.mock';

import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CaretakerTabParamList } from '../types/caretaker.types';



const MOCK_ANNOUNCEMENT: LandlordAnnouncement = {
  id: 'ann-1',
  title: 'Diesel delivery scheduled for Lekki Gardens generator',
  description:
    'Chief Babatunde Adeyemi approved 2,000L AGO delivery. Please verify tank dipstick level before and after discharge',
  timestampLabel: 'Friday . 08:00 AM',
};

const MOCK_ACTIVITIES: MaintenanceActivityItem[] = [
  {
    id: 'act-1',
    ticketCode: 'REQ-2048',
    unitLabel: 'Unit 4B',
    title: 'Master bedroom split AC leaking water & tripping DB breaker',
    propertyName: 'Lekki Gardens Phase 4, Block B',
    timestampLabel: 'Today, 08:15 AM',
    status: 'Pending',
  },
  {
    id: 'act-2',
    ticketCode: 'REQ-2047',
    unitLabel: 'Flat 301',
    title: 'Master bedroom split AC leaking water & tripping DB breaker',
    propertyName: 'Lekki Gardens Phase 4, Block B',
    timestampLabel: 'Yesterday, 04:40 PM',
    status: 'Acknowledged',
  },
  {
    id: 'act-3',
    ticketCode: 'REQ-2045',
    unitLabel: 'Common Area / Gate',
    title: 'Master bedroom split AC leaking water & tripping DB breaker',
    propertyName: 'Lekki Gardens Phase 4, Block B',
    timestampLabel: '20 Nov 2026',
    status: 'In Progress',
  },
];

const getStatusBadgeStyle = (status: TicketStatus) => {
  switch (status) {
    case 'Pending':
      return { bg: '#FEF3C7', dot: '#D97706', text: '#B45309' };
    case 'Acknowledged':
      return { bg: '#DBEAFE', dot: '#2563EB', text: '#1D4ED8' };
    case 'In Progress':
      return { bg: '#F3E8FF', dot: '#A855F7', text: '#7E22CE' };
    default:
      return { bg: '#DCFCE7', dot: '#16A34A', text: '#15803D' };
  }
};

export const CaretakerDashboardScreen: React.FC = () => {

  const tabNavigation =
  useNavigation<BottomTabNavigationProp<CaretakerTabParamList>>();
  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Green Hero Header */}
        <View style={styles.heroContainer}>
          <SafeAreaView edges={['top']}>
            {/* Profile Row */}
            <View style={styles.topBar}>
              <View style={styles.profileLeft}>
                <View style={styles.avatarRing}>
                  <Image
                    source={{
                      uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop',
                    }}
                    style={styles.avatar}
                  />
                </View>

                <View style={styles.greetingBox}>
                  <Text style={styles.greetingText}>
                    Good evening,{'\n'}Tunde Bakare
                  </Text>
                  <View style={styles.rolePill}>
                    <Text style={styles.rolePillText}>Caretaker</Text>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={() =>
                  Alert.alert('Notifications', 'No unread alerts right now.')
                }
                style={styles.bellButton}
                hitSlop={10}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color="#FFFFFF"
                />
                <View style={styles.bellDot} />
              </Pressable>
            </View>

            {/* Landlord & Duty Strip */}
            <View style={styles.landlordStrip}>
              <View style={styles.landlordLeft}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color="#22C55E"
                />
                <Text style={styles.landlordLabel}>
                  Landlord:{' '}
                  <Text style={styles.landlordName}>
                    Chief Babatunde Adeyemi
                  </Text>
                </Text>
              </View>

              <View style={styles.dutyPill}>
                <Text style={styles.dutyPillText}>On Duty</Text>
              </View>
            </View>

            {/* KPI Cards Wrapper */}
            <View style={styles.kpiOuterBox}>
              <View style={styles.kpiCard}>
                <View style={[styles.kpiIconBox, styles.kpiIconGreen]}>
                  <Ionicons
                    name="stats-chart"
                    size={16}
                    color="#16A34A"
                  />
                </View>
                <Text style={styles.kpiNumber}>3</Text>
                <Text style={styles.kpiLabel}>Assigned Properties</Text>
              </View>

              <View style={styles.kpiCard}>
                <View style={[styles.kpiIconBox, styles.kpiIconSlate]}>
                  <Ionicons
                    name="person-circle-outline"
                    size={18}
                    color="#93C5FD"
                  />
                </View>
                <Text style={styles.kpiNumber}>6</Text>
                <Text style={styles.kpiLabel}>Active Tenants</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        {/* Body Content */}
        <View style={styles.bodyContainer}>
          {/* Maintenance Overview Card */}
          <View style={styles.overviewCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitleSmall}>Maintenance Overview</Text>
              <Pressable onPress={() => Alert.alert('Maintenance', 'Opening all requests...')}>
                <Text style={styles.viewAllLink}>View All</Text>
              </Pressable>
            </View>

            <View style={styles.overviewGrid}>
              <View style={[styles.statBox, styles.statPending]}>
                <Text style={[styles.statCount, { color: '#D97706' }]}>1</Text>
                <Text style={[styles.statSub, { color: '#B45309' }]}>
                  Pending
                </Text>
              </View>

              <View style={[styles.statBox, styles.statActive]}>
                <Text style={[styles.statCount, { color: '#9333EA' }]}>3</Text>
                <Text style={[styles.statSub, { color: '#7E22CE' }]}>
                  Active Task
                </Text>
              </View>

              <View style={[styles.statBox, styles.statCompleted]}>
                <Text style={[styles.statCount, { color: '#16A34A' }]}>27</Text>
                <Text style={[styles.statSub, { color: '#15803D' }]}>
                  Completed
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Field Actions */}
          <Text style={styles.sectionHeading}>Quick Field Actions</Text>
          <View style={styles.quickActionsRow}>
            <Pressable
              onPress={() =>
                tabNavigation.navigate('CaretakerProperties', {
                  screen: 'NewInspectionReport',
                  initial: false,
                  params: undefined,
                })
              }
              style={styles.quickActionCard}
            >
              <View style={[styles.quickIconBox, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="document-text-outline" size={20} color="#16A34A" />
              </View>
              <Text style={styles.quickActionLabel}>New Inspections</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                tabNavigation.navigate('CaretakerProperties', {
                  screen: 'PropertyDetails',
                  initial: false,
                  params: { property: MOCK_ASSIGNED_PROPERTIES[0] },
                })
              }
              style={styles.quickActionCard}
            >
              <View style={[styles.quickIconBox, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="warning-outline" size={20} color="#D97706" />
              </View>
              <Text style={styles.quickActionLabel}>Report Issue</Text>
            </Pressable>

            <Pressable
              onPress={() => tabNavigation.navigate('CaretakerMaintenance')}
              style={styles.quickActionCard}
            >
              <View style={[styles.quickIconBox, { backgroundColor: '#F3E8FF' }]}>
                <Ionicons name="build-outline" size={20} color="#9333EA" />
              </View>
              <Text style={styles.quickActionLabel}>Log Update</Text>
            </Pressable>
          </View>

          {/* Landlord Announcement */}
          <View style={styles.announcementCard}>
            <Ionicons
              name="megaphone-outline"
              size={24}
              color="#EA580C"
              style={styles.announcementIcon}
            />
            <View style={styles.announcementContent}>
              <View style={styles.announcementTopRow}>
                <Text style={styles.announcementBadge}>
                  Landlord Announcement
                </Text>
                <Text style={styles.announcementTime}>
                  {MOCK_ANNOUNCEMENT.timestampLabel}
                </Text>
              </View>
              <Text style={styles.announcementTitle}>
                {MOCK_ANNOUNCEMENT.title}
              </Text>
              <Text style={styles.announcementDesc}>
                {MOCK_ANNOUNCEMENT.description}
              </Text>
            </View>
          </View>

          {/* Recent Property Activities */}
          <View style={styles.activitiesHeaderRow}>
            <Text style={styles.sectionHeading}>
              Recent Property Activities
            </Text>
            <Pressable onPress={() => Alert.alert('All Tickets', 'Viewing all maintenance tickets...')}>
              <Text style={styles.viewAllLink}>All Tickets</Text>
            </Pressable>
          </View>

          {MOCK_ACTIVITIES.map((item) => {
            const badge = getStatusBadgeStyle(item.status);
            return (
              <Pressable
                key={item.id}
                onPress={() =>
                  Alert.alert(item.ticketCode, `${item.unitLabel} — ${item.title}`)
                }
                style={styles.activityCard}
              >
                <View style={styles.activityTopRow}>
                  <Text style={styles.ticketMeta}>
                    {item.ticketCode} . {item.unitLabel}
                  </Text>

                  <View
                    style={[styles.statusChip, { backgroundColor: badge.bg }]}
                  >
                    <View
                      style={[styles.statusDot, { backgroundColor: badge.dot }]}
                    />
                    <Text
                      style={[styles.statusChipText, { color: badge.text }]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.activityTitle}>{item.title}</Text>

                <View style={styles.activityBottomRow}>
                  <Text style={styles.activityProperty}>
                    {item.propertyName}
                  </Text>
                  <Text style={styles.activityTime}>
                    {item.timestampLabel}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3FAF4',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  heroContainer: {
    backgroundColor: '#14532D',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#4ADE80',
    padding: 2,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
  },
  greetingBox: {
    gap: 6,
  },
  greetingText: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 23,
  },
  rolePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(34, 197, 94, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.4)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#86EFAC',
  },
  bellButton: {
    position: 'relative',
    padding: 6,
  },
  bellDot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#22C55E',
  },
  landlordStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 14,
  },
  landlordLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  landlordLabel: {
    fontSize: 11,
    color: '#D1FAE5',
  },
  landlordName: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dutyPill: {
    backgroundColor: 'rgba(34, 197, 94, 0.22)',
    borderWidth: 1,
    borderColor: '#22C55E',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  dutyPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4ADE80',
  },
  kpiOuterBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    padding: 10,
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 12,
    padding: 12,
  },
  kpiIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiIconGreen: {
    backgroundColor: 'rgba(34, 197, 94, 0.25)',
  },
  kpiIconSlate: {
    backgroundColor: 'rgba(147, 197, 253, 0.2)',
  },
  kpiNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  kpiLabel: {
    fontSize: 11,
    color: '#D1FAE5',
  },
  bodyContainer: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleSmall: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  viewAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
    textDecorationLine: 'underline',
  },
  overviewGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statPending: {
    backgroundColor: '#FDE68A',
  },
  statActive: {
    backgroundColor: '#F3E8FF',
  },
  statCompleted: {
    backgroundColor: '#BBF7D0',
  },
  statCount: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  statSub: {
    fontSize: 10,
    fontWeight: '600',
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  announcementCard: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
    gap: 10,
    marginBottom: 16,
    alignItems: 'center',
  },
  announcementIcon: {
    marginTop: 2,
  },
  announcementContent: {
    flex: 1,
  },
  announcementTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  announcementBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  announcementTime: {
    fontSize: 10,
    fontWeight: '600',
    color: '#B45309',
  },
  announcementTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 3,
  },
  announcementDesc: {
    fontSize: 10.5,
    color: '#4B5563',
    lineHeight: 15,
  },
  activitiesHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
  },
  activityTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  ticketMeta: {
    fontSize: 11,
    color: '#6B7280',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activityTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 18,
    marginBottom: 10,
  },
  activityBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityProperty: {
    fontSize: 11,
    color: '#6B7280',
  },
  activityTime: {
    fontSize: 11,
    color: '#6B7280',
  },
});