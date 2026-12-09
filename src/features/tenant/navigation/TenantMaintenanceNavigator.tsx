import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { TenantMaintenanceStackParamList } from '../types/tenant.types';
import { TenantMaintenanceScreen } from '../screens/TenantMaintenanceScreen';
import { TenantTicketDetailScreen } from '../screens/TenantTicketDetailScreen';

const Stack = createNativeStackNavigator<TenantMaintenanceStackParamList>();

export function TenantMaintenanceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="MaintenanceList"
        component={TenantMaintenanceScreen}
      />
      <Stack.Screen
        name="TicketDetail"
        component={TenantTicketDetailScreen}
      />
    </Stack.Navigator>
  );
}