import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { TenantProfileStackParamList } from '../types/tenant.types';
import { TenantProfileScreen } from '../screens/TenantProfileScreen';
import { TenantAccountSettingsScreen } from '../screens/TenantAccountSettingsScreen';

const Stack = createNativeStackNavigator<TenantProfileStackParamList>();

export function TenantProfileNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={TenantProfileScreen} />
      <Stack.Screen
        name="AccountSettings"
        component={TenantAccountSettingsScreen}
      />
    </Stack.Navigator>
  );
}