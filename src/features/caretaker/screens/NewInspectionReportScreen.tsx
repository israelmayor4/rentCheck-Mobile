import React, { useState } from 'react';
import {
  Alert,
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
import {
  CaretakerPropertiesStackParamList,
  InspectionRating,
} from '../types/caretaker.types';
import { MOCK_ASSIGNED_PROPERTIES } from '../data/caretakerProperties.mock';

type Props = NativeStackScreenProps<
  CaretakerPropertiesStackParamList,
  'NewInspectionReport'
>;

interface ChecklistCategory {
  id: string;
  title: string;
  icon: 'water-outline' | 'flash-outline' | 'shield-outline';
  items: { id: string; label: string }[];
}

const INSPECTION_CATEGORIES: ChecklistCategory[] = [
  {
    id: 'plumbing',
    title: 'Plumbing & Water Systems',
    icon: 'water-outline',
    items: [
      { id: 'p1', label: 'Borehole submersible pump & pressure switch' },
      { id: 'p2', label: 'Overhead water tanks & float valves (no overflow)' },
      { id: 'p3', label: 'External drainage channels & soakaway inspection covers' },
    ],
  },
  {
    id: 'electrical',
    title: 'Electrical & Power Backup',
    icon: 'flash-outline',
    items: [
      { id: 'e1', label: 'Main distribution board, earth leakage & changeover switch' },
      { id: 'e2', label: 'Soundproof generator oil level, battery & diesel gauge' },
      { id: 'e3', label: 'Compound security floodlights & stairwell lighting' },
    ],
  },
  {
    id: 'structural',
    title: 'Structural & Compound',
    icon: 'shield-outline',
    items: [
      { id: 's1', label: 'Perimeter fence, wire tension & main gate rollers' },
      { id: 's2', label: 'Exterior wall paint, roof fascia & rainwater downpipes' },
      { id: 's3', label: 'Fire extinguisher pressure gauge & emergency signage' },
    ],
  },
];

const RATING_OPTIONS: InspectionRating[] = [
  'Pass',
  'Needs Attention',
  'Critical',
];

export const NewInspectionReportScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const initialProperty =
    MOCK_ASSIGNED_PROPERTIES.find((p) => p.id === route.params?.propertyId) ||
    MOCK_ASSIGNED_PROPERTIES[0];

  const [selectedProperty, setSelectedProperty] = useState(initialProperty);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [ratings, setRatings] = useState<Record<string, InspectionRating>>({
    p1: 'Pass',
    p2: 'Pass',
    p3: 'Pass',
    e1: 'Pass',
    e2: 'Pass',
    e3: 'Pass',
    s1: 'Pass',
    s2: 'Pass',
    s3: 'Pass',
  });
  const [photoCount, setPhotoCount] = useState(0);
  const [observations, setObservations] = useState('');

  const handleSelectRating = (itemId: string, rating: InspectionRating) => {
    setRatings((prev) => ({ ...prev, [itemId]: rating }));
  };

  const handleSubmitReport = () => {
    Alert.alert(
      'Inspection Report Submitted',
      `Your inspection report for ${selectedProperty.name} has been sent to ${selectedProperty.landlordName}.`,
      [{ text: 'Done', onPress: () => navigation.goBack() }],
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={18} color="#111827" />
        </Pressable>
        <Text style={styles.screenTitle}>New Inspection Report</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Property Selector Card */}
        <View style={styles.card}>
          <Text style={styles.cardUpperLabel}>SELECT ASSIGNED PROPERTY</Text>
          <Pressable
            onPress={() => setDropdownOpen((o) => !o)}
            style={styles.dropdownTrigger}
          >
            <Text style={styles.dropdownValue}>{selectedProperty.name}</Text>
            <Ionicons
              name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color="#6B7280"
            />
          </Pressable>

          {dropdownOpen && (
            <View style={styles.dropdownMenu}>
              {MOCK_ASSIGNED_PROPERTIES.map((prop) => (
                <Pressable
                  key={prop.id}
                  onPress={() => {
                    setSelectedProperty(prop);
                    setDropdownOpen(false);
                  }}
                  style={styles.dropdownOption}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      prop.id === selectedProperty.id && {
                        color: '#16A34A',
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {prop.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Inspection Categories */}
        {INSPECTION_CATEGORIES.map((category) => (
          <View key={category.id} style={styles.card}>
            <View style={styles.categoryHeader}>
              <Ionicons name={category.icon} size={16} color="#16A34A" />
              <Text style={styles.categoryTitle}>{category.title}</Text>
            </View>

            {category.items.map((item) => {
              const current = ratings[item.id] || 'Pass';
              return (
                <View key={item.id} style={styles.checkItemBlock}>
                  <Text style={styles.checkItemLabel}>{item.label}</Text>
                  <View style={styles.ratingRow}>
                    {RATING_OPTIONS.map((option) => {
                      const active = current === option;
                      let activeStyle = styles.pillPass;
                      let activeText = styles.pillPassText;

                      if (option === 'Needs Attention') {
                        activeStyle = styles.pillWarn;
                        activeText = styles.pillWarnText;
                      } else if (option === 'Critical') {
                        activeStyle = styles.pillCrit;
                        activeText = styles.pillCritText;
                      }

                      return (
                        <Pressable
                          key={option}
                          onPress={() => handleSelectRating(item.id, option)}
                          style={[
                            styles.ratingPill,
                            active && activeStyle,
                          ]}
                        >
                          <Text
                            style={[
                              styles.ratingPillText,
                              active && activeText,
                            ]}
                          >
                            {option}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        ))}

        {/* Inspection Photographs */}
        <View style={styles.card}>
          <Text style={styles.categoryTitle}>Inspection Photographs</Text>
          <Pressable
            onPress={() => {
              setPhotoCount((c) => c + 1);
              Alert.alert('Photo Added', 'Inspection photo attached.');
            }}
            style={styles.photoPickerBox}
          >
            <Ionicons name="camera-outline" size={22} color="#6B7280" />
            <Text style={styles.photoPickerText}>
              {photoCount > 0 ? `${photoCount} Added` : 'Add Photo'}
            </Text>
          </Pressable>
        </View>

        {/* Observations */}
        <View style={styles.card}>
          <Text style={styles.categoryTitle}>
            Caretaker Field Observation & Recommendations
          </Text>
          <TextInput
            value={observations}
            onChangeText={setObservations}
            placeholder="Summarize overall property condition, diesel level, urgent repairs, or preventive actions..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.observationInput}
          />
        </View>

        {/* Submit CTA */}
        <Pressable onPress={handleSubmitReport} style={styles.submitBtn}>
          <Ionicons name="send-outline" size={16} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>Submit Report to Landlord</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3FAF4',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 115,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  cardUpperLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#6B7280',
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  dropdownOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownOptionText: {
    fontSize: 12.5,
    color: '#374151',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  checkItemBlock: {
    gap: 6,
    paddingTop: 4,
  },
  checkItemLabel: {
    fontSize: 11.5,
    color: '#374151',
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ratingPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  ratingPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  pillPass: {
    backgroundColor: '#86EFAC',
    borderColor: '#22C55E',
  },
  pillPassText: {
    color: '#14532D',
    fontWeight: '700',
  },
  pillWarn: {
    backgroundColor: '#FDE68A',
    borderColor: '#F59E0B',
  },
  pillWarnText: {
    color: '#92400E',
    fontWeight: '700',
  },
  pillCrit: {
    backgroundColor: '#FECACA',
    borderColor: '#EF4444',
  },
  pillCritText: {
    color: '#991B1B',
    fontWeight: '700',
  },
  photoPickerBox: {
    width: 84,
    height: 76,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  photoPickerText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#6B7280',
  },
  observationInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 10,
    height: 82,
    fontSize: 12.5,
    color: '#111827',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: 10,
    paddingVertical: 14,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});