import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export function ReceiptSubmittedScreen({ navigation, route }: any) {
  const { payment, obligation, settlementAccount, draft } = route.params;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.clockSquare}>
          <Ionicons name="time-outline" size={28} color="#D97706" />
        </View>

        <View style={styles.pendingPill}>
          <Text style={styles.pendingPillText}>
            Status: Pending (Awaiting landlord verification)
          </Text>
        </View>

        <Text style={styles.title}>Receipt Submitted</Text>
        <Text style={styles.subtitle}>
          Your payment evidence for {obligation.title} (₦
          {Number(draft.amountPaid).toLocaleString('en-NG')}) has been submitted
          for landlord verification.
        </Text>

        <View style={styles.infoCard}>
          <Ionicons name="alert-circle-outline" size={18} color="#6B7280" />
          <Text style={styles.infoText}>
            Uploading a receipt does not automatically mark a payment as
            verified. Your landlord will confirm receipt of funds and approve
            your record.
          </Text>
        </View>

        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('PaymentReceiptDetail', {
              payment,
              settlementAccount,
              obligationTitle: obligation.title,
              periodLabel: obligation.periodLabel,
              dueDate: obligation.dueDate,
              draft,
            })
          }
        >
          <Text style={styles.primaryBtnText}>View Details</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0FFF2' },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  clockSquare: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  pendingPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 14,
  },
  pendingPillText: { fontSize: 11, fontWeight: '600', color: '#B45309' },
  title: { fontSize: 22, fontWeight: '800', color: '#17251F', marginBottom: 8 },
  subtitle: {
    fontSize: 12.5,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  infoCard: {
    backgroundColor: '#F3F5F4',
    borderWidth: 1,
    borderColor: '#E2E8E4',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 22,
  },
  infoText: { fontSize: 11.5, color: '#6B7280', lineHeight: 16, flex: 1 },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#20770D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});