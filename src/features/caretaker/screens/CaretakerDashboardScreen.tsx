import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  AssignedProperty,
  CaretakerTabParamList,
  LandlordAnnouncement,
  MaintenanceActivityItem,
  TicketStatus,
} from '../types/caretaker.types';
import {
  getAssignedProperties,
  getCaretakerProfile,
} from '../services/caretaker.service';
import { apiRequest } from '../../../services/apiClient';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop';

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
};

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

  const [caretakerName, setCaretakerName] = useState<string>('Caretaker');
  const [properties, setProperties] = useState<AssignedProperty[]>([]);
  const [announcement, setAnnouncement] =
    useState<LandlordAnnouncement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [profileRes, assignedProps, noticesRes] = await Promise.all([
        getCaretakerProfile().catch(() => null),
        getAssignedProperties(),
        apiRequest<{ notices?: any[] } | any[]>('/notices').catch(() => null),
      ]);

      const userObj = profileRes?.user as Record<string, any> | undefined;
      if (userObj) {
        const resolvedName =
          userObj.fullName ||
          [userObj.firstName, userObj.lastName].filter(Boolean).join(' ').trim();
        if (resolvedName) {
          setCaretakerName(resolvedName);
        }
      }

      setProperties(assignedProps);

      const noticeList = Array.isArray(noticesRes)
        ? noticesRes
        : (noticesRes?.notices ?? []);
      if (noticeList.length > 0) {
        const latest = noticeList[0];
        const created = latest.created_at || latest.createdAt;
        const formattedDate = created
          ? new Date(created).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Recent';

        setAnnouncement({
          id: String(latest.id),
          title: latest.title ?? 'Property Notice',
          description: latest.body ?? latest.message ?? '',
          timestampLabel: formattedDate,
        });
      } else {
        setAnnouncement(null);
      }
    } catch (error: any) {
      Alert.alert(
        'Dashboard Sync Error',
        error?.message || 'Unable to load latest caretaker dashboard data.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData(false);
    }, [loadDashboardData]),
  );

  // Derived KPI & Maintenance Metrics from Live Properties
  const totalAssignedProperties = properties.length;
  const totalActiveTenants = properties.reduce(
    (sum, p) => sum + (p.activeTenantsCount || 0),
    0,
  );

  const allActivities: MaintenanceActivityItem[] = properties.flatMap(
    (p) => p.tickets || [],
  );

  const pendingCount = allActivities.filter(
    (t) => t.status === 'Pending',
  ).length;
  const activeTaskCount = allActivities.filter(
    (t) => t.status === 'Acknowledged' || t.status === 'In Progress',
  ).length;
  const completedCount = allActivities.filter(
    (t) => t.status === 'Completed',
  ).length;

  const primaryLandlordName =
    properties[0]?.landlordName &&
    !properties[0].landlordName.startsWith('Landlord #')
      ? properties[0].landlordName
      : 'Assigned Portfolio';

  const handleReportIssuePress = () => {
    if (properties.length === 0) {
      Alert.alert(
        'No Assigned Property',
        'You do not have an assigned property yet to report an issue on.',
      );
      return;
    }

    tabNavigation.navigate('CaretakerProperties', {
      screen: 'PropertyDetails',
      initial: false,
      params: { property: properties[0] },
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboardData(true)}
            tintColor="#16A34A"
            colors={['#16A34A']}
          />
        }
      >
        {/* Top Green Hero Header */}
        <View style={styles.heroContainer}>
          <SafeAreaView edges={['top']}>
            {/* Profile Row */}
            <View style={styles.topBar}>
              <View style={styles.profileLeft}>
                <View style={styles.avatarRing}>
                  <Image
                    source={{ uri: DEFAULT_AVATAR }}
                    style={styles.avatar}
                  />
                </View>

                <View style={styles.greetingBox}>
                  <Text style={styles.greetingText}>
                    {getTimeGreeting()}
                    {'\n'}
                    {caretakerName}
                  </Text>
                  <View style={styles.rolePill}>
                    <Text style={styles.rolePillText}>Caretaker</Text>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={() =>
                  Alert.alert(
                    'Notifications',
                    pendingCount > 0
                      ? `You have ${pendingCount} pending maintenance request(s).`
                      : 'No unread alerts right now.',
                  )
                }
                style={styles.bellButton}
                hitSlop={10}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color="#FFFFFF"
                />
                {pendingCount > 0 && <View style={styles.bellDot} />}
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
                <Text style={styles.landlordLabel} numberOfLines={1}>
                  Portfolio:{' '}
                  <Text style={styles.landlordName}>{primaryLandlordName}</Text>
                </Text>
              </View>

              <View style={styles.dutyPill}>
                <Text style={styles.dutyPillText}>On Duty</Text>
              </View>
            </View>

            {/* KPI Cards Wrapper */}
            <View style={styles.kpiOuterBox}>
              <Pressable
                onPress={() => tabNavigation.navigate('CaretakerProperties')}
                style={styles.kpiCard}
              >
                <View style={[styles.kpiIconBox, styles.kpiIconGreen]}>
                  <Ionicons name="stats-chart" size={16} color="#16A34A" />
                </View>
                <Text style={styles.kpiNumber}>
                  {loading ? '—' : totalAssignedProperties}
                </Text>
                <Text style={styles.kpiLabel}>Assigned Properties</Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  tabNavigation.navigate('CaretakerProperties', {
                    screen: 'TenantDirectory',
                    initial: false,
                    params: undefined,
                  })
                }
                style={styles.kpiCard}
              >
                <View style={[styles.kpiIconBox, styles.kpiIconSlate]}>
                  <Ionicons
                    name="person-circle-outline"
                    size={18}
                    color="#93C5FD"
                  />
                </View>
                <Text style={styles.kpiNumber}>
                  {loading ? '—' : totalActiveTenants}
                </Text>
                <Text style={styles.kpiLabel}>Active Tenants</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>

        {/* Body Content */}
        <View style={styles.bodyContainer}>
          {loading && !refreshing && (
            <View style={styles.loadingBanner}>
              <ActivityIndicator size="small" color="#16A34A" />
              <Text style={styles.loadingText}>
                Syncing live property & maintenance data...
              </Text>
            </View>
          )}

          {/* Maintenance Overview Card */}
          <View style={styles.overviewCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitleSmall}>Maintenance Overview</Text>
              <Pressable
                onPress={() => tabNavigation.navigate('CaretakerMaintenance')}
              >
                <Text style={styles.viewAllLink}>View All</Text>
              </Pressable>
            </View>

            <View style={styles.overviewGrid}>
              <View style={[styles.statBox, styles.statPending]}>
                <Text style={[styles.statCount, { color: '#D97706' }]}>
                  {pendingCount}
                </Text>
                <Text style={[styles.statSub, { color: '#B45309' }]}>
                  Pending
                </Text>
              </View>

              <View style={[styles.statBox, styles.statActive]}>
                <Text style={[styles.statCount, { color: '#9333EA' }]}>
                  {activeTaskCount}
                </Text>
                <Text style={[styles.statSub, { color: '#7E22CE' }]}>
                  Active Task
                </Text>
              </View>

              <View style={[styles.statBox, styles.statCompleted]}>
                <Text style={[styles.statCount, { color: '#16A34A' }]}>
                  {completedCount}
                </Text>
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
                  params: { propertyId: properties[0]?.id },
                })
              }
              style={styles.quickActionCard}
            >
              <View
                style={[styles.quickIconBox, { backgroundColor: '#DCFCE7' }]}
              >
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color="#16A34A"
                />
              </View>
              <Text style={styles.quickActionLabel}>New Inspections</Text>
            </Pressable>

            <Pressable
              onPress={handleReportIssuePress}
              style={styles.quickActionCard}
            >
              <View
                style={[styles.quickIconBox, { backgroundColor: '#FEF3C7' }]}
              >
                <Ionicons name="warning-outline" size={20} color="#D97706" />
              </View>
              <Text style={styles.quickActionLabel}>Report Issue</Text>
            </Pressable>

            <Pressable
              onPress={() => tabNavigation.navigate('CaretakerMaintenance')}
              style={styles.quickActionCard}
            >
              <View
                style={[styles.quickIconBox, { backgroundColor: '#F3E8FF' }]}
              >
                <Ionicons name="build-outline" size={20} color="#9333EA" />
              </View>
              <Text style={styles.quickActionLabel}>Log Update</Text>
            </Pressable>
          </View>

          {/* Landlord Announcement */}
          {announcement && (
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
                    {announcement.timestampLabel}
                  </Text>
                </View>
                <Text style={styles.announcementTitle}>
                  {announcement.title}
                </Text>
                <Text style={styles.announcementDesc}>
                  {announcement.description}
                </Text>
              </View>
            </View>
          )}

          {/* Recent Property Activities */}
          <View style={styles.activitiesHeaderRow}>
            <Text style={styles.sectionHeading}>
              Recent Property Activities
            </Text>
            <Pressable
              onPress={() => tabNavigation.navigate('CaretakerMaintenance')}
            >
              <Text style={styles.viewAllLink}>All Tickets</Text>
            </Pressable>
          </View>

          {!loading && allActivities.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="checkmark-done-circle-outline"
                size={28}
                color="#16A34A"
              />
              <Text style={styles.emptyTitle}>No recent maintenance activity</Text>
              <Text style={styles.emptySub}>
                Tickets logged across your assigned properties will appear here.
              </Text>
            </View>
          ) : (
            allActivities.slice(0, 5).map((item) => {
              const badge = getStatusBadgeStyle(item.status);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => tabNavigation.navigate('CaretakerMaintenance')}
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
                        style={[
                          styles.statusDot,
                          { backgroundColor: badge.dot },
                        ]}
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
            })
          )}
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
  loadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 12,
    color: '#065F46',
    fontWeight: '500',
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
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  emptySub: {
    fontSize: 11.5,
    color: '#6B7280',
    textAlign: 'center',
  },
});