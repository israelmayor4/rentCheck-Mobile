import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  CaretakerMaintenanceTicket,
  CaretakerTabParamList,
  MaintenanceTicketStatus,
  TicketPriority,
} from '../types/caretaker.types';
import { MOCK_CARETAKER_MAINTENANCE_TICKETS } from '../data/caretakerMaintenance.mock';

type Props = BottomTabScreenProps<
  CaretakerTabParamList,
  'CaretakerMaintenance'
>;

const getPriorityStyle = (priority: TicketPriority) => {
  switch (priority) {
    case 'Urgent':
      return {
        bg: '#FEE2E2',
        text: '#DC2626',
        dot: '#EF4444',
        icon: null as null,
      };
    case 'High':
      return {
        bg: '#FEF3C7',
        text: '#D97706',
        dot: null as null,
        icon: 'warning-outline' as const,
      };
    case 'Normal':
    default:
      return {
        bg: '#F3F4F6',
        text: '#6B7280',
        dot: '#9CA3AF',
        icon: null as null,
      };
  }
};

const getStatusStyle = (status: MaintenanceTicketStatus) => {
  switch (status) {
    case 'Pending':
      return { bg: '#FEF3C7', text: '#D97706' };
    case 'In Progress':
      return { bg: '#F3E8FF', text: '#7E22CE' };
    case 'Acknowledged':
      return { bg: '#DBEAFE', text: '#2563EB' };
    case 'Resolved':
      return { bg: '#DCFCE7', text: '#16A34A' };
  }
};

const STATUS_OPTIONS: MaintenanceTicketStatus[] = [
  'Pending',
  'Acknowledged',
  'In Progress',
  'Resolved',
];

export const CaretakerMaintenanceScreen: React.FC<Props> = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [tickets, setTickets] = useState<CaretakerMaintenanceTicket[]>(
    MOCK_CARETAKER_MAINTENANCE_TICKETS,
  );
  const [selectedTicket, setSelectedTicket] =
    useState<CaretakerMaintenanceTicket | null>(null);

  const filteredTickets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.propertyAndLocation.toLowerCase().includes(q) ||
        item.submittedBy.toLowerCase().includes(q),
    );
  }, [query, tickets]);

  const handleUpdateStatus = (newStatus: MaintenanceTicketStatus) => {
    if (!selectedTicket) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id ? { ...t, status: newStatus } : t,
      ),
    );
    setSelectedTicket(null);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => navigation.navigate('CaretakerHome')}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={18} color="#111827" />
          </Pressable>
          <View>
            <Text style={styles.headerTitle}>Maintenance</Text>
            <Text style={styles.headerSubtitle}>
              Track & resolve tenant facility issues
            </Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalBadgeText}>{tickets.length} Total</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={16} color="#9CA3AF" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Filter by issue, Unit or property..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredTickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const priority = getPriorityStyle(item.priority);
          const status = getStatusStyle(item.status);

          return (
            <Pressable
              onPress={() => setSelectedTicket(item)}
              style={styles.card}
            >
              <View style={styles.badgesRow}>
                <View
                  style={[styles.priorityPill, { backgroundColor: priority.bg }]}
                >
                  {priority.icon ? (
                    <Ionicons
                      name={priority.icon}
                      size={11}
                      color={priority.text}
                    />
                  ) : (
                    <View
                      style={[
                        styles.priorityDot,
                        { backgroundColor: priority.dot! },
                      ]}
                    />
                  )}
                  <Text style={[styles.priorityText, { color: priority.text }]}>
                    {item.priority}
                  </Text>
                </View>

                <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
                  <Text style={[styles.statusText, { color: status.text }]}>
                    {item.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.issueTitle}>{item.title}</Text>

              <View style={styles.locationRow}>
                <Ionicons name="business-outline" size={13} color="#16A34A" />
                <Text style={styles.locationText}>
                  {item.propertyAndLocation}
                </Text>
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerMeta}>{item.submittedBy}</Text>
                <Text style={styles.footerMeta}>{item.dateLabel}</Text>
              </View>
            </Pressable>
          );
        }}
      />

      {/* Ticket Detail & Status Modal */}
      <Modal
        visible={!!selectedTicket}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTicket(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedTicket(null)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            {selectedTicket && (
              <>
                <View style={styles.modalBadgesRow}>
                  <View
                    style={[
                      styles.priorityPill,
                      {
                        backgroundColor: getPriorityStyle(
                          selectedTicket.priority,
                        ).bg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        {
                          color: getPriorityStyle(selectedTicket.priority)
                            .text,
                        },
                      ]}
                    >
                      {selectedTicket.priority} Priority
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: getStatusStyle(selectedTicket.status)
                          .bg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: getStatusStyle(selectedTicket.status).text,
                        },
                      ]}
                    >
                      {selectedTicket.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.modalTitle}>{selectedTicket.title}</Text>

                <View style={styles.locationRow}>
                  <Ionicons name="business-outline" size={14} color="#16A34A" />
                  <Text style={styles.modalSub}>
                    {selectedTicket.propertyAndLocation}
                  </Text>
                </View>

                <Text style={styles.modalMeta}>
                  {selectedTicket.submittedBy} • {selectedTicket.dateLabel}
                </Text>

                <Text style={styles.modalSectionLabel}>
                  Update Ticket Status
                </Text>
                <View style={styles.statusGrid}>
                  {STATUS_OPTIONS.map((st) => {
                    const active = selectedTicket.status === st;
                    return (
                      <Pressable
                        key={st}
                        onPress={() => handleUpdateStatus(st)}
                        style={[
                          styles.statusOptionBtn,
                          active && styles.statusOptionActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            active && styles.statusOptionTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable
                  onPress={() => setSelectedTicket(null)}
                  style={styles.modalCloseBtn}
                >
                  <Text style={styles.modalCloseText}>Close</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3FAF4',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  totalBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  totalBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803D',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#111827',
  },
  listContent: {
    padding: 16,
    paddingBottom: 115,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusPill: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  issueTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 19,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  locationText: {
    fontSize: 11.5,
    color: '#4B5563',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  footerMeta: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    gap: 10,
  },
  modalBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 22,
  },
  modalSub: {
    fontSize: 12.5,
    color: '#374151',
    flex: 1,
  },
  modalMeta: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  modalSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    marginTop: 6,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusOptionBtn: {
    width: '48%',
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  statusOptionActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  statusOptionTextActive: {
    color: '#15803D',
    fontWeight: '700',
  },
  modalCloseBtn: {
    marginTop: 6,
    backgroundColor: '#16A34A',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});