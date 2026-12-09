import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { initiateTenantPaymentProof } from '../services/tenant.service';

export function ReviewPaymentEvidenceScreen({ navigation, route }: any) {
  const { obligation, settlementAccount, draft } = route.params;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await initiateTenantPaymentProof({
        amount: Number(draft.amountPaid),
        category: obligation.category || 'rent',
        channel: 'paystack_transfer',
      });
      navigation.navigate('ReceiptSubmitted', {
        payment: {
          ...res.payment,
          transaction_ref: draft.transactionRef || res.payment.transaction_ref,
          payment_date: draft.paymentDate,
        },
        obligation,
        settlementAccount: res.settlementAccount || settlementAccount,
        draft,
      });
    } catch (err: any) {
      setError(err?.message || 'Could not submit payment proof.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Review Payment Evidence</Text>
          <Text style={styles.headerSubtitle}>
            Confirm Accuracy before submitting to landlord
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Amount Paid</Text>
            <Text style={styles.value}>
              ₦{Number(draft.amountPaid).toLocaleString('en-NG')}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Payment Date</Text>
            <Text style={styles.value}>{draft.paymentDate}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Payment Method</Text>
            <Text style={styles.value}>Bank Transfer</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Transaction Reference</Text>
            <Text style={styles.value}>{draft.transactionRef}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Attached Evidence</Text>
            <Text style={[styles.value, { color: '#20770D' }]}>
              {draft.receiptFileName}
            </Text>
          </View>
        </View>

        <View style={styles.warningBox}>
          <Ionicons name="alert-circle-outline" size={18} color="#C47A0C" />
          <Text style={styles.warningText}>
            By submitting, you confirm that you have completed this payment
            externally to your landlord's account and the attached receipt is
            authentic.
          </Text>
        </View>

        <Pressable
          style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryBtnText}>
              Submit Proof for Verification
            </Text>
          )}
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
  errorBox: {
    backgroundColor: '#FEF3F2',
    borderColor: '#FECDCA',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { color: '#B42318', fontSize: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 16,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  divider: { height: 1, backgroundColor: '#EDF1ED', marginVertical: 10 },
  label: { fontSize: 12, color: '#75857C' },
  value: { fontSize: 12.5, fontWeight: '700', color: '#17251F' },
  warningBox: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  warningText: { fontSize: 11.5, color: '#92400E', lineHeight: 16, flex: 1 },
  primaryBtn: {
    backgroundColor: '#20770D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});