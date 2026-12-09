import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CaretakerInvitationDetails,
  CaretakerOnboardingStackParamList,
} from '../types/caretakerOnboarding.types';

type Props = NativeStackScreenProps<
  CaretakerOnboardingStackParamList,
  'CaretakerInviteLanding'
>;

export const DEFAULT_CARETAKER_INVITATION: CaretakerInvitationDetails = {
  inviteCode: '',
  inviterName: 'Property Landlord',
  caretakerFullName: '',
  caretakerEmail: '',
  caretakerPhone: '+234',
  roleLabel: 'Property Caretaker',
  assignedProperties: [
    {
      id: '1',
      name: 'Assigned Property',
      address: 'Linked via Invitation Token',
      unitsCount: 1,
    },
  ],
  grantedPermissions: [
    'Maintenance Ops',
    'Tenant Directory',
    'Property Viewing',
    'Inspections',
    'Resident Chat',
  ],
};

function getUrlTokenParam(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('token') ||
      params.get('inviteToken') ||
      params.get('code') ||
      ''
    ).trim();
  } catch {
    return '';
  }
}

export const CaretakerInviteLandingScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const baseInvitation = route.params?.invitation ?? DEFAULT_CARETAKER_INVITATION;

  const initialToken = useMemo(
    () => getUrlTokenParam() || baseInvitation.inviteCode || '',
    [baseInvitation.inviteCode],
  );
  const [inviteCode, setInviteCode] = useState(initialToken);

  const invitation: CaretakerInvitationDetails = {
    ...baseInvitation,
    inviteCode: inviteCode.trim(),
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Header */}
        <View style={styles.brandContainer}>
          <View style={styles.logoRow}>
            <Image
              source={require('../../../../assets/images/RentCheckLogo.svg')}
              style={styles.brandLogo}
              contentFit="contain"
              accessibilityLabel="RentCheck"
            />
          </View>
          <Text style={styles.brandTagline}>Nigeria Property & Tenancy OS</Text>
        </View>

        {/* Title & Subtitle */}
        <Text style={styles.title}>Welcome to RentCheck</Text>
        <Text style={styles.subtitle}>
          Enter your caretaker invite token and review the properties assigned to you by{' '}
          <Text style={styles.inviterName}>{invitation.inviterName}</Text>
        </Text>

        {/* Real Invite Token Input */}
        <View style={styles.tokenCard}>
          <Text style={styles.tokenLabel}>CARETAKER INVITE TOKEN</Text>
          <TextInput
            value={inviteCode}
            onChangeText={setInviteCode}
            placeholder="Paste caretaker invite token"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.tokenInput}
          />
        </View>

        {/* Assigned Properties Card */}
        <LinearGradient
          colors={['#20770D', '#065D44']}
          locations={[0, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.propertiesCard}
        >
          <Text style={styles.propertiesHeader}>
            Assigned Properties ({invitation.assignedProperties.length})
          </Text>

          {invitation.assignedProperties.map((property) => (
            <View key={property.id} style={styles.propertyRow}>
              <View style={styles.propertyIconBox}>
                <Ionicons name="business-outline" size={20} color="#BBF7D0" />
              </View>
              <View style={styles.propertyInfo}>
                <Text style={styles.propertyName}>{property.name}</Text>
                <Text style={styles.propertyMeta}>
                  {property.address} ·{' '}
                  <Text style={styles.unitsBadge}>{property.unitsCount} Units</Text>
                </Text>
              </View>
            </View>
          ))}
        </LinearGradient>

        {/* Primary & Secondary CTAs */}
        <Pressable
          onPress={() =>
            navigation.navigate('CompleteCaretakerProfile', { invitation })
          }
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>Create Caretaker Account</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('CaretakerSignIn', { invitation })}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryButtonText}>
            Already have an account? Sign In
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F3FAF4',
    },
    scrollContent: {
        paddingHorizontal: 22,
        paddingTop: 60,
        paddingBottom: 32,
    },
    brandContainer: {
        alignItems: 'center',
        marginBottom: 28,
    },
    logoRow: {
        height: 40,
        justifyContent: 'center',
        overflow: 'hidden',
    },
    brandLogo: {
        width: 140,
        height: 100,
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
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 13,
        color: '#4B5563',
        textAlign: 'center',
        lineHeight: 19,
        paddingHorizontal: 10,
        marginBottom: 20,
    },
    inviterName: {
        fontWeight: '700',
        color: '#111827',
    },
    tokenCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: '#BBF7D0',
        marginBottom: 18,
    },
    tokenLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#166534',
        marginBottom: 6,
    },
    tokenInput: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 13,
        color: '#111827',
    },
    propertiesCard: {
        borderRadius: 18,
        padding: 16,
        marginBottom: 24,
    },
    propertiesHeader: {
        fontSize: 13,
        fontWeight: '700',
        color: '#DCFCE7',
        marginBottom: 12,
    },
    propertyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.16)',
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
        gap: 12,
    },
    propertyIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(187, 247, 208, 0.45)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    propertyInfo: {
        flex: 1,
    },
    propertyName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 3,
    },
    propertyMeta: {
        fontSize: 11,
        color: '#D1FAE5',
    },
    unitsBadge: {
        color: '#86EFAC',
        fontWeight: '700',
    },
    primaryButton: {
        backgroundColor: '#1B6622',
        borderRadius: 12,
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 12,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },
    secondaryButton: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButtonText: {
        color: '#1F2937',
        fontSize: 14,
        fontWeight: '600',
    },
    pressed: {
        opacity: 0.9,
    },
});