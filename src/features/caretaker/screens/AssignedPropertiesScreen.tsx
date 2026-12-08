import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AssignedProperty,
  CaretakerPropertiesStackParamList,
} from '../types/caretaker.types';
import { getAssignedProperties } from '../services/caretaker.service';

type Props = NativeStackScreenProps<
  CaretakerPropertiesStackParamList,
  'AssignedPropertiesList'
>;

export const AssignedPropertiesScreen: React.FC<Props> = ({ navigation }) => {
  const [properties, setProperties] = useState<AssignedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProperties = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getAssignedProperties();
      setProperties(data);
    } catch (error: any) {
      Alert.alert(
        'Sync Error',
        error?.message || 'Unable to load assigned properties.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProperties(false);
    }, [loadProperties]),
  );

  const portfolioLabel =
    properties[0]?.landlordName &&
    !properties[0].landlordName.startsWith('Landlord #')
      ? `Managed for ${properties[0].landlordName}`
      : 'Managed Property Portfolio';

  return (
    <View style={styles.screen}>
      {/* Dark Green Header */}
      <View style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.getParent()?.navigate('CaretakerHome')}
              style={styles.backBtn}
            >
              <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
            </Pressable>

            <View style={styles.headerTextBox}>
              <Text style={styles.headerTitle}>Assigned Properties</Text>
              <Text style={styles.headerSubtitle}>{portfolioLabel}</Text>
            </View>

            <View style={styles.countPill}>
              <Text style={styles.countPillText}>
                {properties.length}{' '}
                {properties.length === 1 ? 'Property' : 'Properties'}
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      {loading && !refreshing ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#16A34A" />
        </View>
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadProperties(true)}
              tintColor="#16A34A"
              colors={['#16A34A']}
            />
          }
          ListEmptyComponent={
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 14,
                padding: 24,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#E5E7EB',
              }}
            >
              <Ionicons name="business-outline" size={32} color="#16A34A" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: '#111827',
                  marginTop: 8,
                }}
              >
                No Assigned Properties Yet
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: '#6B7280',
                  textAlign: 'center',
                  marginTop: 4,
                }}
              >
                Properties assigned to your caretaker account will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* Property Hero Photo */}
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.cardImage}
                  contentFit="cover"
                />
                <View style={styles.imageScrim} />

                {/* Top Badges */}
                <View style={styles.topBadgesRow}>
                  <View style={styles.occupancyBadge}>
                    <Text style={styles.occupancyBadgeText}>
                      {item.occupancyLabel}
                    </Text>
                  </View>
                  <View style={styles.caretakerBadge}>
                    <Text style={styles.caretakerBadgeText}>Caretaker</Text>
                  </View>
                </View>

                {/* Bottom Title Overlay */}
                <View style={styles.imageBottomText}>
                  <Text style={styles.propertyTitle}>{item.name}</Text>
                  <View style={styles.addressRow}>
                    <Ionicons
                      name="location-outline"
                      size={13}
                      color="#86EFAC"
                    />
                    <Text style={styles.addressText}>{item.address}</Text>
                  </View>
                </View>
              </View>

              {/* Footer Action Strip */}
              <View style={styles.cardFooter}>
                <View style={styles.metaRow}>
                  <Text style={styles.openTicketsText}>
                    {item.openTicketsCount} Open Tickets
                  </Text>
                  <Text style={styles.inspectedText}>
                    {item.lastInspectedLabel}
                  </Text>
                </View>

                <View style={styles.actionButtonsRow}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('NewInspectionReport', {
                        propertyId: item.id,
                      })
                    }
                    style={styles.inspectBtn}
                  >
                    <Text style={styles.inspectBtnText}>Inspect</Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      navigation.navigate('PropertyDetails', { property: item })
                    }
                    style={styles.manageBtn}
                  >
                    <Text style={styles.manageBtnText}>Manage</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F3FAF4',
    },
    header: {
        backgroundColor: '#14532D',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 16,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    backBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.14)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTextBox: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    headerSubtitle: {
        fontSize: 11,
        color: '#BBF7D0',
        marginTop: 1,
    },
    countPill: {
        backgroundColor: 'rgba(34,197,94,0.22)',
        borderWidth: 1,
        borderColor: '#22C55E',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    countPillText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#86EFAC',
    },
    listContent: {
        padding: 16,
        paddingBottom: 110,
        gap: 14,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    imageWrapper: {
        height: 155,
        position: 'relative',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    imageScrim: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.34)',
    },
    topBadgesRow: {
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    occupancyBadge: {
        backgroundColor: '#16A34A',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    occupancyBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    caretakerBadge: {
        backgroundColor: '#22C55E',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    caretakerBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    imageBottomText: {
        position: 'absolute',
        bottom: 10,
        left: 12,
        right: 12,
    },
    propertyTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 2,
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    addressText: {
        fontSize: 11,
        color: '#E5E7EB',
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    metaRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    openTicketsText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#374151',
    },
    inspectedText: {
        fontSize: 10.5,
        color: '#6B7280',
    },
    actionButtonsRow: {
        flexDirection: 'row',
        gap: 6,
    },
    inspectBtn: {
        backgroundColor: '#DCFCE7',
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    inspectBtnText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#15803D',
    },
    manageBtn: {
        backgroundColor: '#16A34A',
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    manageBtnText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});