import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { fetchTenantDashboardData } from '../services/tenant.service';
import type {
  TenantDashboardData,
  TenantMaintenanceTicket,
  TenantNoticeItem,
  TenantPaymentItem,
} from '../types/tenant.types';

const COLORS = {
  darkGreen: '#064B3E',
  darkGreenOverlay: '#173F3533',
  green: '#20770D',
  orange: '#EF881233',
  lightGreen: '#00FF724A',
  brightGreen: '#00FF35',
  page: '#F0FFF2',
  white: '#FFFFFF',
  text: '#17251F',
  muted: '#89958D',
  border: '#D9E2DB',
};

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
}

function formatNaira(amount: number | string): string {
  const num = Number(amount || 0);
  return `₦${num.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return 'N/A';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return String(iso).slice(0, 10);
  return dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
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

function formatCategoryTitle(category: string): string {
  switch (category) {
    case 'rent':
      return 'Annual Rent Payment';
    case 'service_charge':
      return 'Estate Service Charge';
    case 'caution_deposit':
      return 'Caution Deposit Payment';
    case 'q4_levy':
      return 'Estate Levy Payment';
    default:
      return 'RentCheck Payment';
  }
}

export function TenantHomeScreen({ navigation }: any) {
  const [data, setData] = useState<TenantDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [infoModal, setInfoModal] = useState<'property' | 'tenancy' | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    }
    try {
      const result = await fetchTenantDashboardData();
      setData(result);
    } catch (err: any) {
      if (!isRefresh) {
        Alert.alert(
          'Unable to Load Dashboard',
          err?.message || 'Check your connection and pull down to retry.',
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard(false);
    }, [loadDashboard]),
  );

  const tenancy = data?.tenancy;
  const firstName = data?.firstName || 'Tenant';
  const avatarInitial = firstName.charAt(0).toUpperCase() || 'T';
  const yearLabel = tenancy?.start_date
    ? tenancy.start_date.slice(0, 4)
    : String(new Date().getFullYear());

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
            tintColor={COLORS.brightGreen}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.greetingRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{avatarInitial}</Text>
            </View>

            <View style={styles.greetingText}>
              <Text style={styles.greeting}>{getTimeGreeting()}</Text>
              <Text style={styles.name}>{firstName}!</Text>
            </View>

            <Pressable
              style={styles.bell}
              onPress={() =>
                Alert.alert(
                  'Notifications',
                  data?.unreadNotificationsCount
                    ? `You have ${data.unreadNotificationsCount} notification(s).`
                    : 'No new notifications right now.',
                )
              }
            >
              <Ionicons
                name="notifications-outline"
                size={23}
                color="#FFFFFF"
              />
              {(data?.unreadNotificationsCount ?? 0) > 0 && (
                <View style={styles.bellDot} />
              )}
            </Pressable>
          </View>

          {/* ACTIVE TENANCY CARD */}
          <View style={styles.tenancyCard}>
            <View style={styles.tenancyTop}>
              <View style={styles.activeBadge}>
                <Text style={styles.activeText}>
                  {tenancy ? 'Active Tenancy' : 'No Active Tenancy'}
                </Text>
              </View>

              <Text style={styles.tenancyId}>
                ID: {tenancy?.agreement_ref || 'PENDING'}
              </Text>
            </View>

            <Text style={styles.propertyName}>
              {tenancy
                ? `${tenancy.unit_number} ${tenancy.property_name}`
                : 'No unit assigned yet'}
            </Text>

            <View style={styles.addressRow}>
              <Ionicons
                name="location-sharp"
                size={15}
                color={COLORS.brightGreen}
              />
              <Text style={styles.address} numberOfLines={1}>
                {tenancy?.property_address || 'Address will appear once linked'}
              </Text>
            </View>

            <View style={styles.leaseLabels}>
              <Text style={styles.leaseLabel}>
                {tenancy
                  ? `Lease ${formatShortDate(tenancy.start_date)} - ${formatShortDate(tenancy.end_date)}`
                  : 'Lease dates unavailable'}
              </Text>
              <Text style={styles.daysLeft}>
                {tenancy ? `${data?.daysLeft ?? 0} Days left` : ''}
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${data?.leaseProgressPercent ?? 0}%` },
                ]}
              />
            </View>

            <View style={styles.tenancyActions}>
              <Pressable
                style={styles.tenancyButton}
                onPress={() => setInfoModal('property')}
              >
                <Ionicons name="business-outline" size={15} color={COLORS.brightGreen} />
                <Text style={styles.tenancyButtonText}>Property Details</Text>
              </Pressable>

              <Pressable
                style={styles.tenancyButton}
                onPress={() => setInfoModal('tenancy')}
              >
                <Ionicons name="documents-outline" size={15} color={COLORS.brightGreen} />
                <Text style={styles.tenancyButtonText}>Tenancy Info</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color={COLORS.green} />
          </View>
        ) : (
          <View style={styles.body}>
            {/* RENT & FINANCIAL SUMMARY */}
            <View style={styles.financialCard}>
              <View style={styles.financialHeader}>
                <Text style={styles.eyebrow}>RENT & FINANCIAL SUMMARY</Text>

                <View
                  style={[
                    styles.paidBadge,
                    !data?.isFullyPaid && styles.pendingBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.paidText,
                      !data?.isFullyPaid && styles.pendingText,
                    ]}
                  >
                    ● {data?.isFullyPaid ? 'Paid' : 'Due'}
                  </Text>
                </View>
              </View>

              <View style={styles.amountRow}>
                <View style={styles.amountColumn}>
                  <Text style={styles.smallLabel}>
                    Annual Rent ({yearLabel})
                  </Text>
                  <Text style={styles.amount}>
                    {formatNaira(data?.annualRent ?? 0)}
                  </Text>
                </View>

                <View style={styles.verticalDivider} />

                <View style={[styles.amountColumn, styles.rightAlign]}>
                  <Text style={styles.smallLabel}>Outstanding Balance</Text>
                  <Text
                    style={[
                      styles.outstanding,
                      (data?.outstandingBalance ?? 0) > 0 &&
                      styles.outstandingDue,
                    ]}
                  >
                    {formatNaira(data?.outstandingBalance ?? 0)}
                  </Text>
                </View>
              </View>

              <View style={styles.dueDate}>
                <Text style={styles.dueLabel}>
                  <Ionicons
                    name="calendar-outline"
                    size={12}
                    color="#9AA69E"
                  />
                  {'  '}Next Rent Due Date
                </Text>

                <Text style={styles.dueValue}>
                  {formatShortDate(data?.nextDueDate)}
                </Text>
              </View>

              <View style={styles.financialActions}>
                <Pressable
                  style={styles.payButton}
                  onPress={() => navigation.navigate('TenantPayments')}
                >
                  <Ionicons
                    name="cloud-upload-outline"
                    size={15}
                    color="#FFFFFF"
                  />
                  <Text style={styles.payButtonText}>
                    Submit New Payment Proof
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.historyButton}
                  onPress={() => navigation.navigate('TenantPayments')}
                >
                  <Text style={styles.historyText}>History</Text>
                </Pressable>
              </View>
            </View>

            {/* LEASE RENEWAL NOTICE */}
            <Pressable
              style={styles.renewalCard}
              onPress={() =>
                Alert.alert(
                  'Lease Renewal Notice',
                  tenancy?.end_date
                    ? `Your current lease ends on ${formatShortDate(tenancy.end_date)}. Contact your landlord or check Payments for renewal options.`
                    : 'Review your lease renewal terms before expiration.',
                )
              }
            >
              <Ionicons name="time-outline" size={20} color="#EF8812" />

              <View style={styles.renewalContent}>
                <Text style={styles.renewalTitle}>
                  Upcoming Lease Renewal Notice
                </Text>

                <Text style={styles.renewalDescription}>
                  Review renewal terms & early payment options before{' '}
                  {formatShortDate(tenancy?.end_date)}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={19} color="#94631A" />
            </Pressable>

            {/* ACTIVE MAINTENANCE */}
            <View style={styles.card}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Active Maintenance</Text>

                <Pressable
                  style={styles.reportButton}
                  onPress={() =>
                    navigation.navigate('TenantMaintenance', {
                      screen: 'MaintenanceList',
                      params: { openNewIssueModal: true },
                    })
                  }
                >
                  <Ionicons name="add" size={16} color={COLORS.brightGreen} />
                  <Text style={styles.reportText}>Report Issue</Text>
                </Pressable>
              </View>

              {data?.activeTickets && data.activeTickets.length > 0 ? (
                data.activeTickets
                  .slice(0, 2)
                  .map((ticket: TenantMaintenanceTicket, idx: number) => (
                    <View
                      key={ticket.id}
                      style={[
                        styles.maintenanceItem,
                        idx > 0 && { marginTop: 8 },
                      ]}
                    >
                      <View style={styles.maintenanceTop}>
                        <Text style={styles.ticketNumber}>
                          #MNT-{ticket.id} •{' '}
                          {ticket.category.charAt(0).toUpperCase() +
                            ticket.category.slice(1)}
                        </Text>

                        <View style={styles.progressBadge}>
                          <Ionicons name="ellipse" size={7} color="#EF8812" />
                          <Text style={styles.progressBadgeText}>
                            {ticket.status === 'in_progress'
                              ? 'In Progress'
                              : 'Open'}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.maintenanceTitle}>
                        {ticket.title}
                      </Text>

                      <View style={styles.maintenanceBottom}>
                        <Text style={styles.updatedText}>
                          Updated: {formatDateTime(ticket.updatedAt)}
                        </Text>

                        <Pressable
                          onPress={() =>
                            navigation.navigate('TenantMaintenance', {
                              screen: 'TicketDetail',
                              params: { ticketId: ticket.id },
                            })
                          }
                        >
                          <Text style={styles.trackText}>Track →</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))
              ) : (
                <Text style={styles.emptySectionText}>
                  No active maintenance issues. Tap "+ Report Issue" to submit a
                  request.
                </Text>
              )}
            </View>

            {/* RECENT PAYMENT ACTIVITY */}
            <View style={styles.card}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>
                  Recent Payment Activity
                </Text>

                <Pressable
                  onPress={() => navigation.navigate('TenantPayments')}
                >
                  <Text style={styles.seeAll}>See all</Text>
                </Pressable>
              </View>

              {data?.recentPayments && data.recentPayments.length > 0 ? (
                data.recentPayments.map(
                  (payment: TenantPaymentItem, index: number) => (
                    <React.Fragment key={payment.id}>
                      {index > 0 && <View style={styles.separator} />}
                      <View style={styles.paymentRow}>
                        <View style={styles.checkCircle}>
                          <Ionicons
                            name={
                              payment.status === 'VERIFIED'
                                ? 'checkmark'
                                : 'time-outline'
                            }
                            size={17}
                            color={COLORS.green}
                          />
                        </View>

                        <View style={styles.paymentDetails}>
                          <Text style={styles.paymentTitle}>
                            {formatCategoryTitle(payment.category)}
                          </Text>
                          <Text style={styles.paymentDate}>
                            {formatDateTime(
                              payment.created_at || payment.payment_date,
                            )}
                          </Text>
                        </View>

                        <View style={styles.paymentRight}>
                          <Text style={styles.paymentAmount}>
                            {formatNaira(payment.amount)}
                          </Text>
                          <Pressable
                            onPress={() =>
                              Alert.alert(
                                'Payment Receipt',
                                payment.receipt_number
                                  ? `Receipt #: ${payment.receipt_number}\nRef: ${payment.transaction_ref}\nStatus: ${payment.status}`
                                  : `Transaction Ref: ${payment.transaction_ref}\nStatus: ${payment.status}`,
                              )
                            }
                          >
                            <Text style={styles.receipt}>Receipt →</Text>
                          </Pressable>
                        </View>
                      </View>
                    </React.Fragment>
                  ),
                )
              ) : (
                <Text style={styles.emptySectionText}>
                  No payment records found yet.
                </Text>
              )}
            </View>

            {/* FACILITY NOTICES */}
            <View style={styles.facilityCard}>
              <Text style={styles.estateName} numberOfLines={1}>
                {data?.estateName || 'Property Notices'}
              </Text>

              {data?.notices && data.notices.length > 0 ? (
                data.notices.map((notice: TenantNoticeItem) => (
                  <View key={notice.id} style={styles.noticeItem}>
                    <View style={styles.noticeTop}>
                      <Text style={styles.noticeTag}>Facility Notice</Text>
                      <Text style={styles.noticeTime}>
                        {formatShortDate(
                          notice.scheduled_at || notice.created_at,
                        )}
                      </Text>
                    </View>

                    <Text style={styles.noticeTitle}>{notice.title}</Text>

                    <Text style={styles.noticeDescription}>{notice.body}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptySectionText}>
                  No facility notices posted for your building yet.
                </Text>
              )}
            </View>
          </View>
        )}

        <Modal
          visible={infoModal !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setInfoModal(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>
                {infoModal === 'property' ? 'Property Details' : 'Tenancy Information'}
              </Text>

              {!tenancy ? (
                <Text style={styles.modalText}>
                  No active tenancy is linked to this account yet.
                </Text>
              ) : infoModal === 'property' ? (
                <>
                  <Text style={styles.modalText}>Property: {tenancy.property_name}</Text>
                  <Text style={styles.modalText}>
                    Unit: {tenancy.unit_number}
                    {tenancy.unit_type ? ` (${tenancy.unit_type})` : ''}
                  </Text>
                  <Text style={styles.modalText}>Address: {tenancy.property_address}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.modalText}>Agreement Ref: {tenancy.agreement_ref}</Text>
                  <Text style={styles.modalText}>
                    Lease Period: {formatShortDate(tenancy.start_date)} – {formatShortDate(tenancy.end_date)}
                  </Text>
                  <Text style={styles.modalText}>
                    Annual Rent: {formatNaira(tenancy.rent_amount)}
                  </Text>
                  <Text style={styles.modalText}>
                    Service Charge: {formatNaira(tenancy.service_charge)}
                  </Text>
                  <Text style={styles.modalText}>
                    Caution Deposit: {formatNaira(tenancy.caution_deposit)}
                  </Text>
                </>
              )}

              <Pressable
                style={[styles.payButton, { marginTop: 14, flex: undefined }]}
                onPress={() => setInfoModal(null)}
              >
                <Text style={styles.payButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </ScrollView>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  loaderBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },

  // HEADER
  header: {
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 48,
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: COLORS.brightGreen,
    backgroundColor: '#DCE8DD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },
  greetingText: {
    flex: 1,
  },
  greeting: {
    color: COLORS.white,
    fontSize: 17,
  },
  name: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '700',
  },
  bell: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    right: 7,
    top: 6,
    height: 7,
    width: 7,
    borderRadius: 5,
    backgroundColor: COLORS.brightGreen,
  },

  // TENANCY CARD
  tenancyCard: {
    backgroundColor: COLORS.darkGreenOverlay,
    borderWidth: 1,
    borderColor: '#FFFFFF30',
    borderRadius: 14,
    padding: 14,
  },
  tenancyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  activeBadge: {
    backgroundColor: '#FFFFFF24',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeText: {
    color: COLORS.brightGreen,
    fontSize: 11,
    fontWeight: '600',
  },
  tenancyId: {
    color: COLORS.brightGreen,
    fontSize: 11,
    fontWeight: '600',
  },
  propertyName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 20,
  },
  address: {
    color: '#D3E2DA',
    fontSize: 11.5,
    flex: 1,
  },
  leaseLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  leaseLabel: {
    color: '#A4BDB0',
    fontSize: 10.5,
  },
  daysLeft: {
    color: COLORS.brightGreen,
    fontSize: 10.5,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#FFFFFF35',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.brightGreen,
    borderRadius: 5,
  },
  tenancyActions: {
    flexDirection: 'row',
    gap: 10,
  },
  tenancyButton: {
    backgroundColor: '#FFFFFF30',
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 10,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  tenancyButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '500',
  },

  // BODY AND OVERLAP
  body: {
    paddingHorizontal: 14,
    marginTop: -26,
  },

  // FINANCIAL SUMMARY
  financialCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 14,
  },
  financialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  eyebrow: {
    color: '#75857C',
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  paidBadge: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pendingBadge: {
    backgroundColor: '#FFE7B7',
  },
  paidText: {
    color: COLORS.green,
    fontSize: 10.5,
    fontWeight: '600',
  },
  pendingText: {
    color: '#C47A0C',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },
  amountColumn: {
    flex: 1,
  },
  rightAlign: {
    alignItems: 'flex-end',
  },
  smallLabel: {
    color: '#84928A',
    fontSize: 10.5,
    marginBottom: 4,
  },
  amount: {
    color: '#101A15',
    fontSize: 19,
    fontWeight: '800',
  },
  outstanding: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: '800',
  },
  outstandingDue: {
    color: '#C47A0C',
  },
  verticalDivider: {
    width: 1,
    height: 42,
    backgroundColor: '#E3EAE5',
    marginHorizontal: 12,
  },
  dueDate: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F7F5',
    borderWidth: 1,
    borderColor: '#E0E7E1',
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  dueLabel: {
    color: '#9AA69E',
    fontSize: 11,
  },
  dueValue: {
    color: '#25332B',
    fontSize: 11,
    fontWeight: '600',
  },
  financialActions: {
    flexDirection: 'row',
    gap: 9,
  },
  payButton: {
    flex: 2,
    backgroundColor: COLORS.green,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 12,
  },
  payButtonText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '600',
  },
  historyButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D8E3D9',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyText: {
    color: COLORS.green,
    fontSize: 11.5,
    fontWeight: '600',
  },

  // RENEWAL
  renewalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4C9',
    borderColor: '#F1D985',
    borderWidth: 1,
    borderRadius: 11,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },
  renewalContent: {
    flex: 1,
  },
  renewalTitle: {
    color: '#865510',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 3,
  },
  renewalDescription: {
    color: '#9B762E',
    fontSize: 10.5,
    lineHeight: 15,
  },

  // GENERAL CARDS
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 14,
    marginBottom: 14,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#18231D',
    fontSize: 13,
    fontWeight: '700',
  },
  seeAll: {
    color: COLORS.green,
    fontSize: 11.5,
    fontWeight: '600',
  },
  emptySectionText: {
    color: '#89958D',
    fontSize: 11.5,
    lineHeight: 16,
  },

  // MAINTENANCE
  reportButton: {
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: '#00FF72',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reportText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '600',
  },
  maintenanceItem: {
    backgroundColor: '#FAFBFA',
    borderWidth: 1,
    borderColor: '#D7DFD9',
    borderRadius: 10,
    padding: 12,
  },
  maintenanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ticketNumber: {
    color: '#98A39B',
    fontSize: 10.5,
  },
  progressBadge: {
    backgroundColor: '#FFE7B7',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  progressBadgeText: {
    color: '#C47A0C',
    fontSize: 10,
    fontWeight: '600',
  },
  maintenanceTitle: {
    color: '#253129',
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 7,
  },
  maintenanceBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  updatedText: {
    color: '#8B978F',
    fontSize: 10,
  },
  trackText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // PAYMENTS
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  checkCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#00D65D',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#F1FFF5',
  },
  paymentDetails: {
    flex: 1,
  },
  paymentTitle: {
    color: '#27332C',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  paymentDate: {
    color: '#9AA59D',
    fontSize: 10.5,
  },
  paymentRight: {
    alignItems: 'flex-end',
  },
  paymentAmount: {
    color: '#17221B',
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  receipt: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  separator: {
    height: 1,
    backgroundColor: '#EDF1ED',
  },

  // FACILITY NOTICES
  facilityCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 14,
    marginBottom: 12,
  },
  estateName: {
    color: '#8C9890',
    fontSize: 11.5,
    textAlign: 'right',
    marginBottom: 14,
  },
  noticeItem: {
    backgroundColor: '#FAFBFA',
    borderWidth: 1,
    borderColor: '#D7DFD9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  noticeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noticeTag: {
    backgroundColor: '#FBE3C7',
    color: '#9A5B16',
    fontSize: 10,
    fontWeight: '600',
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  noticeTime: {
    color: '#8D9991',
    fontSize: 10,
  },
  noticeTitle: {
    color: '#28342C',
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 5,
  },
  noticeDescription: {
    color: '#89958D',
    fontSize: 11,
    lineHeight: 16,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginBottom: 10,
  },
  modalText: {
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 6,
  },
});