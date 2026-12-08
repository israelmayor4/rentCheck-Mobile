import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CaretakerOnboardingStackParamList } from '../types/caretakerOnboarding.types';
import {
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from '../../../services/auth.service';

type Props = NativeStackScreenProps<
  CaretakerOnboardingStackParamList,
  'VerifyCaretakerIdentity'
>;

const CODE_LENGTH = 6;

export const VerifyCaretakerIdentityScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { invitation, profile } = route.params;

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [latestDevOtp, setLatestDevOtp] = useState<string | undefined>(
    (profile as Record<string, any>)?.devOtp,
  );

  const inputRefs = useRef<Array<React.ComponentRef<typeof TextInput> | null>>(
    [],
  );

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleChangeDigit = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    const next = [...digits];
    next[index] = cleaned.slice(-1);
    setDigits(next);

    if (index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleAutoFill = () => {
    const code =
      latestDevOtp && latestDevOtp.length === CODE_LENGTH
        ? latestDevOtp
        : '123456';
    setDigits(code.split(''));
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await resendRegistrationOtp(profile.email);
      if (res?.devOtp) {
        setLatestDevOtp(res.devOtp);
      }
      setSecondsLeft(30);
      Alert.alert(
        'Code Sent',
        `A new 6-digit verification code was sent to ${profile.email}.`,
      );
    } catch (error: any) {
      Alert.alert(
        'Resend Failed',
        error?.message || 'Unable to resend verification code.',
      );
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length < CODE_LENGTH) {
      Alert.alert(
        'Incomplete Code',
        'Please enter the 6-digit verification code sent to your email.',
      );
      return;
    }

    setVerifying(true);
    try {
      await verifyRegistrationOtp(profile.email, code);

      navigation.navigate('CaretakerActivated', {
        invitation,
        profile,
      });
    } catch (error: any) {
      Alert.alert(
        'Verification Failed',
        error?.message || 'Invalid or expired verification code.',
      );
    } finally {
      setVerifying(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          disabled={verifying}
        >
          <Ionicons name="chevron-back" size={20} color="#111827" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Verify Your Identity</Text>
          <Text style={styles.headerSubtitle}>Step 2 of 2 · Security Check</Text>
        </View>
      </View>

      {/* Verification Card */}
      <View style={styles.card}>
        <View style={styles.phoneBadge}>
          <Ionicons name="phone-portrait-outline" size={26} color="#16A34A" />
        </View>

        <Text style={styles.cardTitle}>Enter 6-Digit Code</Text>
        <Text style={styles.cardSubtitle}>
          We sent a one-time verification code to{' '}
          <Text style={styles.emailHighlight}>{profile.email}</Text>
        </Text>

        {/* OTP Boxes */}
        <View style={styles.otpRow}>
          {digits.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={(text) => handleChangeDigit(text, index)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, index)
              }
              keyboardType="number-pad"
              maxLength={1}
              editable={!verifying}
              style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
              textAlign="center"
            />
          ))}
        </View>

        {/* Resend & AutoFill */}
        <View style={styles.helperRow}>
          <Pressable
            disabled={secondsLeft > 0 || resending}
            onPress={handleResend}
          >
            <Text style={styles.resendText}>
              {resending
                ? 'Sending...'
                : secondsLeft > 0
                  ? `Resend Code in 00:${String(secondsLeft).padStart(2, '0')}`
                  : 'Resend Code'}
            </Text>
          </Pressable>

          <Pressable onPress={handleAutoFill} disabled={verifying}>
            <Text style={styles.autoFillText}>AutoFill Code</Text>
          </Pressable>
        </View>
      </View>

      {/* Verify CTA */}
      <Pressable
        onPress={handleVerify}
        disabled={verifying}
        style={({ pressed }) => [
          styles.primaryButton,
          (pressed || verifying) && styles.pressed,
        ]}
        accessibilityRole="button"
      >
        {verifying ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Text style={styles.primaryButtonText}>
              Verify & Activate Caretaker Access
            </Text>
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color="#FFFFFF"
            />
          </>
        )}
      </Pressable>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3FAF4',
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#E5EFE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#4B5563',
    marginTop: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  phoneBadge: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: 'Inter_500Medium',
    color: '#111827',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  emailHighlight: {
    fontWeight: '700',
    color: '#111827',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    marginBottom: 16,
  },
  otpBox: {
    flex: 1,
    height: 50,
    width: 40,
    textAlign: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  otpBoxFilled: {
    borderColor: '#1B6622',
    backgroundColor: '#F0FDF4',
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  resendText: {
    fontSize: 12,
    color: '#6B7280',
  },
  autoFillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1B6622',
  },
  primaryButton: {
    backgroundColor: '#1B6622',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.9,
  },
});