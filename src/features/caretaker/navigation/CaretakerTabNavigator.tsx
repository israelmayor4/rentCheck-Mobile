import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CaretakerTabParamList } from '../types/caretaker.types';
import { CaretakerDashboardScreen } from '../screens/CaretakerDashboardScreen';

const Tab = createBottomTabNavigator<CaretakerTabParamList>();

const PlaceholderTabScreen: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.placeholder}>
    <Text style={styles.placeholderTitle}>{title}</Text>
    <Text style={styles.placeholderSub}>Next screen in Caretaker module</Text>
  </View>
);

const PropertiesPlaceholder = () => <PlaceholderTabScreen title="Properties" />;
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
        component={PropertiesPlaceholder}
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
    left: 14,
    right: 14,
    bottom: 16,
    height: 66,
    borderRadius: 16,
    backgroundColor: '#0D3B22',
    borderTopWidth: 0,
    paddingBottom: 8,
    paddingTop: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  badgeWrapper: {
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -7,
    backgroundColor: '#EF4444',
    width: 15,
    height: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  placeholder: {
    flex: 1,
    backgroundColor: '#F3FAF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  placeholderSub: {
    fontSize: 13,
    color: '#6B7280',
  },
});