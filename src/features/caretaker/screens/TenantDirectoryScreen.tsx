import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CaretakerPropertiesStackParamList,
  DirectoryTenant,
} from '../types/caretaker.types';
import { MOCK_TENANT_DIRECTORY } from '../data/caretakerProperties.mock';

type Props = NativeStackScreenProps<
  CaretakerPropertiesStackParamList,
  'TenantDirectory'
>;

export const TenantDirectoryScreen: React.FC<Props> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTenant, setSelectedTenant] = useState<DirectoryTenant | null>(
    null,
  );

  const filteredTenants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MOCK_TENANT_DIRECTORY;
    return MOCK_TENANT_DIRECTORY.filter(
      (t) =>
        t.fullName.toLowerCase().includes(q) ||
        t.unitAndProperty.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={18} color="#111827" />
        </Pressable>
        <View>
          <Text style={styles.screenTitle}>Tenant Directory</Text>
          <Text style={styles.screenSub}>
            Residents in your assigned properties
          </Text>
        </View>
      </View>

      {/* Search Input */}
      <View style={styles.searchWrapper}>
        <Ionicons name="search-outline" size={17} color="#9CA3AF" />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search tenant name, unit, or property..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredTenants}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedTenant(item)}
            style={styles.tenantCard}
          >
            <Image
              source={{ uri: item.avatarUri }}
              style={styles.avatar}
              contentFit="cover"
            />
            <View style={styles.tenantInfo}>
              <Text style={styles.tenantName}>{item.fullName}</Text>
              <Text style={styles.tenantUnit}>{item.unitAndProperty}</Text>
              <Text style={styles.tenantMoveIn}>{item.moveInLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </Pressable>
        )}
      />

      {/* Resident Detail Modal */}
      <Modal
        visible={!!selectedTenant}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTenant(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedTenant(null)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            {selectedTenant && (
              <>
                <View style={styles.modalHeaderRow}>
                  <Image
                    source={{ uri: selectedTenant.avatarUri }}
                    style={styles.modalAvatar}
                    contentFit="cover"
                  />
                  <View style={styles.modalHeaderText}>
                    <Text style={styles.modalName}>
                      {selectedTenant.fullName}
                    </Text>
                    <Text style={styles.modalUnit}>
                      {selectedTenant.unitAndProperty}
                    </Text>
                    <Text style={styles.modalMeta}>
                      {selectedTenant.moveInLabel}
                    </Text>
                  </View>
                </View>

                <View style={styles.phoneBox}>
                  <Ionicons name="call-outline" size={16} color="#16A34A" />
                  <Text style={styles.phoneText}>{selectedTenant.phone}</Text>
                </View>

                <Pressable
                  onPress={() => setSelectedTenant(null)}
                  style={styles.closeBtn}
                >
                  <Text style={styles.closeBtnText}>Close</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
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
  screenSub: {
    fontSize: 11,
    color: '#6B7280',
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#111827',
  },
  listContent: {
    padding: 16,
    paddingBottom: 110,
    gap: 10,
  },
  tenantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  tenantInfo: {
    flex: 1,
  },
  tenantName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#111827',
  },
  tenantUnit: {
    fontSize: 11.5,
    color: '#4B5563',
    marginTop: 2,
  },
  tenantMoveIn: {
    fontSize: 10.5,
    color: '#9CA3AF',
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  modalHeaderText: {
    flex: 1,
  },
  modalName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  modalUnit: {
    fontSize: 12.5,
    color: '#374151',
    marginTop: 2,
  },
  modalMeta: {
    fontSize: 11.5,
    color: '#6B7280',
    marginTop: 2,
  },
  phoneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },
  phoneText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#15803D',
  },
  closeBtn: {
    marginTop: 10,
    backgroundColor: '#16A34A',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});