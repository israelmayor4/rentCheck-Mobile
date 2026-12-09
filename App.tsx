import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { AuthOnboardingNavigator } from './src/features/auth/navigation/AuthOnboardingNavigator';
import { CaretakerOnboardingNavigator } from './src/features/auth/navigation/CaretakerOnboardingNavigator';

SplashScreen.preventAutoHideAsync();

const TextAny = Text as any;
TextAny.defaultProps = TextAny.defaultProps || {};
TextAny.defaultProps.style = [{ fontFamily: 'Inter_400Regular' }, TextAny.defaultProps.style];

const TextInputAny = TextInput as any;
TextInputAny.defaultProps = TextInputAny.defaultProps || {};
TextInputAny.defaultProps.style = [{ fontFamily: 'Inter_400Regular' }, TextInputAny.defaultProps.style];

const AppTheme = {
  ...DefaultTheme,
  fonts: {
    light: { fontFamily: 'Inter_300Light', fontWeight: '300' as const },
    regular: { fontFamily: 'Inter_400Regular', fontWeight: '400' as const },
    medium: { fontFamily: 'Inter_500Medium', fontWeight: '500' as const },
    bold: { fontFamily: 'Inter_600SemiBold', fontWeight: '600' as const },
    heavy: { fontFamily: 'Inter_700Bold', fontWeight: '700' as const },
  },
};

const DASHBOARD_ROUTES = new Set([
  'CaretakerDashboard',
  'CaretakerHome',
  'CaretakerProperties',
  'AssignedPropertiesList',
  'PropertyDetails',
  'NewInspectionReport',
  'TenantDirectory',
  'RequestSubmitted',
  'CaretakerRequests',
  'CaretakerMaintenance',
  'CaretakerMessages',
  'CaretakerProfile',
  'TenantDashboard',
  'TenantHome',
  'TenantPayments',
  'TenantMaintenance',
  'TenantProfile',
  // Nested Tenant stack routes:
  'MaintenanceList',
  'TicketDetail',
  'PaymentsHome',
  'PaymentObligationDetail',
  'UploadPaymentReceipt',
  'ReviewPaymentEvidence',
  'ReceiptSubmitted',
  'PaymentReceiptDetail',
  'ProfileHome',
  'AccountSettings',
]);

export default function App() {
  const [flow, setFlow] = useState<'tenant' | 'caretaker'>('tenant');
  const [currentRouteName, setCurrentRouteName] = useState<string | undefined>();
  const navigationRef = useNavigationContainerRef<any>();

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  const isDashboardActive =
    currentRouteName !== undefined && DASHBOARD_ROUTES.has(currentRouteName);

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <NavigationContainer
          key={flow}
          ref={navigationRef}
          theme={AppTheme}
          onReady={() => {
            setCurrentRouteName(navigationRef.getCurrentRoute()?.name);
          }}
          onStateChange={() => {
            setCurrentRouteName(navigationRef.getCurrentRoute()?.name);
          }}
        >
          <StatusBar style="dark" />
          {flow === 'tenant' ? (
            <AuthOnboardingNavigator />
          ) : (
            <CaretakerOnboardingNavigator />
          )}
        </NavigationContainer>

        {!isDashboardActive && (
          <View style={styles.devSwitcher}>
            <Pressable
              onPress={() => {
                setCurrentRouteName(undefined);
                setFlow('tenant');
              }}
              style={[styles.pill, flow === 'tenant' && styles.pillActive]}
            >
              <Text
                style={[
                  styles.pillText,
                  flow === 'tenant' && styles.pillTextActive,
                ]}
              >
                Tenant
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setCurrentRouteName(undefined);
                setFlow('caretaker');
              }}
              style={[styles.pill, flow === 'caretaker' && styles.pillActive]}
            >
              <Text
                style={[
                  styles.pillText,
                  flow === 'caretaker' && styles.pillTextActive,
                ]}
              >
                Caretaker
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  devSwitcher: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    flexDirection: 'row',
    backgroundColor: 'rgba(17, 24, 39, 0.88)',
    borderRadius: 20,
    padding: 4,
    gap: 4,
    zIndex: 999,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  pillActive: {
    backgroundColor: '#1B6622',
  },
  pillText: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});