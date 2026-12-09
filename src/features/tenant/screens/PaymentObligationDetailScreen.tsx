import React, { useState } from 'react';
import {
  Clipboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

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

export function PaymentObligationDetailScreen({ navigation, route }: any) {
  const { obligation, settlementAccount } = route.params;
  const [copied, setCopied] = useState(false);

  const bankName = settlementAccount?.bank_name || 'Zenith Bank';
  const accountNumber = settlementAccount?.account_number || '1014829305';
  const accountName =
    settlementAccount?.account_name || 'Property Settlement Account';

  const handleCopy = () => {
    Clipboard.setString(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Payments Obligation Details</Text>
          <Text style={styles.headerSubtitle}>{obligation.refCode}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* OBLIGATION CARD */}
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.periodText}>{obligation.periodLabel}</Text>
            <View style={styles.grayBadge}>
              <Ionicons name="ellipse-outline" size={11} color="#6B7280" />
              <Text style={styles.grayBadgeText}>
                {obligation.status === 'paid'
                  ? 'Paid'
                  : obligation.status === 'pending'
                    ? 'Pending'
                    : 'Not Submitted'}
              </Text>
            </View>
          </View>

          <Text style={styles.obligationTitle}>{obligation.title}</Text>

          <View style={styles.divider} />

          <View style={styles.amountRow}>
            <View>
              <Text style={styles.metaLabel}>Amount Due</Text>
              <Text style={styles.amountText}>
                {formatNaira(obligation.amountDue)}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.metaLabel}>Due Date</Text>
              <Text style={styles.dueDateText}>
                {formatDate(obligation.dueDate)}
              </Text>
            </View>
          </View>
        </View>

        {/* LANDLORD PAYMENT INSTRUCTIONS */}
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.sectionTitle}>Landlord Payment Instructions</Text>
            <View style={styles.transferBadge}>
              <Text style={styles.transferBadgeText}>External Transfer Only</Text>
            </View>
          </View>

          <View style={styles.bankBox}>
            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Bank Name</Text>
              <Text style={styles.bankValue}>{bankName}</Text>
            </View>

            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Account Number</Text>
              <Pressable style={styles.copyRow} onPress={handleCopy}>
                <Ionicons
                  name={copied ? 'checkmark-circle' : 'copy-outline'}
                  size={15}
                  color="#064B3E"
                />
                <Text style={styles.bankValue}>{accountNumber}</Text>
              </Pressable>
            </View>

            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Account Name</Text>
              <Text style={styles.bankValue}>{accountName}</Text>
            </View>
          </View>

          <Text style={styles.helperNote}>
            Complete your transfer externally via your bank app or branch, then
            upload your payment receipt below for landlord verification.
          </Text>
        </View>

        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('UploadPaymentReceipt', {
              obligation,
              settlementAccount,
            })
          }
        >
          <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>Upload Payment Proof</Text>
        </Pressable>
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
  headerSubtitle: { fontSize: 11.5, color: '#75857C', marginTop: 1 },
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
    marginBottom: 10,
  },
  periodText: { fontSize: 11.5, color: '#75857C' },
  grayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  grayBadgeText: { fontSize: 11, fontWeight: '600', color: '#4B5563' },
  obligationTitle: { fontSize: 16.5, fontWeight: '700', color: '#17251F' },
  divider: { height: 1, backgroundColor: '#EDF1ED', marginVertical: 12 },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  metaLabel: { fontSize: 11, color: '#75857C', marginBottom: 3 },
  amountText: { fontSize: 22, fontWeight: '800', color: '#17251F' },
  dueDateText: { fontSize: 13, fontWeight: '700', color: '#17251F' },
  sectionTitle: { fontSize: 13.5, fontWeight: '700', color: '#17251F' },
  transferBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  transferBadgeText: { fontSize: 10.5, fontWeight: '600', color: '#4B5563' },
  bankBox: {
    backgroundColor: '#F3F5F4',
    borderRadius: 12,
    padding: 14,
    gap: 12,
    marginBottom: 12,
  },
  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankLabel: { fontSize: 12, color: '#6B7280' },
  bankValue: { fontSize: 12.5, fontWeight: '700', color: '#17251F' },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  helperNote: { fontSize: 11.5, color: '#6B7280', lineHeight: 16 },
  primaryBtn: {
    backgroundColor: '#20770D',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});