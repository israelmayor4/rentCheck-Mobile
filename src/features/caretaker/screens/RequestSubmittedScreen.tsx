import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CaretakerPropertiesStackParamList } from '../types/caretaker.types';

type Props = NativeStackScreenProps<
  CaretakerPropertiesStackParamList,
  'RequestSubmitted'
>;

export const RequestSubmittedScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const subtitle =
    route.params?.subtitle ||
    'Your request has been submitted for landlord verification.';

  const handleBackToHome = () => {
    navigation.popToTop();
    navigation.getParent()?.navigate('CaretakerHome');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Ionicons name="time-outline" size={28} color="#D97706" />
        </View>

        <View style={styles.statusPill}>
          <Text style={styles.statusPillText}>
            Status: Pending / Awaiting Landlord Verification
          </Text>
        </View>

        <Text style={styles.title}>Request Submitted</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <Pressable onPress={handleBackToHome} style={styles.homeBtn}>
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3FAF4',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  statusPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
    marginBottom: 28,
  },
  homeBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingVertical: 14,
  },
  homeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});