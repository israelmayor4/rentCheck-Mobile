import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { CaretakerTabParamList } from '../types/caretaker.types';
import { CaretakerDashboardScreen } from '../screens/CaretakerDashboardScreen';
import { CaretakerPropertiesNavigator } from './CaretakerPropertiesNavigator';
import { CaretakerMaintenanceScreen } from '../screens/CaretakerMaintenanceScreen';
import { CaretakerProfileScreen } from '../screens/CaretakerProfileScreen';

const Tab = createBottomTabNavigator<CaretakerTabParamList>();

export const CaretakerTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#22C55E',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIcon: ({ color, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          switch (route.name) {
            case 'CaretakerHome':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'CaretakerProperties':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'CaretakerMaintenance':
              iconName = focused ? 'construct' : 'construct-outline';
              break;
            case 'CaretakerProfile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }

          return (
            <View
              style={[styles.iconPill, focused && styles.iconPillActive]}
            >
              <Ionicons name={iconName} size={20} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="CaretakerHome"
        component={CaretakerDashboardScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="CaretakerProperties"
        component={CaretakerPropertiesNavigator}
        options={({ route }) => {
          const focusedRoute = getFocusedRouteNameFromRoute(route);
          return {
            tabBarLabel: 'Properties',
            tabBarStyle:
              focusedRoute === 'RequestSubmitted'
                ? { display: 'none' }
                : styles.tabBar,
          };
        }}
      />
      <Tab.Screen
        name="CaretakerMaintenance"
        component={CaretakerMaintenanceScreen}
        options={{ tabBarLabel: 'Maintenance' }}
      />
      <Tab.Screen
        name="CaretakerProfile"
        component={CaretakerProfileScreen}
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
    backgroundColor: '#0A3619',
    borderRadius: 20,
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
    backgroundColor: 'rgba(34, 197, 94, 0.22)',
  },
});