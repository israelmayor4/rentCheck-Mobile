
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

// HEADER
function Header() {
  return (
    <View style={styles.header}>
      <View style={styles.greetingRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>C</Text>
        </View>

        <View style={styles.greetingText}>
          <Text style={styles.greeting}>Good evening,</Text>
          <Text style={styles.name}>Chinedu!</Text>
        </View>

        <Pressable style={styles.bell}>
          <Ionicons
            name="notifications-outline"
            size={23}
            color="#FFFFFF"
          />
          <View style={styles.bellDot} />
        </Pressable>
      </View>

      {/* ACTIVE TENANCY CARD */}
      <View style={styles.tenancyCard}>
        <View style={styles.tenancyTop}>
          <View style={styles.activeBadge}>
            <Text style={styles.activeText}>Active Tenancy</Text>
          </View>

          <Text style={styles.tenancyId}>ID: TNT-2026-04B</Text>
        </View>

        <Text style={styles.propertyName}>
          Flat B (2nd Floor) Sapphire Court Apartments
        </Text>

        <View style={styles.addressRow}>
          <Ionicons
            name="location-sharp"
            size={15}
            color={COLORS.brightGreen}
          />
          <Text style={styles.address}>
            14 Admiralty Way, Lekki Phase 1, Lagos
          </Text>
        </View>

        <View style={styles.leaseLabels}>
          <Text style={styles.leaseLabel}>
            Lease 01 Jan 2026 - 31 Dec 2026
          </Text>
          <Text style={styles.daysLeft}>39 Days left</Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>

        <View style={styles.tenancyActions}>
          <Pressable style={styles.tenancyButton}>
            <Ionicons
              name="business-outline"
              size={15}
              color={COLORS.brightGreen}
            />
            <Text style={styles.tenancyButtonText}>
              Property Details
            </Text>
          </Pressable>

          <Pressable style={styles.tenancyButton}>
            <Ionicons
              name="documents-outline"
              size={15}
              color={COLORS.brightGreen}
            />
            <Text style={styles.tenancyButtonText}>
              Tenancy Info
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// FINANCIAL SUMMARY
function FinancialSummary({
  onHistoryPress,
}: {
  onHistoryPress: () => void;
}) {
  return (
    <View style={styles.financialCard}>
      <View style={styles.financialHeader}>
        <Text style={styles.eyebrow}>
          RENT & FINANCIAL SUMMARY
        </Text>

        <View style={styles.paidBadge}>
          <Text style={styles.paidText}>● Paid</Text>
        </View>
      </View>

      <View style={styles.amountRow}>
        <View style={styles.amountColumn}>
          <Text style={styles.smallLabel}>Annual Rent (2026)</Text>
          <Text style={styles.amount}>₦2,500,000</Text>
        </View>

        <View style={styles.verticalDivider} />

        <View style={[styles.amountColumn, styles.rightAlign]}>
          <Text style={styles.smallLabel}>Outstanding Balance</Text>
          <Text style={styles.outstanding}>₦0</Text>
        </View>
      </View>

      <View style={styles.dueDate}>
        <Text style={styles.dueLabel}>
          <Ionicons name="calendar-outline" size={11} color="#9AA69E" />
          {'  '}Next Rent Due Date
        </Text>

        <Text style={styles.dueValue}>31 Dec 2026</Text>
      </View>

      <View style={styles.financialActions}>
        <Pressable style={styles.payButton}>
          <Text style={styles.payButtonText}>
            View Rent Breakdown ↗
          </Text>
        </Pressable>

        <Pressable
          style={styles.historyButton}
          onPress={onHistoryPress}
        >
          <Text style={styles.historyText}>History</Text>
        </Pressable>
      </View>
    </View>
  );
}

// LEASE RENEWAL NOTICE
function RenewalNotice() {
  return (
    <Pressable style={styles.renewalCard}>
      <Ionicons
        name="time-outline"
        size={20}
        color="#EF8812"
      />

      <View style={styles.renewalContent}>
        <Text style={styles.renewalTitle}>
          Upcoming 2027 Lease Renewal Notice
        </Text>

        <Text style={styles.renewalDescription}>
          Review renewal terms & early payment options before 31 Dec 2026
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color="#94631A"
      />
    </Pressable>
  );
}

// MAINTENANCE
function MaintenanceSection() {
  return (
    <View style={styles.card}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Active Maintenance</Text>

        <Pressable style={styles.reportButton}>
          <Ionicons name="add" size={16} color={COLORS.green} />
          <Text style={styles.reportText}>Report Issue</Text>
        </Pressable>
      </View>

      <View style={styles.maintenanceItem}>
        <View style={styles.maintenanceTop}>
          <Text style={styles.ticketNumber}>
            # MNT-2026-019 • Plumbing
          </Text>

          <View style={styles.progressBadge}>
            <Ionicons name="ellipse" size={7} color="#EF8812" />
            <Text style={styles.progressBadgeText}>In Progress</Text>
          </View>
        </View>

        <Text style={styles.maintenanceTitle}>
          Kitchen Sink P-Trap Leakage
        </Text>

        <View style={styles.maintenanceBottom}>
          <Text style={styles.updatedText}>
            Updated: 22 Nov 2026, 11:00 AM
          </Text>

          <Pressable>
            <Text style={styles.trackText}>Track →</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// PAYMENT ITEM
type PaymentItemProps = {
  title: string;
  date: string;
  amount: string;
};

function PaymentItem({ title, date, amount }: PaymentItemProps) {
  return (
    <View style={styles.paymentRow}>
      <View style={styles.checkCircle}>
        <Ionicons
          name="checkmark"
          size={17}
          color={COLORS.green}
        />
      </View>

      <View style={styles.paymentDetails}>
        <Text style={styles.paymentTitle}>{title}</Text>
        <Text style={styles.paymentDate}>{date}</Text>
      </View>

      <View style={styles.paymentRight}>
        <Text style={styles.paymentAmount}>{amount}</Text>
        <Text style={styles.receipt}>Receipt →</Text>
      </View>
    </View>
  );
}

// RECENT PAYMENT ACTIVITY
function PaymentActivity() {
  return (
    <View style={styles.card}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>
          Recent Payment Activity
        </Text>

        <Pressable>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      <PaymentItem
        title="Annual Rent Payment (2026 Cycle)"
        date="02 Jan 2026, 10:14 AM"
        amount="₦2,500,000"
      />

      <View style={styles.separator} />

      <PaymentItem
        title="Annual Estate Service Charge (2026)"
        date="02 Jan 2026, 10:19 AM"
        amount="₦350,000"
      />
    </View>
  );
}

// FACILITY NOTICE ITEM
function FacilityNotice({
  title,
  description,
  time,
}: {
  title: string;
  description: string;
  time: string;
}) {
  return (
    <View style={styles.noticeItem}>
      <View style={styles.noticeTop}>
        <Text style={styles.noticeTag}>Facility Notice</Text>
        <Text style={styles.noticeTime}>{time}</Text>
      </View>

      <Text style={styles.noticeTitle}>{title}</Text>

      <Text style={styles.noticeDescription}>
        {description}
      </Text>
    </View>
  );
}

// FACILITY NOTICES
function FacilityNotices() {
  return (
    <View style={styles.facilityCard}>
      <Text style={styles.estateName}>Adeyemi Estate Hol...</Text>

      <FacilityNotice
        title="Backup Generator Routine Maintenance"
        description="EKEDC grid power remains active. Inverter changeover will be seamless during the 2-hour servicing window."
        time="Tomorrow 11:00 AM - 1:00PM"
      />

      <FacilityNotice
        title="New Visitor Access QR Gate System"
        description="Security at Gate A now scans RentCheck visitor passes for faster resident guest clearance."
        time="Tomorrow 11:00 AM - 1:00PM"
      />
    </View>
  );
}

// BOTTOM NAVIGATION
function BottomNavigation() {
  const items = [
    { label: 'Home', icon: 'home-outline', active: true },
    { label: 'Payments', icon: 'card-outline', active: false },
    { label: 'Maintenance', icon: 'build-outline', active: false },
    { label: 'Profile', icon: 'person-outline', active: false },
  ] as const;

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <Pressable key={item.label} style={styles.navItem}>
          <Ionicons
            name={item.icon}
            size={22}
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

// MAIN TENANT HOME SCREEN
export default function TenantHomeScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        barStyle="light-content"
       
      />

      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Header />

          <View style={styles.body}>
            <FinancialSummary
              onHistoryPress={() =>
                navigation.navigate('RentPaymentDetails')
              }
            />

            <RenewalNotice />

            <MaintenanceSection />

            <PaymentActivity />

            <FacilityNotices />
          </View>
        </ScrollView>

        <View style={styles.navWrapper}>
          <BottomNavigation />
        </View>
      </View>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 12,
  },

  // HEADER
  header: {
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 48,
    borderBottomLeftRadius: 42,
    borderBottomRightRadius: 42,
  },

  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: COLORS.brightGreen,
    backgroundColor: '#DCE8DD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },

  greetingText: {
    flex: 1,
  },

  greeting: {
    color: COLORS.white,
    fontSize: 18,
  },

  name: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '700',
  },

  bell: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bellDot: {
    position: 'absolute',
    right: 6,
    top: 5,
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
    borderRadius: 12,
    padding: 14,
  },

  tenancyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },

  activeBadge: {
    backgroundColor: '#FFFFFF24',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  activeText: {
    color: COLORS.brightGreen,
    fontSize: 9,
  },

  tenancyId: {
    color: COLORS.brightGreen,
    fontSize: 9,
  },

  propertyName: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 7,
  },

  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 24,
  },

  address: {
    color: '#D3E2DA',
    fontSize: 9,
  },

  leaseLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },

  leaseLabel: {
    color: '#A4BDB0',
    fontSize: 8,
  },

  daysLeft: {
    color: COLORS.brightGreen,
    fontSize: 8,
  },

  progressTrack: {
    height: 4,
    backgroundColor: '#FFFFFF35',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 18,
  },

  progressFill: {
    width: '88%',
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
    paddingVertical: 9,
    paddingHorizontal: 10,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 5,
  },

  tenancyButtonText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '500',
  },

  // BODY AND OVERLAP
  body: {
    paddingHorizontal: 12,
    marginTop: -26,
  },

  // FINANCIAL SUMMARY
  financialCard: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 14,
  },

  financialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  eyebrow: {
    color: '#75857C',
    fontSize: 8,
    fontWeight: '500',
  },

  paidBadge: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 15,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },

  paidText: {
    color: COLORS.green,
    fontSize: 8,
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
    fontSize: 8,
    marginBottom: 5,
  },

  amount: {
    color: '#101A15',
    fontSize: 16,
    fontWeight: '800',
  },

  outstanding: {
    color: COLORS.green,
    fontSize: 15,
    fontWeight: '800',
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
    paddingVertical: 9,
    paddingHorizontal: 11,
    marginBottom: 12,
  },

  dueLabel: {
    color: '#9AA69E',
    fontSize: 8,
  },

  dueValue: {
    color: '#25332B',
    fontSize: 8,
    fontWeight: '600',
  },

  financialActions: {
    flexDirection: 'row',
    gap: 9,
  },

  payButton: {
    flex: 1.8,
    backgroundColor: COLORS.green,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
  },

  payButtonText: {
    color: COLORS.white,
    fontSize: 9,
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
    fontSize: 9,
  },

  // RENEWAL
  renewalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4C9',
    borderColor: '#F1D985',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },

  renewalContent: {
    flex: 1,
  },

  renewalTitle: {
    color: '#865510',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
  },

  renewalDescription: {
    color: '#9B762E',
    fontSize: 8,
    lineHeight: 12,
  },

  // GENERAL CARDS
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 13,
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
    fontSize: 10,
    fontWeight: '700',
  },

  seeAll: {
    color: COLORS.green,
    fontSize: 9,
    fontWeight: '600',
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
    fontSize: 8,
    fontWeight: '600',
  },

  maintenanceItem: {
    backgroundColor: '#FAFBFA',
    borderWidth: 1,
    borderColor: '#D7DFD9',
    borderRadius: 10,
    padding: 11,
  },

  maintenanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  ticketNumber: {
    color: '#98A39B',
    fontSize: 7,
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
    fontSize: 7,
  },

  maintenanceTitle: {
    color: '#253129',
    fontSize: 9,
    fontWeight: '600',
    marginBottom: 7,
  },

  maintenanceBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  updatedText: {
    color: '#8B978F',
    fontSize: 7,
  },

  trackText: {
    color: COLORS.green,
    fontSize: 8,
    textDecorationLine: 'underline',
  },

  // PAYMENTS
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },

  checkCircle: {
    width: 27,
    height: 27,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#00D65D',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
    backgroundColor: '#F1FFF5',
  },

  paymentDetails: {
    flex: 1,
  },

  paymentTitle: {
    color: '#27332C',
    fontSize: 9,
    fontWeight: '600',
    marginBottom: 5,
  },

  paymentDate: {
    color: '#9AA59D',
    fontSize: 7,
  },

  paymentRight: {
    alignItems: 'flex-end',
  },

  paymentAmount: {
    color: '#17221B',
    fontSize: 9,
    fontWeight: '700',
    marginBottom: 5,
  },

  receipt: {
    color: COLORS.green,
    fontSize: 8,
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
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
  },

  estateName: {
    color: '#8C9890',
    fontSize: 9,
    textAlign: 'right',
    marginBottom: 20,
  },

  noticeItem: {
    backgroundColor: '#FAFBFA',
    borderWidth: 1,
    borderColor: '#D7DFD9',
    borderRadius: 10,
    padding: 11,
    marginBottom: 8,
  },

  noticeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
  },

  noticeTag: {
    backgroundColor: '#FBE3C7',
    color: '#9A5B16',
    fontSize: 7,
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  noticeTime: {
    color: '#8D9991',
    fontSize: 7,
  },

  noticeTitle: {
    color: '#28342C',
    fontSize: 9,
    fontWeight: '600',
    marginBottom: 5,
  },

  noticeDescription: {
    color: '#89958D',
    fontSize: 8,
    lineHeight: 12,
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
