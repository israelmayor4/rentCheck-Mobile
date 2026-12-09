import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { TenantTabParamList } from '../types/tenant.types';
import { TenantHomeScreen } from '../screens/TenantHomeScreen';
import { TenantMaintenanceNavigator } from './TenantMaintenanceNavigator'
import { TenantPaymentsNavigator } from './TenantPaymentsNavigator';

import { TenantProfileNavigator } from './TenantProfileNavigator';

const Tab = createBottomTabNavigator<TenantTabParamList>();

function PlaceholderTabScreen({ title }: { title: string }) {
  return (
    <SafeAreaView style={styles.placeholderWrap}>
      <Text style={styles.placeholderTitle}>{title}</Text>
      <Text style={styles.placeholderSub}>
        Ready to build and connect next.
      </Text>
    </SafeAreaView>
  );
}

const PaymentsPlaceholder = () => <PlaceholderTabScreen title="Tenant Payments" />;
const MaintenancePlaceholder = () => (
  <PlaceholderTabScreen title="Tenant Maintenance" />
);
const ProfilePlaceholder = () => <PlaceholderTabScreen title="Tenant Profile" />;

export const TenantTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#00FF35',
        tabBarInactiveTintColor: '#A7BDB2',
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIcon: ({ color, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          switch (route.name) {
            case 'TenantHome':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'TenantPayments':
              iconName = focused ? 'card' : 'card-outline';
              break;
            case 'TenantMaintenance':
              iconName = focused ? 'construct' : 'construct-outline';
              break;
            case 'TenantProfile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }

          return (
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <Ionicons name={iconName} size={20} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="TenantHome"
        component={TenantHomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="TenantPayments"
        component={TenantPaymentsNavigator}
        options={{ tabBarLabel: 'Payments' }}
      />
      <Tab.Screen
        name="TenantMaintenance"
        component={TenantMaintenanceNavigator}
        options={{ tabBarLabel: 'Maintenance' }}
      />
      <Tab.Screen
        name="TenantProfile"
        component={TenantProfileNavigator}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    height: 70,
    backgroundColor: '#064B3E',
    borderRadius: 18,
    borderTopWidth: 0,
    paddingBottom: 8,
    paddingTop: 6,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  tabItem: {
    borderRadius: 14,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
  },
  iconPillActive: {
    backgroundColor: 'rgba(0, 255, 53, 0.16)',
  },
  placeholderWrap: {
    flex: 1,
    backgroundColor: '#F0FFF2',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#064B3E',
    marginBottom: 6,
  },
  placeholderSub: {
    fontSize: 13,
    color: '#6B7280',
  },
});