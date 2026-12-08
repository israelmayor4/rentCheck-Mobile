import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TenantHomeScreen from './src/(tenant)/homescreen';
import RentPaymentDetailsScreen from './src/(tenant)/RentPaymentDetailsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="TenantHome"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen
            name="TenantHome"
            component={TenantHomeScreen}
          />

          <Stack.Screen
            name="RentPaymentDetails"
            component={RentPaymentDetailsScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}