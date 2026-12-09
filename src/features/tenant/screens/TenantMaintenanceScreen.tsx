import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  fetchTenantDashboardData,
  fetchTenantTickets,
} from '../services/tenant.service';
import { ReportIssueModal } from '../components/ReportIssueModal';
import type {
  TenantMaintenanceTicket,
  TenantTenancyItem,
} from '../types/tenant.types';

type FilterTab = 'all' | 'active' | 'resolved';

function formatTicketCode(ticket: TenantMaintenanceTicket): string {
  const year = ticket.createdAt
    ? String(ticket.createdAt).slice(0, 4)
    : String(new Date().getFullYear());
  return `#MNT-${year}-${String(ticket.id).padStart(3, '0')}`;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return String(iso);
  const datePart = dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = dt.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart}, ${timePart}`;
}

function capitalize(str: string): string {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

export function TenantMaintenanceScreen({ navigation, route }: any) {
  const [tickets, setTickets] = useState<TenantMaintenanceTicket[]>([]);
  const [tenancy, setTenancy] = useState<TenantTenancyItem | null>(null);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(
    Boolean(route?.params?.openNewIssueModal),
  );

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [ticketList, dash] = await Promise.all([
        fetchTenantTickets(),
        fetchTenantDashboardData().catch(() => null),
      ]);
      setTickets(ticketList);
      if (dash?.tenancy) setTenancy(dash.tenancy);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData]),
  );

  const activeCount = useMemo(
    () => tickets.filter((t) => t.status !== 'resolved').length,
    [tickets],
  );
  const resolvedCount = useMemo(
    () => tickets.filter((t) => t.status === 'resolved').length,
    [tickets],
  );

  const filteredTickets = useMemo(() => {
    if (filter === 'active') {
      return tickets.filter((t) => t.status !== 'resolved');
    }
    if (filter === 'resolved') {
      return tickets.filter((t) => t.status === 'resolved');
    }
    return tickets;
  }, [tickets, filter]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.navigate('TenantHome')}
        >
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>

        <View style={styles.topTitleBlock}>
          <Text style={styles.headerTitle}>Maintenance</Text>
          <Text style={styles.headerSubtitle}>
            Report & Track Apartment Issues
          </Text>
        </View>

        <Pressable
          style={styles.newIssueBtn}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.newIssueText}>New Issue</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor="#20770D"
          />
        }
      >
        {/* KPI SUMMARY ROW */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Active Tickets</Text>
            <Text style={[styles.kpiValue, { color: '#EF8812' }]}>
              {activeCount}
            </Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Resolved Tickets</Text>
            <Text style={[styles.kpiValue, { color: '#20770D' }]}>
              {resolvedCount}
            </Text>
          </View>
        </View>

        {/* FILTER TABS */}
        <View style={styles.filterRow}>
          {(['all', 'active', 'resolved'] as FilterTab[]).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setFilter(tab)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    active && styles.filterPillTextActive,
                  ]}
                >
                  {capitalize(tab)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* TICKET LIST */}
        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color="#20770D" />
          </View>
        ) : filteredTickets.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="construct-outline" size={34} color="#89958D" />
            <Text style={styles.emptyTitle}>No tickets in this view</Text>
            <Text style={styles.emptySub}>
              Tap "+ New Issue" above to report a plumbing, electrical, or
              appliance repair request.
            </Text>
          </View>
        ) : (
          filteredTickets.map((ticket) => {
            const isResolved = ticket.status === 'resolved';
            const statusLabel =
              ticket.status === 'resolved'
                ? 'Resolved'
                : ticket.status === 'in_progress'
                  ? 'In Progress'
                  : ticket.status === 'acknowledged'
                    ? 'Acknowledged'
                    : ticket.status === 'reopened'
                      ? 'Reopened'
                      : 'Open';

            return (
              <Pressable
                key={ticket.id}
                style={[
                  styles.ticketCard,
                  isResolved && styles.ticketCardResolved,
                ]}
                onPress={() =>
                  navigation.navigate('TicketDetail', { ticketId: ticket.id })
                }
              >
                <View style={styles.ticketTop}>
                  <Text style={styles.ticketMeta}>
                    {formatTicketCode(ticket)} • {capitalize(ticket.category)}
                  </Text>

                  <View
                    style={[
                      styles.statusBadge,
                      isResolved ? styles.badgeResolved : styles.badgeActive,
                    ]}
                  >
                    {isResolved ? (
                      <Ionicons name="ellipse" size={8} color="#20770D" />
                    ) : (
                      <Ionicons name="time-outline" size={12} color="#C47A0C" />
                    )}
                    <Text
                      style={[
                        styles.statusText,
                        isResolved ? styles.textResolved : styles.textActive,
                      ]}
                    >
                      {statusLabel}
                    </Text>
                  </View>
                </View>

                <Text style={styles.ticketTitle}>{ticket.title}</Text>
                <Text style={styles.ticketDesc} numberOfLines={2}>
                  {ticket.description}
                </Text>

                <View style={styles.cardDivider} />

                <View style={styles.ticketBottom}>
                  <Text style={styles.loggedText}>
                    Logged: {formatDateTime(ticket.createdAt)}
                  </Text>

                  {isResolved ? (
                    <Ionicons name="checkmark" size={18} color="#20770D" />
                  ) : (
                    <Text style={styles.viewProgress}>View Progress →</Text>
                  )}
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <ReportIssueModal
        visible={modalVisible}
        tenancy={tenancy}
        onClose={() => setModalVisible(false)}
        onCreated={() => loadData(true)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F0FFF2',
  },
  topBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5ECE6',
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3F6F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  topTitleBlock: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#17251F',
  },
  headerSubtitle: {
    fontSize: 11.5,
    color: '#75857C',
    marginTop: 1,
  },
  newIssueBtn: {
    backgroundColor: '#20770D',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  newIssueText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 14,
  },
  kpiLabel: {
    fontSize: 11.5,
    color: '#75857C',
    marginBottom: 8,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9E2DB',
  },
  filterPillActive: {
    backgroundColor: '#064B3E',
    borderColor: '#064B3E',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  loaderBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 28,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#17251F',
    marginTop: 10,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 12,
    color: '#75857C',
    textAlign: 'center',
    lineHeight: 17,
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 14,
    marginBottom: 12,
  },
  ticketCardResolved: {
    borderColor: '#34D399',
    borderWidth: 1.4,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ticketMeta: {
    fontSize: 11,
    color: '#75857C',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  badgeActive: {
    backgroundColor: '#FFE7B7',
  },
  badgeResolved: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  textActive: {
    color: '#C47A0C',
  },
  textResolved: {
    color: '#20770D',
  },
  ticketTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#17251F',
    marginBottom: 5,
  },
  ticketDesc: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1ED',
    marginVertical: 11,
  },
  ticketBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  loggedText: {
    fontSize: 11,
    color: '#89958D',
  },
  viewProgress: {
    fontSize: 12,
    fontWeight: '600',
    color: '#20770D',
  },
});