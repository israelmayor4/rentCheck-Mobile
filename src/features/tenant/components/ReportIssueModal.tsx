import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createTenantTicket } from '../services/tenant.service';
import type {
  MaintenanceCategory,
  MaintenanceUrgency,
  TenantTenancyItem,
} from '../types/tenant.types';

const CATEGORIES: { value: MaintenanceCategory; label: string }[] = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'appliance', label: 'Appliance' },
  { value: 'structural', label: 'Structural' },
  { value: 'other', label: 'Other' },
];

const URGENCIES: { value: MaintenanceUrgency; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

type Props = {
  visible: boolean;
  tenancy: TenantTenancyItem | null;
  onClose: () => void;
  onCreated: () => void;
};

export function ReportIssueModal({
  visible,
  tenancy,
  onClose,
  onCreated,
}: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MaintenanceCategory>('plumbing');
  const [urgency, setUrgency] = useState<MaintenanceUrgency>('medium');
  const [accessWindow, setAccessWindow] = useState('Weekdays, 10:00 AM – 2:00 PM');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!tenancy) {
      setError('You need an active tenancy before logging a maintenance issue.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a short issue title.');
      return;
    }
    if (!description.trim()) {
      setError('Please describe the issue so the caretaker can prepare.');
      return;
    }

    const fullDescription = accessWindow.trim()
      ? `${description.trim()}\n\nPreferred Access Window: ${accessWindow.trim()}`
      : description.trim();

    setSubmitting(true);
    try {
      await createTenantTicket({
        propertyId: tenancy.property_id,
        unitId: tenancy.unit_id,
        title: title.trim(),
        description: fullDescription,
        category,
        urgency,
      });
      setTitle('');
      setDescription('');
      setCategory('plumbing');
      setUrgency('medium');
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Report New Issue</Text>
              <Text style={styles.subtitle}>
                {tenancy
                  ? `${tenancy.unit_number} • ${tenancy.property_name}`
                  : 'Log an apartment maintenance ticket'}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#17251F" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={16} color="#B42318" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Text style={styles.label}>Category</Text>
            <View style={styles.pillRow}>
              {CATEGORIES.map((item) => {
                const active = category === item.value;
                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setCategory(item.value)}
                    style={[styles.pill, active && styles.pillActive]}
                  >
                    <Text
                      style={[styles.pillText, active && styles.pillTextActive]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Priority / Urgency</Text>
            <View style={styles.pillRow}>
              {URGENCIES.map((item) => {
                const active = urgency === item.value;
                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setUrgency(item.value)}
                    style={[styles.pill, active && styles.pillActive]}
                  >
                    <Text
                      style={[styles.pillText, active && styles.pillTextActive]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Issue Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Kitchen Sink P-Trap Leakage"
              placeholderTextColor="#9AA69E"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Detailed Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe what happened, where it is located, and any temporary steps taken..."
              placeholderTextColor="#9AA69E"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <Text style={styles.label}>Preferred Access Window</Text>
            <TextInput
              style={styles.input}
              placeholder="Weekdays, 10:00 AM – 2:00 PM"
              placeholderTextColor="#9AA69E"
              value={accessWindow}
              onChangeText={setAccessWindow}
            />

            <Pressable
              style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="send" size={16} color="#FFFFFF" />
                  <Text style={styles.submitText}>Submit Maintenance Ticket</Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 75, 62, 0.48)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#064B3E',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3F2',
    borderColor: '#FECDCA',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#B42318',
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#17251F',
    marginBottom: 6,
    marginTop: 10,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D9E2DB',
    backgroundColor: '#F8FAF8',
  },
  pillActive: {
    backgroundColor: '#064B3E',
    borderColor: '#064B3E',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D9E2DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#17251F',
    backgroundColor: '#FAFBFA',
  },
  textArea: {
    minHeight: 96,
  },
  submitBtn: {
    backgroundColor: '#20770D',
    borderRadius: 11,
    paddingVertical: 14,
    marginTop: 18,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});