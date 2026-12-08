import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CaretakerPropertiesStackParamList } from '../types/caretaker.types';
import { AssignedPropertiesScreen } from '../screens/AssignedPropertiesScreen';
import { PropertyDetailsScreen } from '../screens/PropertyDetailsScreen';
import { NewInspectionReportScreen } from '../screens/NewInspectionReportScreen';
import { TenantDirectoryScreen } from '../screens/TenantDirectoryScreen';
import { RequestSubmittedScreen } from '../screens/RequestSubmittedScreen';

const Stack =
  createNativeStackNavigator<CaretakerPropertiesStackParamList>();

export const CaretakerPropertiesNavigator: React.FC = () => {
  return (
    <Stack.Navigator initialRouteName="AssignedPropertiesList"
      screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="AssignedPropertiesList"
        component={AssignedPropertiesScreen}
      />
      <Stack.Screen
        name="PropertyDetails"
        component={PropertyDetailsScreen}
      />
      <Stack.Screen
        name="NewInspectionReport"
        component={NewInspectionReportScreen}
      />
      <Stack.Screen
        name="TenantDirectory"
        component={TenantDirectoryScreen}
      />
      <Stack.Screen
        name="RequestSubmitted"
        component={RequestSubmittedScreen}
      />
    </Stack.Navigator>
  );
};