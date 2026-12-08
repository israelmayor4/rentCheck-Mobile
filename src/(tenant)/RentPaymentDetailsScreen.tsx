
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  darkGreen: '#064B3E',
  green: '#20770D',
  brightGreen: '#00FF35',
  page: '#F0FFF2',
  white: '#FFFFFF',
  text: '#17251F',
  muted: '#87948B',
  border: '#DDE5DE',
};

function Header({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Ionicons name="chevron-back" size={19} color="#25352C" />
      </Pressable>

      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>Rent & Payment Details</Text>
        <Text style={styles.headerSubtitle}>
          2026 Tenancy Financial Ledger
        </Text>
      </View>
    </View>
  );
}

function CycleStatusCard() {
  return (
    <View style={styles.statusCard}>
      <View style={styles.statusTop}>
        <Text style={styles.statusLabel}>CURRENT CYCLE STATUS</Text>

        <View style={styles.paidBadge}>
          <View style={styles.paidDot} />
          <Text style={styles.paidText}>Paid</Text>
        </View>
      </View>

      <Text style={styles.obligationLabel}>
        Total 2026 Obligation Settled
      </Text>

      <Text style={styles.totalAmount}>₦2,850,000</Text>

      <View style={styles.statusDivider} />

      <View style={styles.renewalRow}>
        <Text style={styles.renewalLabel}>Next Renewal Date</Text>
        <Text style={styles.renewalDate}>31 Dec 2026 (39 days)</Text>
      </View>
    </View>
  );
}

function BreakdownRow({
  title,
  period,
  amount,
  status,
}: {
  title: string;
  period?: string;
  amount: string;
  status?: string;
}) {
  return (
    <View style={styles.breakdownRow}>
      <View style={styles.breakdownInfo}>
        <Text style={styles.breakdownTitle}>{title}</Text>
        {period ? (
          <Text style={styles.breakdownPeriod}>{period}</Text>
        ) : null}
      </View>

      <View style={styles.breakdownAmountContainer}>
        <Text style={styles.breakdownAmount}>{amount}</Text>
        {status ? (
          <Text style={styles.breakdownStatus}>{status}</Text>
        ) : null}
      </View>
    </View>
  );
}

function RentBreakdown() {
  return (
    <View style={styles.breakdownCard}>
      <Text style={styles.breakdownHeading}>
        2026 Rent & Charge Breakdown
      </Text>

      <BreakdownRow
        title="Annual Rent"
        period="01 Jan 2026 - 31 Dec 2026"
        amount="₦2,500,000"
        status="PAID"
      />

      <View style={styles.separator} />

      <BreakdownRow
        title="Annual Estate Service Charge"
        period="Security, Waste, Access & Facility Power"
        amount="₦350,000"
        status="PAID"
      />

      <View style={styles.separator} />

      <BreakdownRow
        title="Caution Deposit (Escrow)"
        period="Refundable upon Lease Exit Inspection"
        amount="₦2,850,000"
        status="HELD"
      />
    </View>
  );
}

function BottomNavigation() {
  const items = [
    { label: 'Home', icon: 'home-outline', active: false },
    { label: 'Payments', icon: 'card-outline', active: true },
    { label: 'Maintenance', icon: 'build-outline', active: false },
    { label: 'Profile', icon: 'person-outline', active: false },
  ] as const;

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <Pressable key={item.label} style={styles.navItem}>
          <Ionicons
            name={item.icon}
            size={21}
            color={item.active ? COLORS.brightGreen : '#A7BDB2'}
          />

          <Text
            style={[
              styles.navLabel,
              item.active && styles.activeNavLabel,
            ]}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function RentPaymentDetailsScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.container}>
        <Header onBack={() => navigation.goBack()} />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <CycleStatusCard />

          <RentBreakdown />

          <Pressable style={styles.submitButton}>
            <Ionicons
              name="cloud-upload-outline"
              size={17}
              color="#FFFFFF"
            />
            <Text style={styles.submitButtonText}>
              Submit New Payment Proof
            </Text>
          </Pressable>
        </ScrollView>

        <View style={styles.navWrapper}>
          <BottomNavigation />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  container: {
    flex: 1,
  },

  // HEADER
  header: {
    height: 66,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E3EAE4',
  },
  backButton: {
    width: 22,
    height: 22,
    borderRadius: 5,
    backgroundColor: '#E9EFEB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: '#1A251E',
    fontSize: 12,
    fontWeight: '600',
  },
  headerSubtitle: {
    color: '#89958D',
    fontSize: 9,
    marginTop: 3,
  },

  // CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 20,
  },

  // CURRENT CYCLE
  statusCard: {
    backgroundColor: COLORS.darkGreen,
    borderRadius: 10,
    padding: 13,
    marginBottom: 10,
  },
  statusTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  statusLabel: {
    color: '#A8C2B7',
    fontSize: 8,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#20770D',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 15,
  },
  paidDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: '#00FF72',
  },
  paidText: {
    color: '#00FF72',
    fontSize: 8,
  },
  obligationLabel: {
    color: '#C3D4CB',
    fontSize: 8,
    marginBottom: 3,
  },
  totalAmount: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '700',
    marginBottom: 7,
  },
  statusDivider: {
    height: 1,
    backgroundColor: '#FFFFFF35',
    marginBottom: 7,
  },
  renewalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  renewalLabel: {
    color: '#A8C2B7',
    fontSize: 8,
  },
  renewalDate: {
    color: '#00FF35',
    fontSize: 8,
    fontWeight: '600',
  },

  // BREAKDOWN
  breakdownCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    marginBottom: 10,
  },
  breakdownHeading: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
  },
  breakdownInfo: {
    flex: 1,
    paddingRight: 8,
  },
  breakdownTitle: {
    color: '#27332B',
    fontSize: 8,
    fontWeight: '500',
    marginBottom: 4,
  },
  breakdownPeriod: {
    color: '#98A39B',
    fontSize: 7,
  },
  breakdownAmountContainer: {
    alignItems: 'flex-end',
  },
  breakdownAmount: {
    color: '#1A251E',
    fontSize: 8,
    fontWeight: '600',
    marginBottom: 4,
  },
  breakdownStatus: {
    color: COLORS.green,
    fontSize: 7,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    backgroundColor: '#EDF1ED',
  },

  // SUBMIT BUTTON
  submitButton: {
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '600',
  },

  // BOTTOM NAVIGATION
  navWrapper: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingTop: 7,
    paddingBottom: 5,
    borderTopWidth: 1,
    borderTopColor: '#E3EAE4',
  },
  bottomNav: {
    height: 64,
    backgroundColor: COLORS.darkGreen,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navLabel: {
    color: '#A7BDB2',
    fontSize: 8,
  },
  activeNavLabel: {
    color: COLORS.brightGreen,
  },
});
