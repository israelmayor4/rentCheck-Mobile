import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export function PaymentReceiptDetailScreen({ navigation, route }: any) {
  const {
    payment,
    settlementAccount,
    obligationTitle,
    periodLabel,
    dueDate,
    draft,
  } = route.params;

  const isVerified = payment?.status === 'VERIFIED';
  const landlordName =
    settlementAccount?.account_name || 'your Property Landlord';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.navigate('PaymentsHome')}
        >
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>
        <Text style={styles.headerTitle}>Payments Details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* TOP OBLIGATION SUMMARY */}
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.periodText}>
              {periodLabel || payment.payment_date}
            </Text>
            <View
              style={[
                styles.statusBadge,
                isVerified ? styles.badgeGreen : styles.badgeAmber,
              ]}
            >
              <Ionicons
                name={isVerified ? 'checkmark-circle' : 'time-outline'}
                size={12}
                color={isVerified ? '#20770D' : '#C47A0C'}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: isVerified ? '#20770D' : '#C47A0C' },
                ]}
              >
                {isVerified ? 'Verified' : 'Pending'}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>
            {obligationTitle || 'Tenancy Payment'}
          </Text>

          <View style={styles.divider} />

          <View style={styles.amountRow}>
            <View>
              <Text style={styles.metaLabel}>Amount Due</Text>
              <Text style={styles.amountText}>
                ₦{Number(payment.amount).toLocaleString('en-NG')}
              </Text>
            </View>
            {dueDate && (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>Due Date</Text>
                <Text style={styles.dueText}>{dueDate}</Text>
              </View>
            )}
          </View>
        </View>

        {/* SUBMITTED EVIDENCE TABLE */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Amount Paid</Text>
            <Text style={styles.value}>
              ₦{Number(payment.amount).toLocaleString('en-NG')}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Payment Date</Text>
            <Text style={styles.value}>{payment.payment_date}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Payment Method</Text>
            <Text style={styles.value}>Bank Transfer</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Transaction Reference</Text>
            <Text style={styles.value}>{payment.transaction_ref}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Attached Evidence</Text>
            <Text style={[styles.value, { color: '#20770D' }]}>
              {draft?.receiptFileName ||
                payment.receipt_number ||
                `${payment.transaction_ref}.pdf`}
            </Text>
          </View>
        </View>

        {/* STATUS FOOTER BANNER */}
        <View
          style={[
            styles.footerBanner,
            isVerified ? styles.footerGreen : styles.footerAmber,
          ]}
        >
          <Ionicons
            name={isVerified ? 'shield-checkmark' : 'time-outline'}
            size={16}
            color={isVerified ? '#20770D' : '#C47A0C'}
          />
          <Text
            style={[
              styles.footerText,
              { color: isVerified ? '#14532D' : '#92400E' },
            ]}
          >
            {isVerified
              ? `Verified receipt issued (${payment.receipt_number || payment.transaction_ref}).`
              : `Awaiting verification from ${landlordName}. You will be notified once approved.`}
          </Text>
        </View>
      </ScrollView>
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
  scrollContent: { padding: 16, paddingBottom: 110 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 16,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  periodText: { fontSize: 11.5, color: '#75857C' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeAmber: { backgroundColor: '#FFE7B7' },
  badgeGreen: { backgroundColor: '#D1FAE5' },
  statusText: { fontSize: 11, fontWeight: '600' },
  title: { fontSize: 16.5, fontWeight: '700', color: '#17251F' },
  divider: { height: 1, backgroundColor: '#EDF1ED', marginVertical: 10 },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  metaLabel: { fontSize: 11, color: '#75857C', marginBottom: 3 },
  amountText: { fontSize: 22, fontWeight: '800', color: '#17251F' },
  dueText: { fontSize: 13, fontWeight: '700', color: '#17251F' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: { fontSize: 12, color: '#75857C' },
  value: { fontSize: 12.5, fontWeight: '700', color: '#17251F' },
  footerBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerAmber: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  footerGreen: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  footerText: { fontSize: 11.5, lineHeight: 16, flex: 1 },
});