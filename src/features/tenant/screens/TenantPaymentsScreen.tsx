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
  fetchTenantPaymentsLedger,
} from '../services/tenant.service';
import type {
  PaymentObligationItem,
  SettlementAccountItem,
  TenantDashboardData,
  TenantPaymentItem,
} from '../types/tenant.types';

function formatNaira(value: number | string): string {
  const num = Number(value || 0);
  return `₦${num.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return String(iso);
  return dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function categoryLabel(cat: string): string {
  switch (cat) {
    case 'rent':
      return 'Annual Base Rent';
    case 'service_charge':
      return 'Annual Estate Service Charge';
    case 'q4_levy':
      return 'Generator Diesel Levy (Q4)';
    case 'caution_deposit':
      return 'Caution Deposit (Escrow)';
    default:
      return cat;
  }
}

export function TenantPaymentsScreen({ navigation }: any) {
  const [dashboard, setDashboard] = useState<TenantDashboardData | null>(null);
  const [payments, setPayments] = useState<TenantPaymentItem[]>([]);
  const [accounts, setAccounts] = useState<SettlementAccountItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [dash, ledger] = await Promise.all([
        fetchTenantDashboardData(),
        fetchTenantPaymentsLedger(),
      ]);
      setDashboard(dash);
      setPayments(ledger.payments);
      setAccounts(ledger.settlementAccounts);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAll(false);
    }, [loadAll]),
  );

  const primaryAccount = accounts[0] ?? null;
  const tenancy = dashboard?.tenancy ?? null;

  const annualRent = Number(tenancy?.rent_amount ?? 0);
  const serviceCharge = Number(tenancy?.service_charge ?? 0);
  const cautionDeposit = Number(tenancy?.caution_deposit ?? 0);
  const totalCycleObligation = annualRent + serviceCharge;

  const obligations: PaymentObligationItem[] = useMemo(() => {
    const year = tenancy?.start_date
      ? String(tenancy.start_date).slice(0, 4)
      : String(new Date().getFullYear());

    const items: PaymentObligationItem[] = [];

    if (dashboard?.schedules?.length) {
      dashboard.schedules.forEach((s, idx) => {
        const due = Number(s.total_due ?? 0);
        const paid = Number(s.amount_paid ?? 0);
        const hasPending = payments.some(
          (p) => p.category === s.item_type && p.status === 'PENDING_VERIFICATION',
        );
        items.push({
          id: `sched-${s.id}`,
          refCode: `PAY-${year}-${String(idx + 1).padStart(3, '0')}`,
          periodLabel: s.billing_cycle || `${year} Tenancy Cycle`,
          title: categoryLabel(s.item_type),
          category: s.item_type,
          amountDue: Math.max(0, due - paid) || due,
          dueDate: s.due_date,
          status:
            paid >= due && due > 0
              ? 'paid'
              : hasPending
                ? 'pending'
                : 'not_submitted',
        });
      });
    }

    // Include Q4 / additional levy obligation if not already in schedules
    const hasLevy = items.some((i) => i.category === 'q4_levy');
    if (!hasLevy) {
      const levyPayment = payments.find((p) => p.category === 'q4_levy');
      items.push({
        id: 'levy-q4',
        refCode: `PAY-${year}-004`,
        periodLabel: `Oct ${year} – Dec ${year}`,
        title: 'Generator Diesel Levy (Q4)',
        category: 'q4_levy',
        amountDue: 85000,
        dueDate: `${year}-12-10`,
        status:
          levyPayment?.status === 'VERIFIED'
            ? 'paid'
            : levyPayment?.status === 'PENDING_VERIFICATION'
              ? 'pending'
              : 'not_submitted',
      });
    }

    return items;
  }, [tenancy, dashboard?.schedules, payments]);

  const defaultObligation =
    obligations.find((o) => o.status !== 'paid') || obligations[0];

  const cycleYear = tenancy?.start_date
    ? String(tenancy.start_date).slice(0, 4)
    : String(new Date().getFullYear());

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* HEADER */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.navigate('TenantHome')}
        >
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Rent & Payment Details</Text>
          <Text style={styles.headerSubtitle}>
            {cycleYear} Tenancy Financial Ledger
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#20770D" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadAll(true)}
              tintColor="#20770D"
            />
          }
        >
          {/* HERO CYCLE STATUS CARD */}
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <Text style={styles.heroEyebrow}>CURRENT CYCLE STATUS</Text>
              <View style={styles.paidPill}>
                <View style={styles.paidDot} />
                <Text style={styles.paidPillText}>
                  {dashboard?.isFullyPaid ? 'Paid' : 'Active'}
                </Text>
              </View>
            </View>

            <Text style={styles.heroSubLabel}>Total {cycleYear} Obligation Settled</Text>
            <Text style={styles.heroAmount}>
              {formatNaira(totalCycleObligation)}
            </Text>

            <View style={styles.heroDivider} />

            <View style={styles.heroBottomRow}>
              <Text style={styles.heroRenewalLabel}>Next Renewal Date</Text>
              <Text style={styles.heroRenewalDate}>
                {formatDate(tenancy?.end_date)} ({dashboard?.daysLeft ?? 0} days)
              </Text>
            </View>
          </View>

          {/* RENT & CHARGE BREAKDOWN */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {cycleYear} Rent & Charge Breakdown
            </Text>

            <View style={styles.breakdownRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>Annual Base Rent</Text>
                <Text style={styles.itemSub}>
                  {formatDate(tenancy?.start_date)} – {formatDate(tenancy?.end_date)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.itemAmount}>{formatNaira(annualRent)}</Text>
                <Text style={styles.tagGreen}>PAID</Text>
              </View>
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.breakdownRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>Annual Estate Service Charge</Text>
                <Text style={styles.itemSub}>
                  Security, Water, Waste & Common Power
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.itemAmount}>{formatNaira(serviceCharge)}</Text>
                <Text style={styles.tagGreen}>PAID</Text>
              </View>
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.breakdownRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>Caution Deposit (Escrow)</Text>
                <Text style={styles.itemSub}>
                  Refundable Upon Lease Exit Inspection
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.itemAmount}>
                  {formatNaira(cautionDeposit)}
                </Text>
                <Text style={styles.tagMuted}>HELD</Text>
              </View>
            </View>
          </View>

          {/* SUBMIT NEW PAYMENT PROOF CTA */}
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              navigation.navigate('PaymentObligationDetail', {
                obligation: defaultObligation,
                settlementAccount: primaryAccount,
              })
            }
          >
            <Ionicons name="receipt-outline" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Submit New Payment Proof</Text>
          </Pressable>

          {/* OBLIGATIONS & RECENT SUBMISSIONS */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Obligations & Payment Submissions</Text>

            {obligations.map((ob, idx) => (
              <React.Fragment key={ob.id}>
                {idx > 0 && <View style={styles.rowDivider} />}
                <Pressable
                  style={styles.obligationRow}
                  onPress={() =>
                    navigation.navigate('PaymentObligationDetail', {
                      obligation: ob,
                      settlementAccount: primaryAccount,
                    })
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{ob.title}</Text>
                    <Text style={styles.itemSub}>
                      {ob.refCode} • Due {formatDate(ob.dueDate)}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.itemAmount}>
                      {formatNaira(ob.amountDue)}
                    </Text>
                    <Text
                      style={
                        ob.status === 'paid'
                          ? styles.tagGreen
                          : ob.status === 'pending'
                            ? styles.tagAmber
                            : styles.tagMuted
                      }
                    >
                      {ob.status === 'paid'
                        ? 'PAID'
                        : ob.status === 'pending'
                          ? 'PENDING'
                          : 'SUBMIT PROOF →'}
                    </Text>
                  </View>
                </Pressable>
              </React.Fragment>
            ))}

            {payments.map((pay) => (
              <React.Fragment key={pay.id}>
                <View style={styles.rowDivider} />
                <Pressable
                  style={styles.obligationRow}
                  onPress={() =>
                    navigation.navigate('PaymentReceiptDetail', {
                      payment: pay,
                      settlementAccount: primaryAccount,
                      obligationTitle: categoryLabel(pay.category),
                    })
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>
                      {categoryLabel(pay.category)}
                    </Text>
                    <Text style={styles.itemSub}>
                      Ref: {pay.transaction_ref} • {formatDate(pay.payment_date)}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.itemAmount}>
                      {formatNaira(pay.amount)}
                    </Text>
                    <Text
                      style={
                        pay.status === 'VERIFIED'
                          ? styles.tagGreen
                          : styles.tagAmber
                      }
                    >
                      {pay.status === 'VERIFIED' ? 'VERIFIED' : 'PENDING'}
                    </Text>
                  </View>
                </Pressable>
              </React.Fragment>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0FFF2' },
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
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#17251F' },
  headerSubtitle: { fontSize: 11.5, color: '#75857C', marginTop: 1 },
  loaderBox: { paddingVertical: 48, alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 110 },
  heroCard: {
    backgroundColor: '#064B3E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroEyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#A7F3D0',
    letterSpacing: 0.6,
  },
  paidPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  paidDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#34D399' },
  paidPillText: { color: '#6EE7B7', fontSize: 11, fontWeight: '700' },
  heroSubLabel: { fontSize: 11, color: '#D1FAE5', marginBottom: 4 },
  heroAmount: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginVertical: 12,
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroRenewalLabel: { fontSize: 11.5, color: '#D1FAE5' },
  heroRenewalDate: { fontSize: 12, fontWeight: '700', color: '#6EE7B7' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 15,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#17251F',
    marginBottom: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  obligationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemTitle: { fontSize: 13, fontWeight: '700', color: '#17251F' },
  itemSub: { fontSize: 11, color: '#75857C', marginTop: 2 },
  itemAmount: { fontSize: 13.5, fontWeight: '700', color: '#17251F' },
  tagGreen: { fontSize: 10, fontWeight: '700', color: '#20770D', marginTop: 2 },
  tagAmber: { fontSize: 10, fontWeight: '700', color: '#C47A0C', marginTop: 2 },
  tagMuted: { fontSize: 10, fontWeight: '700', color: '#75857C', marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: '#EDF1ED', marginVertical: 10 },
  primaryBtn: {
    backgroundColor: '#20770D',
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});