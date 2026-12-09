import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  confirmTicketResolution,
  fetchTenantDashboardData,
  fetchTenantTicketDetail,
  reopenTenantTicket,
} from '../services/tenant.service';
import { ReportIssueModal } from '../components/ReportIssueModal';
import type {
  TenantMaintenanceTicket,
  TenantTenancyItem,
} from '../types/tenant.types';

function capitalize(str: string): string {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return String(iso);
  return `${dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}, ${dt.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function TenantTicketDetailScreen({ navigation, route }: any) {
  const ticketId = Number(route.params?.ticketId);
  const [ticket, setTicket] = useState<TenantMaintenanceTicket | null>(null);
  const [tenancy, setTenancy] = useState<TenantTenancyItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [newIssueOpen, setNewIssueOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [caretakerModalOpen, setCaretakerModalOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      const [detail, dash] = await Promise.all([
        fetchTenantTicketDetail(ticketId),
        fetchTenantDashboardData().catch(() => null),
      ]);
      setTicket(detail);
      if (dash?.tenancy) setTenancy(dash.tenancy);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail]),
  );

  const handleConfirm = async () => {
    if (!ticket) return;
    setActionLoading(true);
    try {
      await confirmTicketResolution(ticket.id);
      await loadDetail();
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopen = async () => {
    if (!ticket || !reopenReason.trim()) return;
    setActionLoading(true);
    try {
      await reopenTenantTicket(ticket.id, reopenReason.trim());
      setReopenReason('');
      setReopenOpen(false);
      await loadDetail();
    } finally {
      setActionLoading(false);
    }
  };

  const year = ticket?.createdAt
    ? String(ticket.createdAt).slice(0, 4)
    : String(new Date().getFullYear());
  const code = ticket
    ? `Ticket #MNT-${year}-${String(ticket.id).padStart(3, '0')}`
    : 'Ticket Details';

  // Extract optional Preferred Access Window if appended during ticket creation
  const descParts = (ticket?.description || '').split(
    '\n\nPreferred Access Window: ',
  );
  const cleanDescription = descParts[0];
  const accessWindow = descParts[1] || 'Weekdays, 10:00 AM – 2:00 PM';

  const statusOrder: Record<string, number> = {
    open: 1,
    acknowledged: 2,
    in_progress: 3,
    reopened: 3,
    resolved: 4,
  };
  const stepLevel = ticket ? statusOrder[ticket.status] ?? 1 : 1;

  const steps = [
    {
      title: 'Request Submitted',
      subtitle: ticket
        ? `Ticket logged by ${ticket.reporterName || 'Tenant'} • ${formatDateTime(ticket.createdAt)}`
        : 'Ticket logged',
      done: stepLevel >= 1,
      active: stepLevel === 1,
    },
    {
      title: 'Acknowledged by Caretaker',
      subtitle:
        stepLevel >= 2
          ? 'Caretaker reviewed the issue and verified parts needed.'
          : 'Awaiting caretaker review and verification.',
      done: stepLevel >= 2,
      active: stepLevel === 2,
    },
    {
      title: 'Technician Assigned & On-Site',
      subtitle: ticket?.externalArtisanName
        ? `${ticket.externalArtisanName} (${ticket.externalArtisanPhone || 'Artisan'}) assigned to resolve.`
        : ticket?.assigneeName
          ? `${ticket.assigneeName} assigned to handle repairs.`
          : stepLevel >= 3
            ? 'Technician dispatched and working on-site.'
            : 'Pending technician assignment.',
      done: stepLevel >= 3,
      active: stepLevel === 3,
    },
    {
      title: 'Issue Resolved & Confirmed',
      subtitle: ticket?.confirmedAt
        ? `Confirmed by tenant on ${formatDateTime(ticket.confirmedAt)}.`
        : ticket?.status === 'resolved'
          ? 'Marked resolved by staff — awaiting your confirmation.'
          : 'Final inspection and tenant sign-off pending.',
      done: ticket?.status === 'resolved' && Boolean(ticket?.confirmedAt),
      active: ticket?.status === 'resolved' && !ticket?.confirmedAt,
    },
  ];

  const isResolved = ticket?.status === 'resolved';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* HEADER */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>

        <View style={styles.topTitleBlock}>
          <Text style={styles.headerTitle}>{code}</Text>
          {ticket && (
            <Text style={styles.headerSubtitle}>
              {capitalize(ticket.category)} • {capitalize(ticket.urgency)}{' '}
              Priority
            </Text>
          )}
        </View>

        <Pressable
          style={styles.newIssueBtn}
          onPress={() => setNewIssueOpen(true)}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.newIssueText}>New Issue</Text>
        </Pressable>
      </View>

      {loading || !ticket ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#20770D" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ISSUE SUMMARY CARD */}
          <View style={styles.card}>
            <View style={styles.titleRow}>
              <Text style={styles.ticketTitle}>{ticket.title}</Text>

              <View
                style={[
                  styles.statusBadge,
                  isResolved ? styles.badgeResolved : styles.badgeActive,
                ]}
              >
                <Ionicons
                  name={isResolved ? 'ellipse' : 'time-outline'}
                  size={isResolved ? 8 : 12}
                  color={isResolved ? '#20770D' : '#C47A0C'}
                />
                <Text
                  style={[
                    styles.statusText,
                    isResolved ? styles.textResolved : styles.textActive,
                  ]}
                >
                  {isResolved
                    ? 'Resolved'
                    : ticket.status === 'in_progress'
                      ? 'In Progress'
                      : capitalize(ticket.status)}
                </Text>
              </View>
            </View>

            <Text style={styles.description}>{cleanDescription}</Text>

            <View style={styles.accessBox}>
              <Text style={styles.accessLabel}>Access Window:</Text>
              <Text style={styles.accessValue}>{accessWindow}</Text>
            </View>
          </View>

          {/* LIVE STATUS TIMELINE */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Live Status Timeline</Text>

            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;
              return (
                <View key={step.title} style={styles.timelineRow}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.dot,
                        step.done
                          ? styles.dotDone
                          : step.active
                            ? styles.dotPending
                            : styles.dotIdle,
                      ]}
                    >
                      {step.done ? (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      ) : step.active ? (
                        <Ionicons
                          name="time-outline"
                          size={12}
                          color="#C47A0C"
                        />
                      ) : null}
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.line,
                          step.done ? styles.lineDone : styles.lineIdle,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.timelineBody}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepSub}>{step.subtitle}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* TENANT CONFIRMATION ACTIONS WHEN RESOLVED */}
          {isResolved && !ticket.confirmedAt && (
            <View style={styles.confirmRow}>
              <Pressable
                style={styles.confirmBtn}
                onPress={handleConfirm}
                disabled={actionLoading}
              >
                <Text style={styles.confirmBtnText}>Confirm Resolved</Text>
              </Pressable>
              <Pressable
                style={styles.reopenBtn}
                onPress={() => setReopenOpen(true)}
                disabled={actionLoading}
              >
                <Text style={styles.reopenBtnText}>Reopen Issue</Text>
              </Pressable>
            </View>
          )}

          {/* MESSAGE CARETAKER CTA */}
          <Pressable
            style={styles.messageBtn}
            onPress={() => setCaretakerModalOpen(true)}
          >
            <Ionicons
              name="chatbox-ellipses-outline"
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.messageBtnText}>Message Caretaker</Text>
          </Pressable>
        </ScrollView>
      )}

      {/* CARETAKER CONTACT MODAL */}
      <Modal
        visible={caretakerModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCaretakerModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Assigned Caretaker / Artisan</Text>
            <Text style={styles.modalText}>
              Ticket: {code} ({ticket?.title})
            </Text>
            <Text style={styles.modalText}>
              Assigned To:{' '}
              {ticket?.externalArtisanName ||
                ticket?.assigneeName ||
                'Estate Facility Caretaker'}
            </Text>
            {ticket?.externalArtisanPhone && (
              <Text style={styles.modalText}>
                Phone: {ticket.externalArtisanPhone}
              </Text>
            )}
            <Pressable
              style={[styles.messageBtn, { marginTop: 14 }]}
              onPress={() => setCaretakerModalOpen(false)}
            >
              <Text style={styles.messageBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* REOPEN MODAL */}
      <Modal
        visible={reopenOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReopenOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reopen Maintenance Ticket</Text>
            <TextInput
              style={styles.reopenInput}
              placeholder="Tell us what still needs attention..."
              value={reopenReason}
              onChangeText={setReopenReason}
              multiline
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <Pressable
                style={[styles.reopenBtn, { flex: 1 }]}
                onPress={() => setReopenOpen(false)}
              >
                <Text style={styles.reopenBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.confirmBtn, { flex: 1 }]}
                onPress={handleReopen}
              >
                <Text style={styles.confirmBtnText}>Submit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ReportIssueModal
        visible={newIssueOpen}
        tenancy={tenancy}
        onClose={() => setNewIssueOpen(false)}
        onCreated={() => navigation.navigate('MaintenanceList')}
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
    fontSize: 16,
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
  loaderBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 16,
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  ticketTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#17251F',
    flex: 1,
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
  description: {
    fontSize: 12.5,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 14,
  },
  accessBox: {
    backgroundColor: '#F6F8F7',
    borderWidth: 1,
    borderColor: '#E2E8E4',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accessLabel: {
    fontSize: 11.5,
    color: '#75857C',
  },
  accessValue: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#17251F',
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#17251F',
    marginBottom: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 58,
  },
  timelineLeft: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: '#20770D',
  },
  dotPending: {
    backgroundColor: '#FFE7B7',
    borderWidth: 1.5,
    borderColor: '#EF8812',
  },
  dotIdle: {
    backgroundColor: '#E5E7EB',
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 2,
  },
  lineDone: {
    backgroundColor: '#22C55E',
  },
  lineIdle: {
    backgroundColor: '#E5E7EB',
  },
  timelineBody: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 14,
  },
  stepTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#17251F',
    marginBottom: 3,
  },
  stepSub: {
    fontSize: 11.5,
    color: '#75857C',
    lineHeight: 16,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: '#064B3E',
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  reopenBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9E2DB',
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: 'center',
  },
  reopenBtnText: {
    color: '#17251F',
    fontSize: 13,
    fontWeight: '700',
  },
  messageBtn: {
    backgroundColor: '#20770D',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  messageBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#064B3E',
    marginBottom: 10,
  },
  modalText: {
    fontSize: 13,
    color: '#17251F',
    marginBottom: 6,
  },
  reopenInput: {
    borderWidth: 1,
    borderColor: '#D9E2DB',
    borderRadius: 10,
    padding: 10,
    minHeight: 80,
    textAlignVertical: 'top',
  },
});