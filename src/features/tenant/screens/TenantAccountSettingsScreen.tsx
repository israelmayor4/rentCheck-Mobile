import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export function TenantAccountSettingsScreen({ navigation }: any) {
  const [pushRent, setPushRent] = useState(true);
  const [smsRent, setSmsRent] = useState(true);
  const [maintenanceAlerts, setMaintenanceAlerts] = useState(true);
  const [estateAnnouncements, setEstateAnnouncements] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);

  const channels = [
    {
      key: 'push',
      title: 'Rent Due & Receipt Push Alerts',
      subtitle: 'Instant alerts for upcoming rent & verified receipts',
      enabled: pushRent,
      toggle: () => setPushRent((v) => !v),
    },
    {
      key: 'sms',
      title: 'SMS Rent Reminders',
      subtitle: 'Receive critical lease reminders via SMS',
      enabled: smsRent,
      toggle: () => setSmsRent((v) => !v),
    },
    {
      key: 'maint',
      title: 'Maintenance Status Update',
      subtitle: 'Alert when caretaker or technician updates your ticket',
      enabled: maintenanceAlerts,
      toggle: () => setMaintenanceAlerts((v) => !v),
    },
    {
      key: 'estate',
      title: 'Estate & Power Announcement',
      subtitle: 'Generator servicing & facility notices',
      enabled: estateAnnouncements,
      toggle: () => setEstateAnnouncements((v) => !v),
    },
  ];

  const handleSavePassword = () => {
    if (!currentPassword.trim() || newPassword.trim().length < 6) {
      setPasswordFeedback(
        'Enter your current password and a new password (min 6 characters).',
      );
      return;
    }
    setPasswordFeedback('Password preference updated.');
    setTimeout(() => {
      setPasswordFeedback(null);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordModalOpen(false);
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* HEADER */}
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#17251F" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Account Settings</Text>
          <Text style={styles.headerSubtitle}>Preference & Security</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* NOTIFICATION CHANNELS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notification Channels</Text>

          {channels.map((item, idx) => (
            <React.Fragment key={item.key}>
              {idx > 0 && <View style={styles.divider} />}
              <Pressable style={styles.channelRow} onPress={item.toggle}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemSub}>{item.subtitle}</Text>
                </View>

                <Ionicons
                  name={
                    item.enabled
                      ? 'notifications-outline'
                      : 'notifications-off-outline'
                  }
                  size={20}
                  color={item.enabled ? '#20770D' : '#9CA3AF'}
                />
              </Pressable>
            </React.Fragment>
          ))}
        </View>

        {/* SECURITY & ACCESS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Security & Access</Text>

          <Pressable
            style={styles.channelRow}
            onPress={() => setBiometricEnabled((v) => !v)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>Biometric Unlock</Text>
              <Text style={styles.itemSub}>
                Use FaceID / Fingerprint to sign in
              </Text>
            </View>

            <View
              style={[
                styles.checkbox,
                biometricEnabled && styles.checkboxChecked,
              ]}
            >
              {biometricEnabled && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}
            </View>
          </Pressable>

          <Pressable
            style={styles.passwordRow}
            onPress={() => setPasswordModalOpen(true)}
          >
            <Text style={styles.passwordText}>Change Account Password</Text>
            <Ionicons name="chevron-forward" size={16} color="#4B5563" />
          </Pressable>
        </View>
      </ScrollView>

      {/* CHANGE PASSWORD MODAL */}
      <Modal
        visible={passwordModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPasswordModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Change Account Password</Text>

            {passwordFeedback && (
              <Text style={styles.feedbackText}>{passwordFeedback}</Text>
            )}

            <TextInput
              style={styles.input}
              placeholder="Current Password"
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="New Password"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setPasswordModalOpen(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.saveBtn}
                onPress={handleSavePassword}
              >
                <Text style={styles.saveText}>Update</Text>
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
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3F6F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#17251F' },
  headerSubtitle: { fontSize: 11.5, color: '#75857C', marginTop: 1 },
  scrollContent: { padding: 16, paddingBottom: 110 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    padding: 16,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#20770D',
    marginBottom: 14,
  },
  channelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemTitle: { fontSize: 12.5, fontWeight: '700', color: '#17251F' },
  itemSub: { fontSize: 11, color: '#75857C', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#EDF1ED', marginVertical: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#20770D',
    borderColor: '#20770D',
  },
  passwordRow: {
    marginTop: 16,
    backgroundColor: '#F3F5F4',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passwordText: { fontSize: 12.5, fontWeight: '600', color: '#17251F' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#064B3E',
    marginBottom: 12,
  },
  feedbackText: { fontSize: 12, color: '#20770D', marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#D9E2DB',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: 'center',
  },
  cancelText: { fontSize: 13, fontWeight: '600', color: '#17251F' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#20770D',
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: 'center',
  },
  saveText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});