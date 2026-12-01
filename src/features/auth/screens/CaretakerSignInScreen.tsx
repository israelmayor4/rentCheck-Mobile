import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CaretakerOnboardingStackParamList } from '../types/caretakerOnboarding.types';

type Props = NativeStackScreenProps<
  CaretakerOnboardingStackParamList,
  'CaretakerSignIn'
>;

export const CaretakerSignInScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { invitation } = route.params;

  const [identifier, setIdentifier] = useState(invitation.caretakerEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSignInAndAccept = () => {
    if (!identifier.trim() || !password.trim()) {
      Alert.alert(
        'Missing Details',
        'Please enter your email/phone number and password.',
      );
      return;
    }

    navigation.navigate('CaretakerActivated', { invitation });
  };

  const handleBiometricSignIn = () => {
    navigation.navigate('CaretakerActivated', { invitation });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.brandContainer}>
            <View style={styles.logoRow}>
              <Ionicons name="home" size={24} color="#1B6622" />
              <Text style={styles.brandName}>RentCheck</Text>
            </View>
            <Text style={styles.brandTagline}>Nigeria Property & Tenancy OS</Text>
          </View>

          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to access your assigned RentCheck workspace
          </Text>

          {/* Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.label}>Email / Phone Number</Text>
            <TextInput
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="chineduokafor@gmail.com"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <Text style={[styles.label, styles.topGap]}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••••••"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                style={styles.passwordInput}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#6B7280"
                />
              </Pressable>
            </View>
          </View>

          {/* Actions */}
          <Pressable
            onPress={handleSignInAndAccept}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>
              Sign In & Accept Caretaker Invite
            </Text>
          </Pressable>

          <Pressable
            onPress={handleBiometricSignIn}
            style={({ pressed }) => [
              styles.biometricButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Ionicons name="finger-print-outline" size={18} color="#1B6622" />
            <Text style={styles.biometricButtonText}>
              Quick Sign in with Biometrics
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: '#F3FAF4',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 32,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  brandTagline: {
    fontSize: 11,
    color: '#4B5563',
    marginTop: 2,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter_500Medium',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 28,
  },
  formCard: {
    backgroundColor: '#E8F3EA',
    borderRadius: 16,
    padding: 16,
    marginBottom: 22,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  topGap: {
    marginTop: 14,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
  },
  primaryButton: {
    backgroundColor: '#1B6622',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  biometricButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  biometricButtonText: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.9,
  },
});