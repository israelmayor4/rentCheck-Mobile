import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { clearAuthToken } from '../../../services/apiClient';
import { fetchTenantProfile } from '../services/tenant.service';
import type { TenantProfileData } from '../types/tenant.types';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function TenantProfileScreen({ navigation }: any) {
  const [profile, setProfile] = useState<TenantProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signOutVisible, setSignOutVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const loadProfile = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await fetchTenantProfile();
      setProfile(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile(false);
    }, [loadProfile]),
  );

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    try {
      await clearAuthToken();
      setSignOutVisible(false);

      let topNav = navigation;
      while (topNav.getParent()) {
        topNav = topNav.getParent();
      }

      const routeNames: string[] = topNav.getState?.()?.routeNames || [];
      const loginRoute =
        routeNames.find((r) => /login|signin|landing|welcome/i.test(r)) ||
        routeNames[0];

      if (loginRoute) {
        topNav.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: loginRoute }],
          }),
        );
      }
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.iconBtn}
          onPress={() => navigation.navigate('TenantHome')}
        >
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>

        <View style={styles.titleBlock}>
          <Text style={styles.headerTitle}>Tenant Profile</Text>
          <Text style={styles.headerSubtitle}>Verified Resident Identity</Text>
        </View>

        <Pressable
          style={styles.iconBtn}
          onPress={() => navigation.navigate('AccountSettings')}
        >
          <Ionicons name="settings-outline" size={20} color="#4B5563" />
        </Pressable>
      </View>

      {loading && !profile ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#20770D" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadProfile(true)}
              tintColor="#20770D"
            />
          }
        >
          {/* IDENTITY HEADER CARD */}
          <View style={styles.card}>
            <View style={styles.identityRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {getInitials(profile?.fullName || 'T')}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.fullName}>{profile?.fullName}</Text>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#20770D"
                  />
                </View>

                <Text style={styles.emailText}>{profile?.email}</Text>

                <View style={styles.kycBadge}>
                  <Text style={styles.kycBadgeText}>
                    NIN / KYC Verified Tenant
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* CONTACT & IDENTITY */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Contact & Identity</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone Number</Text>
              <Text style={styles.infoValue}>{profile?.phone}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tenant ID</Text>
              <Text style={styles.infoValue}>{profile?.tenantCode}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Emergency Contact</Text>
              <Text style={styles.infoValue}>
                {profile?.emergencyContactName}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Emergency Phone</Text>
              <Text style={styles.infoValue}>
                {profile?.emergencyContactPhone}
              </Text>
            </View>
          </View>

          {/* ACTIVE TENANCY ASSOCIATION */}
          <Pressable
            style={styles.tenancyCard}
            onPress={() => navigation.navigate('TenantHome')}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.tenancyEyebrow}>
                Active Tenancy Association
              </Text>
              <Text style={styles.tenancyUnit}>{profile?.unitSummary}</Text>
              <Text style={styles.tenancyManaged}>{profile?.managedBy}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#4B5563" />
          </Pressable>

          {/* SIGN OUT BUTTON */}
          <Pressable
            style={styles.signOutBtn}
            onPress={() => setSignOutVisible(true)}
          >
            <Ionicons name="log-out-outline" size={18} color="#DC2626" />
            <Text style={styles.signOutText}>Sign Out of RentCheck</Text>
          </Pressable>
        </ScrollView>
      )}

      {/* SIGN OUT CONFIRMATION MODAL */}
      <Modal
        visible={signOutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSignOutVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconBox}>
              <Ionicons name="log-out-outline" size={24} color="#B91C1C" />
            </View>

            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalSub}>
              You can sign back in anytime using your verified tenant
              credentials or biometrics.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setSignOutVisible(false)}
                disabled={signingOut}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.confirmSignOutBtn}
                onPress={handleConfirmSignOut}
                disabled={signingOut}
              >
                <Text style={styles.confirmSignOutText}>
                  {signingOut ? 'Signing Out...' : 'Sign Out'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0FFF2' },
  topBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5ECE6',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3F6F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: { flex: 1, marginLeft: 10 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#17251F' },
  headerSubtitle: { fontSize: 11.5, color: '#75857C', marginTop: 1 },
  loaderBox: { paddingVertical: 48, alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 110 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 16,
    marginBottom: 14,
  },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#064B3E',
    borderWidth: 2,
    borderColor: '#20770D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  fullName: { fontSize: 16, fontWeight: '700', color: '#17251F' },
  emailText: { fontSize: 11.5, color: '#75857C', marginTop: 2, marginBottom: 7 },
  kycBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  kycBadgeText: { fontSize: 10.5, fontWeight: '700', color: '#15803D' },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#17251F',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  infoLabel: { fontSize: 12, color: '#75857C' },
  infoValue: { fontSize: 12.5, fontWeight: '700', color: '#17251F' },
  divider: { height: 1, backgroundColor: '#EDF1ED', marginVertical: 10 },
  tenancyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tenancyEyebrow: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#20770D',
    marginBottom: 4,
  },
  tenancyUnit: { fontSize: 13.5, fontWeight: '700', color: '#17251F' },
  tenancyManaged: { fontSize: 11.5, color: '#75857C', marginTop: 2 },
  signOutBtn: {
    backgroundColor: '#FDE8E8',
    borderWidth: 1,
    borderColor: '#F8B4B4',
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  signOutText: { fontSize: 13, fontWeight: '700', color: '#DC2626' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 20, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
  },
  modalIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#B91C1C',
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 12.5,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  modalActions: { flexDirection: 'row', gap: 12, width: '100%' },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: '#17251F' },
  confirmSignOutBtn: {
    flex: 1,
    backgroundColor: '#B91C1C',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmSignOutText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});