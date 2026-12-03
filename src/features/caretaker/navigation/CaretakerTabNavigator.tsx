import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CaretakerTabParamList } from '../types/caretaker.types';
import { CaretakerDashboardScreen } from '../screens/CaretakerDashboardScreen';
import { CaretakerPropertiesNavigator } from './CaretakerPropertiesNavigator';

const Tab = createBottomTabNavigator<CaretakerTabParamList>();

const PlaceholderTabScreen: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.placeholder}>
    <Text style={styles.placeholderTitle}>{title}</Text>
    <Text style={styles.placeholderSub}>Next screen in Caretaker module</Text>
  </View>
);

const RequestsPlaceholder = () => <PlaceholderTabScreen title="Requests" />;
const MessagesPlaceholder = () => <PlaceholderTabScreen title="Messages" />;
const ProfilePlaceholder = () => <PlaceholderTabScreen title="Profile" />;

export const CaretakerTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#22C55E',
        tabBarInactiveTintColor: '#86A394',
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color, focused }) => {
          switch (route.name) {
            case 'CaretakerHome':
              return (
                <Ionicons
                  name={focused ? 'home' : 'home-outline'}
                  size={21}
                  color={color}
                />
              );
            case 'CaretakerProperties':
              return (
                <Ionicons
                  name={focused ? 'business' : 'business-outline'}
                  size={21}
                  color={color}
                />
              );
            case 'CaretakerRequests':
              return (
                <Ionicons
                  name={focused ? 'construct' : 'construct-outline'}
                  size={21}
                  color={color}
                />
              );
            case 'CaretakerMessages':
              return (
                <View style={styles.badgeWrapper}>
                  <Ionicons
                    name={focused ? 'chatbox' : 'chatbox-outline'}
                    size={21}
                    color={color}
                  />
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadBadgeText}>1</Text>
                  </View>
                </View>
              );
            case 'CaretakerProfile':
              return (
                <Ionicons
                  name={focused ? 'person' : 'person-outline'}
                  size={21}
                  color={color}
                />
              );
          }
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
        options={{ tabBarLabel: 'Properties' }}
      />
      <Tab.Screen
        name="CaretakerRequests"
        component={RequestsPlaceholder}
        options={{ tabBarLabel: 'Requests' }}
      />
      <Tab.Screen
        name="CaretakerMessages"
        component={MessagesPlaceholder}
        options={{ tabBarLabel: 'Messages' }}
      />
      <Tab.Screen
        name="CaretakerProfile"
        component={ProfilePlaceholder}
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
    height: 68,
    backgroundColor: '#0A3619',
    borderRadius: 20,
    borderTopWidth: 0,
    paddingBottom: 10,
    paddingTop: 8,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  badgeWrapper: {
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -7,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  unreadBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  placeholder: {
    flex: 1,
    backgroundColor: '#F3FAF4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  placeholderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  placeholderSub: {
    fontSize: 13,
    color: '#6B7280',
  },
});