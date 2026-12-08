import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CaretakerOnboardingStackParamList } from '../types/caretakerOnboarding.types';
import { CaretakerInviteLandingScreen } from '../screens/CaretakerInviteLandingScreen';
import { CaretakerSignInScreen } from '../screens/CaretakerSignInScreen';
import { CompleteCaretakerProfileScreen } from '../screens/CompleteCaretakerProfileScreen';
import { VerifyCaretakerIdentityScreen } from '../screens/VerifyCaretakerIdentityScreen';
import { CaretakerActivatedScreen } from '../screens/CaretakerActivatedScreen';
import { CaretakerTabNavigator } from '../../caretaker/navigation/CaretakerTabNavigator'



const Stack = createNativeStackNavigator<CaretakerOnboardingStackParamList>();

export const CaretakerOnboardingNavigator: React.FC = () => {
    return (
        <Stack.Navigator
            initialRouteName="CaretakerInviteLanding"
            screenOptions={{ headerShown: false }}
        >
            <Stack.Screen
                name="CaretakerInviteLanding"
                component={CaretakerInviteLandingScreen}
            />
            <Stack.Screen
                name="CaretakerSignIn"
                component={CaretakerSignInScreen}
            />
            <Stack.Screen
                name="CompleteCaretakerProfile"
                component={CompleteCaretakerProfileScreen}
            />
            <Stack.Screen
                name="VerifyCaretakerIdentity"
                component={VerifyCaretakerIdentityScreen}
            />
            <Stack.Screen
                name="CaretakerActivated"
                component={CaretakerActivatedScreen}
            />

            <Stack.Screen
                name="CaretakerDashboard"
                component={CaretakerTabNavigator}
            />
        </Stack.Navigator>
    );
};