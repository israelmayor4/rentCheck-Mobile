import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CaretakerPropertiesStackParamList } from '../types/caretaker.types';
import { AssignedPropertiesScreen } from '../screens/AssignedPropertiesScreen';
import { PropertyDetailsScreen } from '../screens/PropertyDetailsScreen';
import { NewInspectionReportScreen } from '../screens/NewInspectionReportScreen';
import { TenantDirectoryScreen } from '../screens/TenantDirectoryScreen';

const Stack =
  createNativeStackNavigator<CaretakerPropertiesStackParamList>();

export const CaretakerPropertiesNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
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
    </Stack.Navigator>
  );
};