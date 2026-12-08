import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CaretakerOnboardingStackParamList,
  CaretakerPermission,
} from '../types/caretakerOnboarding.types';
import {
  getAssignedProperties,
  getCaretakerProfile,
} from '../../caretaker/services/caretaker.service';

type Props = NativeStackScreenProps<
  CaretakerOnboardingStackParamList,
  'CaretakerActivated'
>;

export const CaretakerActivatedScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { invitation, profile } = route.params;

  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState(
    (profile?.fullName || invitation.caretakerFullName).split(' ')[0],
  );
  const [propertyCount, setPropertyCount] = useState(
    invitation.assignedProperties.length,
  );
  const [totalUnits, setTotalUnits] = useState(
    invitation.assignedProperties.reduce(
      (sum, item) => sum + item.unitsCount,
      0,
    ),
  );
  const [permissions, setPermissions] = useState<CaretakerPermission[]>(
    invitation.grantedPermissions,
  );

useEffect(() => {
    let mounted = true;

    Promise.all([
      getCaretakerProfile().catch(() => null),
      getAssignedProperties().catch(() => null),
    ])
      .then(([rawMeRes, liveProps]) => {
        if (!mounted) return;

        const meRes = rawMeRes as {
          user?: Record<string, any>;
          routing?: { permissions?: string[] };
        } | null;

        const userObj = meRes?.user;
        if (userObj?.firstName) {
          setFirstName(String(userObj.firstName));
        } else if (userObj?.fullName) {
          setFirstName(String(userObj.fullName).split(' ')[0]);
        }

        if (liveProps && liveProps.length > 0) {
          setPropertyCount(liveProps.length);
          setTotalUnits(
            liveProps.reduce((sum, p) => {
              const propAny = p as Record<string, any>;
              const count =
                propAny.totalUnits ??
                propAny.unitsCount ??
                (Array.isArray(propAny.units) ? propAny.units.length : 0);
              return sum + Number(count || 0);
            }, 0),
          );
        }

        const backendPerms = meRes?.routing?.permissions || [];
        if (backendPerms.length > 0) {
          const mapped: CaretakerPermission[] = [
            'Tenant Directory',
            'Property Viewing',
            'Inspections',
            'Resident Chat',
          ];
          if (backendPerms.includes('manage_maintenance')) {
            mapped.unshift('Maintenance Ops');
          }
          setPermissions(mapped);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleGoToDashboard = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'CaretakerDashboard' }],
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Check Icon */}
        <View style={styles.checkOuterCircle}>
          <View style={styles.checkInnerCircle}>
            <Ionicons name="checkmark" size={34} color="#16A34A" />
          </View>
        </View>

        {/* Status Pill */}
        <View style={styles.statusPill}>
          <Text style={styles.statusPillText}>CARETAKER WORKSPACE READY</Text>
        </View>

        {/* Headline */}
        <Text style={styles.title}>You're All Set, {firstName}!</Text>
        <Text style={styles.subtitle}>
          Your RentCheck Caretaker account is now active and synchronized with{' '}
          <Text style={styles.inviterBold}>{invitation.inviterName}'s</Text>{' '}
          property portfolio.
        </Text>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          {loading && (
            <ActivityIndicator
              size="small"
              color="#15803D"
              style={{ marginBottom: 10 }}
            />
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Assigned Role</Text>
            <Text style={styles.summaryValueGreen}>{invitation.roleLabel}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Assigned Property</Text>
            <Text style={styles.summaryValueDark}>
              {propertyCount} {propertyCount === 1 ? 'Property' : 'Properties'} (
              {totalUnits} Units)
            </Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.permissionsLabel}>Active Permissions:</Text>
          <View style={styles.permissionsGrid}>
            {permissions.map((perm) => (
              <View key={perm} style={styles.permissionChip}>
                <Ionicons name="checkmark" size={13} color="#15803D" />
                <Text style={styles.permissionChipText}>{perm}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* CTA */}
        <Pressable
          onPress={handleGoToDashboard}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>
            Go to Caretaker Dashboard
          </Text>
          <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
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
    paddingTop: 34,
    paddingBottom: 32,
    alignItems: 'center',
  },
  checkOuterCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  checkInnerCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 14,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
    letterSpacing: 0.6,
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
    paddingHorizontal: 8,
    marginBottom: 24,
  },
  inviterBold: {
    fontWeight: '700',
    color: '#111827',
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#E8F3EA',
    borderRadius: 16,
    padding: 18,
    marginBottom: 28,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  summaryValueGreen: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
  },
  summaryValueDark: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  divider: {
    height: 1,
    backgroundColor: '#D1E5D5',
    marginVertical: 10,
  },
  permissionsLabel: {
    fontSize: 12,
    color: '#4B5563',
    marginBottom: 10,
  },
  permissionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  permissionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  permissionChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#166534',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#1B6622',
    borderRadius: 12,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.9,
  },
});