/**
 * MOB-05: Tenancy Details Screen (RentCheck tenant app)
 *
 * Self-contained: uses ONLY core 'react' and 'react-native'.
 * - No navigation library, no router imports, no icon library, no gradient library.
 * - Navigation is handled through optional callback props, so nothing breaks
 *   if you render this screen on its own.
 *
 * Usage:
 *   import TenancyDetailsScreen from './TenancyDetailsScreen';
 *   <TenancyDetailsScreen onBack={() => router.back()} />
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type TabKey = 'home' | 'payments' | 'maintenance' | 'messages' | 'profile';

export interface LeaseDocumentPreview {
  title: string;
  landlord: string;
  tenant: string;
  premises: string;
  term: string;
  amount: string;
}

export interface TenancyDetails {
  reference: string;
  status: 'Active' | 'Pending' | 'Expired';
  connectedDate: string;
  expirationDate: string;
  tenancyType: string;
  landlordEntry: string;
  baseAnnualRent: string;
  annualServiceCharge: string;
  cautionDeposit: string;
  cautionDepositNote: string;
  agreementFileName: string;
  agreementAddress: string;
  leaseDocument: LeaseDocumentPreview;
}

export interface LeaseClause {
  title: string;
  body: string;
}

export interface TenancyDetailsScreenProps {
  data?: TenancyDetails;
  clauses?: LeaseClause[];
  activeTab?: TabKey;
  showTabBar?: boolean;
  unreadMessages?: number;
  onBack?: () => void;
  onTabPress?: (tab: TabKey) => void;
  onDownloadPdf?: () => void;
}

/* ------------------------------------------------------------------ */
/* Default (sample) data taken from the design                         */
/* ------------------------------------------------------------------ */

const DEFAULT_DATA: TenancyDetails = {
  reference: 'RC-LKI-2026-4B',
  status: 'Active',
  connectedDate: '01 Jan 2026',
  expirationDate: '31 Dec 2026',
  tenancyType: 'Annual Fixed Residential',
  landlordEntry: 'Adeyemi Estate Holding',
  baseAnnualRent: '₦2,500,000',
  annualServiceCharge: '₦350,000',
  cautionDeposit: '₦250,000',
  cautionDepositNote: '(Held)',
  agreementFileName: 'Signed_Tenancy_Agreement_2026.pdf',
  agreementAddress: '14 Admiralty way, Lekki Phase 1, Lagos',
  leaseDocument: {
    title: 'RESIDENTIAL TENANCY AGREEMENT (LAGOS STATE)',
    landlord: 'Chief Babatunde Adeyemi (Adeyemi Estate Holding)',
    tenant: 'Mr. Chinedu Okafor',
    premises:
      'Flat 4B Sapphire Court Apartments, 14 Admiralty way, Lekki Phase 1, Lagos.',
    term: 'one (1) year certain commencing 01 Jan 2026 and expiring 31 Dec 2026 at ₦2,500,000',
    amount: '₦2,500,000',
  },
};

const DEFAULT_CLAUSES: LeaseClause[] = [
  {
    title: '1. Renewal & Notice Period',
    body:
      'Tenant shall indicate renewal intentions at least 30 days prior to 31 Dec 2026 via the RentCheck portal.',
  },
  {
    title: '2. Subletting & Occupancy',
    body:
      'The unit may only be occupied by the tenant and approved household members. Subletting requires prior written consent from the landlord.',
  },
  {
    title: '3. Maintenance & Repairs',
    body:
      'Report faults through the Maintenance tab. Minor wear and tear is handled by the tenant; structural and plumbing repairs are handled by the landlord.',
  },
];

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

const COLORS = {
  bg: '#F0FDF4',
  white: '#FFFFFF',
  text: '#0B1F14',
  textMuted: '#5B6B61',
  border: '#D5E6DA',
  divider: '#E3EDE6',
  backBtn: '#E3EEE6',
  primary: '#1F7A10',
  darkGreen: '#04382C',
  darkGreenAlt: '#06553F',
  brightGreen: '#22E01F',
  activeBg: '#BBF7D0',
  activeText: '#15803D',
  tabInactive: '#5B6B61',
  accordionBg: '#E6ECE8',
  accordionBorder: '#D8E0DA',
  badgeRed: '#EF1B1B',
  overlay: 'rgba(0,0,0,0.35)',
};

const STATUS_BAR_HEIGHT =
  Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 54;

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={styles.fieldValue}>{value}</Text>
  </View>
);

const MoneyRow: React.FC<{
  label: string;
  value: string;
  valueColor?: string;
}> = ({ label, value, valueColor }) => (
  <View style={styles.moneyRow}>
    <Text style={styles.moneyLabel}>{label}</Text>
    <Text style={[styles.moneyValue, valueColor ? { color: valueColor } : null]}>
      {value}
    </Text>
  </View>
);

const TAB_ITEMS: { key: TabKey; label: string; glyph: string }[] = [
  { key: 'home', label: 'Home', glyph: '⌂' },
  { key: 'payments', label: 'Payments', glyph: '▭' },
  { key: 'maintenance', label: 'Maintenance', glyph: '⚒' },
  { key: 'messages', label: 'Messages', glyph: '✉' },
  { key: 'profile', label: 'Profile', glyph: '☻' },
];
const MESSAGES_TAB: TabKey = 'messages';
const BottomTabBar: React.FC<{
  active: TabKey;
  unread: number;
  onPress?: (tab: TabKey) => void;
}> = ({ active, unread, onPress }) => (
  <View style={styles.tabBarWrap} pointerEvents="box-none">
    <View style={styles.tabBar}>
      {TAB_ITEMS.map((item) => {
        const isActive = item.key === active;
        const color = isActive ? COLORS.brightGreen : COLORS.tabInactive;
        return (
          <Pressable
            key={item.key}
            style={styles.tabItem}
            onPress={() => onPress?.(item.key)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
          >
            <View>
              <Text style={[styles.tabGlyph, { color }]}>{item.glyph}</Text>
              {item.key === MESSAGES_TAB && unread > 0 ? (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{unread}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.tabLabel, { color }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

const TenancyDetailsScreen: React.FC<TenancyDetailsScreenProps> = ({
  data = DEFAULT_DATA,
  clauses = DEFAULT_CLAUSES,
  activeTab = 'home',
  showTabBar = true,
  unreadMessages = 1,
  onBack,
  onTabPress,
  onDownloadPdf,
}) => {
  const [openClause, setOpenClause] = useState<number | null>(0);
  const [leaseModalVisible, setLeaseModalVisible] = useState(false);

  const toggleClause = (index: number) =>
    setOpenClause((current) => (current === index ? null : index));

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => onBack?.()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Tenancy Information</Text>
          <Text style={styles.headerSub}>Ref: {data.reference}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: showTabBar ? 130 : 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Agreement card */}
        <View style={styles.card}>
          <View style={styles.agreementTop}>
            <View>
              <Text style={styles.fieldLabel}>Agreement Reference</Text>
              <Text style={styles.agreementRef}>Ref: {data.reference}</Text>
            </View>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>{data.status}</Text>
            </View>
          </View>

          <View style={styles.hr} />

          <View style={styles.grid}>
            <Field label="Connected Date" value={data.connectedDate} />
            <Field label="Expiration Date" value={data.expirationDate} />
            <Field label="Tenancy Type" value={data.tenancyType} />
            <Field label="Landlord Entry" value={data.landlordEntry} />
          </View>
        </View>

        {/* Financial terms */}
        <View style={[styles.card, styles.financialCard]}>
          <Text style={styles.cardTitle}>Approved Tenancy Financial Terms</Text>
          <MoneyRow label="Base Annual Rent" value={data.baseAnnualRent} />
          <MoneyRow label="Annual Service Charge" value={data.annualServiceCharge} />
          <MoneyRow
            label="Refundable Caution Deposit"
            value={`${data.cautionDeposit} ${data.cautionDepositNote}`}
            valueColor={COLORS.primary}
          />
        </View>

        {/* Signed agreement banner */}
        <View style={styles.docBanner}>
          <View style={styles.docIconWrap}>
            <View style={styles.docIcon}>
              <View style={styles.docLine} />
              <View style={styles.docLine} />
            </View>
          </View>
          <View style={styles.docTextWrap}>
            <Text style={styles.docName} numberOfLines={1}>
              {data.agreementFileName}
            </Text>
            <Text style={styles.docAddress} numberOfLines={1}>
              {data.agreementAddress}
            </Text>
          </View>
          <Pressable
            style={styles.viewPdfBtn}
            onPress={() => setLeaseModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="View lease PDF"
          >
            <Text style={styles.viewPdfText}>View PDF</Text>
          </Pressable>
        </View>

        {/* Key clauses */}
        <View style={[styles.card, styles.clauseCard]}>
          <Text style={styles.cardTitle}>Key Lease Clause & House Rules</Text>

          {clauses.map((clause, index) => {
            const isOpen = openClause === index;
            return (
              <View key={clause.title} style={styles.clauseWrap}>
                <Pressable
                  style={[styles.clauseHeader, isOpen && styles.clauseHeaderOpen]}
                  onPress={() => toggleClause(index)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                >
                  <Text style={styles.clauseTitle}>{clause.title}</Text>
                  <Text style={styles.chevron}>{isOpen ? '⌃' : '⌄'}</Text>
                </Pressable>
                {isOpen ? (
                  <View style={styles.clauseBody}>
                    <Text style={styles.clauseBodyText}>{clause.body}</Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {showTabBar ? (
        <BottomTabBar
          active={activeTab}
          unread={unreadMessages}
          onPress={onTabPress}
        />
      ) : null}

      {/* Executed lease document modal */}
      <Modal
        visible={leaseModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLeaseModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setLeaseModalVisible(false)}
        >
          {/* Inner Pressable stops taps on the card from closing the modal */}
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Executed Lease Document</Text>

            <View style={styles.preview}>
              <Text style={styles.previewHeading}>{data.leaseDocument.title}</Text>
              <Text style={styles.previewLine}>
                <Text style={styles.previewBold}>LANDLORD: </Text>
                {data.leaseDocument.landlord}
              </Text>
              <Text style={styles.previewLine}>
                <Text style={styles.previewBold}>TENANT: </Text>
                {data.leaseDocument.tenant}
              </Text>
              <Text style={styles.previewLine}>
                <Text style={styles.previewBold}>PREMISES: </Text>
                {data.leaseDocument.premises}
              </Text>
              <Text style={styles.previewLine}>
                <Text style={styles.previewBold}>TERM: </Text>
                {data.leaseDocument.term}
              </Text>
              <Text style={styles.previewLine}>
                <Text style={styles.previewBold}>AMOUNT: </Text>
                {data.leaseDocument.amount}
              </Text>
            </View>

            <Pressable
              style={styles.downloadBtn}
              onPress={() => onDownloadPdf?.()}
              accessibilityRole="button"
            >
              <Text style={styles.downloadText}>⇧  Download Executed PDF</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default TenancyDetailsScreen;

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: STATUS_BAR_HEIGHT + 12,
    paddingBottom: 14,
    paddingHorizontal: 20,
    backgroundColor: COLORS.bg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.backBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backGlyph: {
    fontSize: 28,
    lineHeight: 30,
    color: COLORS.text,
    marginTop: -2,
  },
  headerTextWrap: {
    marginLeft: 14,
  },
  headerTitle: {
    fontSize: 20,
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  /* Scroll */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },

  /* Cards */
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 6,
  },

  /* Agreement card */
  agreementTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  agreementRef: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.activeBg,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#16C216',
    marginRight: 5,
  },
  statusText: {
    fontSize: 10,
    color: COLORS.activeText,
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.divider,
    marginVertical: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  field: {
    width: '50%',
    marginBottom: 14,
    paddingRight: 8,
  },
  fieldLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  fieldValue: {
    fontSize: 13,
    color: COLORS.text,
    marginTop: 4,
  },

  /* Financial card */
  financialCard: {
    paddingBottom: 12,
  },
  moneyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
  },
  moneyLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  moneyValue: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },

  /* Signed agreement banner */
  docBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkGreen,
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  docIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(34,224,31,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIcon: {
    width: 16,
    height: 20,
    borderWidth: 1.5,
    borderColor: COLORS.brightGreen,
    borderRadius: 2,
    paddingTop: 5,
    paddingHorizontal: 2,
  },
  docLine: {
    height: 1.5,
    backgroundColor: COLORS.brightGreen,
    marginBottom: 3,
  },
  docTextWrap: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  docName: {
    fontSize: 13,
    color: COLORS.white,
  },
  docAddress: {
    fontSize: 10,
    color: '#CFE8D9',
    marginTop: 3,
  },
  viewPdfBtn: {
    backgroundColor: '#1F8A2A',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  viewPdfText: {
    fontSize: 11,
    color: '#8CFF8C',
  },

  /* Clauses */
  clauseCard: {
    paddingBottom: 6,
  },
  clauseWrap: {
    marginTop: 10,
  },
  clauseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.accordionBg,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  clauseHeaderOpen: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  clauseTitle: {
    fontSize: 11,
    color: COLORS.text,
  },
  chevron: {
    fontSize: 16,
    color: COLORS.text,
  },
  clauseBody: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: COLORS.accordionBorder,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  clauseBodyText: {
    fontSize: 10,
    lineHeight: 15,
    color: COLORS.textMuted,
  },

  /* Bottom tab bar */
  tabBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    paddingTop: 10,
    backgroundColor: COLORS.bg,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkGreenAlt,
    borderRadius: 10,
    paddingVertical: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabGlyph: {
    fontSize: 22,
    lineHeight: 26,
    textAlign: 'center',
  },
  tabLabel: {
    fontSize: 9,
    marginTop: 3,
  },
  tabBadge: {
    position: 'absolute',
    top: -2,
    right: -8,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.badgeRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '700',
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 18,
  },
  modalTitle: {
    fontSize: 13,
    color: COLORS.primary,
    marginBottom: 12,
  },
  preview: {
    backgroundColor: COLORS.accordionBg,
    borderWidth: 1,
    borderColor: '#C7D3CB',
    borderRadius: 8,
    padding: 14,
  },
  previewHeading: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  previewLine: {
    fontSize: 9,
    lineHeight: 13,
    color: COLORS.text,
    marginBottom: 8,
  },
  previewBold: {
    fontWeight: '700',
  },
  downloadBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 14,
  },
  downloadText: {
    color: COLORS.white,
    fontSize: 13,
  },
});
