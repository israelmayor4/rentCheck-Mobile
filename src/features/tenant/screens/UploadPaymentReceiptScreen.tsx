import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';

export function UploadPaymentReceiptScreen({ navigation, route }: any) {
  const { obligation, settlementAccount } = route.params;
  const [amountPaid, setAmountPaid] = useState(String(obligation.amountDue || ''));
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePickReceipt = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (!res.canceled && res.assets?.[0]) {
      setReceiptFileName(res.assets[0].name);
      setReceiptUri(res.assets[0].uri);
      setError(null);
    }
  };

  const handleReview = () => {
    setError(null);
    if (!Number(amountPaid) || Number(amountPaid) <= 0) {
      setError('Please enter a valid Amount Paid.');
      return;
    }
    if (!transactionRef.trim()) {
      setError('Please enter your bank Transaction Reference / Session ID.');
      return;
    }

    navigation.navigate('ReviewPaymentEvidence', {
      obligation,
      settlementAccount,
      draft: {
        amountPaid: amountPaid.trim(),
        paymentDate: paymentDate.trim() || new Date().toISOString().slice(0, 10),
        transactionRef: transactionRef.trim(),
        notes: notes.trim(),
        receiptFileName:
          receiptFileName || `Payment_Receipt_${obligation.refCode}.pdf`,
        receiptUri,
      },
    });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Upload Payment Receipt</Text>
          <Text style={styles.headerSubtitle}>{obligation.title}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.noticeBanner}>
          <Ionicons name="alert-circle-outline" size={18} color="#A7F3D0" />
          <Text style={styles.noticeText}>
            RENTCHECK does not process payments. Complete your bank transfer
            externally first, then upload your bank receipt below.
          </Text>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* UPLOAD BOX */}
        <View style={styles.card}>
          <View style={styles.dashedBox}>
            <Ionicons name="cloud-upload-outline" size={28} color="#4B5563" />
            <Text style={styles.uploadTitle}>
              {receiptFileName || 'Attach Receipt Image or PDF'}
            </Text>
            <Text style={styles.uploadSub}>JPG, PNG, or PDF up to 10MB</Text>
            <Pressable style={styles.selectBtn} onPress={handlePickReceipt}>
              <Text style={styles.selectBtnText}>
                {receiptFileName ? 'Change Receipt' : 'Select Receipt'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* TRANSACTION DETAILS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Transaction Details</Text>

          <Text style={styles.label}>Amount Paid (₦) *</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={amountPaid}
            onChangeText={setAmountPaid}
            placeholder="85000"
          />

          <Text style={styles.label}>Payment Date *</Text>
          <TextInput
            style={[styles.input, { width: 150 }]}
            value={paymentDate}
            onChangeText={setPaymentDate}
            placeholder="YYYY-MM-DD"
          />

          <Text style={styles.label}>Transaction Reference / Session ID *</Text>
          <TextInput
            style={styles.input}
            value={transactionRef}
            onChangeText={setTransactionRef}
            placeholder="e.g., NIP/2026/00129384756"
          />

          <Text style={styles.label}>Supporting Notes (Optional)</Text>
          <TextInput
            style={[styles.input, { minHeight: 74, textAlignVertical: 'top' }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any helpful note for your landlord..."
            multiline
          />
        </View>

        <Pressable style={styles.primaryBtn} onPress={handleReview}>
          <Text style={styles.primaryBtnText}>Review Submission</Text>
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
  noticeBanner: {
    backgroundColor: '#064B3E',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  noticeText: { color: '#FFFFFF', fontSize: 11.5, lineHeight: 16, flex: 1 },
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
    padding: 15,
    marginBottom: 14,
  },
  dashedBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5CE',
    borderRadius: 12,
    backgroundColor: '#F8FAF8',
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  uploadTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#17251F',
    marginTop: 8,
  },
  uploadSub: { fontSize: 11, color: '#75857C', marginTop: 2, marginBottom: 12 },
  selectBtn: {
    backgroundColor: '#064B3E',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },
  selectBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#17251F',
    marginBottom: 6,
  },
  label: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#17251F',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D9E2DB',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#17251F',
    backgroundColor: '#FAFBFA',
  },
  primaryBtn: {
    backgroundColor: '#20770D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});