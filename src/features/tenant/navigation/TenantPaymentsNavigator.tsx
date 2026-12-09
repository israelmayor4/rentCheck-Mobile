import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { TenantPaymentsStackParamList } from '../types/tenant.types';
import { TenantPaymentsScreen } from '../screens/TenantPaymentsScreen';
import { PaymentObligationDetailScreen } from '../screens/PaymentObligationDetailScreen';
import { UploadPaymentReceiptScreen } from '../screens/UploadPaymentReceiptScreen';
import { ReviewPaymentEvidenceScreen } from '../screens/ReviewPaymentEvidenceScreen';
import { ReceiptSubmittedScreen } from '../screens/ReceiptSubmittedScreen';
import { PaymentReceiptDetailScreen } from '../screens/PaymentReceiptDetailScreen';

const Stack = createNativeStackNavigator<TenantPaymentsStackParamList>();

export function TenantPaymentsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PaymentsHome" component={TenantPaymentsScreen} />
      <Stack.Screen
        name="PaymentObligationDetail"
        component={PaymentObligationDetailScreen}
      />
      <Stack.Screen
        name="UploadPaymentReceipt"
        component={UploadPaymentReceiptScreen}
      />
      <Stack.Screen
        name="ReviewPaymentEvidence"
        component={ReviewPaymentEvidenceScreen}
      />
      <Stack.Screen
        name="ReceiptSubmitted"
        component={ReceiptSubmittedScreen}
      />
      <Stack.Screen
        name="PaymentReceiptDetail"
        component={PaymentReceiptDetailScreen}
      />
    </Stack.Navigator>
  );
}