import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { CaretakerTabParamList } from '../types/caretaker.types';
import {
    getAssignedProperties,
    getCaretakerProfile,
} from '../services/caretaker.service';
import { apiRequest, setAuthToken } from '../../../services/apiClient';

type Props = BottomTabScreenProps<CaretakerTabParamList, 'CaretakerProfile'>;

const DEFAULT_AVATAR =
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop';

export const CaretakerProfileScreen: React.FC<Props> = ({ navigation }) => {
    const [signOutModalVisible, setSignOutModalVisible] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [loading, setLoading] = useState(true);

    const [fullName, setFullName] = useState('Caretaker');
    const [email, setEmail] = useState('—');
    const [phone, setPhone] = useState('—');
    const [caretakerCode, setCaretakerCode] = useState('CTK-001');
    const [accountStatus, setAccountStatus] = useState('Active');
    const [landlordName, setLandlordName] = useState('Assigned Portfolio');
    const [landlordSubtitle, setLandlordSubtitle] = useState(
        'RentCheck Property Operations',
    );

    const loadProfileData = useCallback(async () => {
        setLoading(true);
        try {
            const [meRes, propsList] = await Promise.all([
                getCaretakerProfile().catch(() => null),
                getAssignedProperties().catch(() => []),
            ]);

            const userObj = meRes?.user as Record<string, any> | undefined;
            if (userObj) {
                const resolvedName =
                    userObj.fullName ||
                    [userObj.firstName, userObj.lastName].filter(Boolean).join(' ').trim();
                if (resolvedName) setFullName(resolvedName);
                if (userObj.email) setEmail(String(userObj.email));
                if (userObj.phone) setPhone(String(userObj.phone));
                if (userObj.id) {
                    setCaretakerCode(
                        `CTK-${new Date().getFullYear()}-${String(userObj.id).padStart(3, '0')}`,
                    );
                }
                if (userObj.accountStatus) {
                    const st = String(userObj.accountStatus);
                    setAccountStatus(st.charAt(0).toUpperCase() + st.slice(1));
                }
            }

            if (propsList.length > 0) {
                const primary = propsList[0];
                if (primary.landlordName) {
                    setLandlordName(primary.landlordName);
                }
                setLandlordSubtitle(
                    `${propsList.length} Assigned ${propsList.length === 1 ? 'Property' : 'Properties'}`,
                );
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadProfileData();
        }, [loadProfileData]),
    );

    const handleConfirmSignOut = async () => {
        setSigningOut(true);
        try {
            await apiRequest('/auth/logout', { method: 'POST' }).catch(() => null);
            await setAuthToken('');
        } finally {
            setSigningOut(false);
            setSignOutModalVisible(false);

            const rootNav = navigation.getParent() ?? navigation;
            rootNav.dispatch(
                CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'CaretakerInviteLanding' }],
                }),
            );
        }
    };

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable
                        onPress={() => navigation.navigate('CaretakerHome')}
                        style={styles.backBtn}
                    >
                        <Ionicons name="chevron-back" size={18} color="#111827" />
                    </Pressable>
                    <View>
                        <Text style={styles.headerTitle}>Caretaker Profile</Text>
                        <Text style={styles.headerSubtitle}>Verified Facility Caretaker</Text>
                    </View>
                </View>

                <Pressable
                    onPress={() =>
                        Alert.alert(
                            'Account Status',
                            `Status: ${accountStatus}\nRole: Facility Caretaker`,
                        )
                    }
                    style={styles.settingsBtn}
                >
                    <Ionicons name="settings-outline" size={18} color="#4B5563" />
                </Pressable>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {loading && (
                    <ActivityIndicator
                        size="small"
                        color="#16A34A"
                        style={{ marginVertical: 4 }}
                    />
                )}

                {/* Identity Summary Card */}
                <View style={styles.card}>
                    <View style={styles.profileRow}>
                        <Image
                            source={{ uri: DEFAULT_AVATAR }}
                            style={styles.avatar}
                            contentFit="cover"
                        />
                        <View style={styles.profileTextCol}>
                            <View style={styles.nameRow}>
                                <Text style={styles.userName}>{fullName}</Text>
                                <Ionicons
                                    name="checkmark-circle-outline"
                                    size={16}
                                    color="#16A34A"
                                />
                            </View>
                            <Text style={styles.userEmail}>{email}</Text>
                            <View style={styles.kycBadge}>
                                <Text style={styles.kycBadgeText}>
                                    Verified Facility Caretaker · {accountStatus}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Assigned Under Landlord Card */}
                <View style={styles.card}>
                    <Text style={styles.upperLabel}>ASSIGNED UNDER LANDLORD</Text>
                    <Text style={styles.landlordName}>{landlordName}</Text>
                    <Text style={styles.landlordCompany}>{landlordSubtitle}</Text>
                </View>

                {/* Contact & Identity Card */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Contact & Identity</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Email</Text>
                        <Text style={styles.infoValue}>{email}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Phone Number</Text>
                        <Text style={styles.infoValue}>{phone}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Caretaker ID</Text>
                        <Text style={styles.infoValue}>{caretakerCode}</Text>
                    </View>

                    <View style={[styles.infoRow, styles.lastInfoRow]}>
                        <Text style={styles.infoLabel}>Role</Text>
                        <Text style={styles.infoValue}>Property Caretaker</Text>
                    </View>
                </View>

                {/* Sign Out Button */}
                <Pressable
                    onPress={() => setSignOutModalVisible(true)}
                    style={styles.signOutTrigger}
                >
                    <Ionicons name="log-out-outline" size={17} color="#DC2626" />
                    <Text style={styles.signOutTriggerText}>Sign Out of RentCheck</Text>
                </Pressable>
            </ScrollView>

            {/* Sign Out Confirmation Modal */}
            <Modal
                visible={signOutModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    if (!signingOut) {
                        setSignOutModalVisible(false);
                    }
                }}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalIconBox}>
                            <Ionicons name="log-out-outline" size={24} color="#DC2626" />
                        </View>

                        <Text style={styles.modalTitle}>Sign Out</Text>
                        <Text style={styles.modalDescription}>
                            You can sign back in anytime using your verified caretaker
                            credentials or biometrics.
                        </Text>

                        <View style={styles.modalButtonsRow}>
                            <Pressable
                                onPress={() => setSignOutModalVisible(false)}
                                disabled={signingOut}
                                style={styles.cancelBtn}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleConfirmSignOut}
                                disabled={signingOut}
                                style={styles.confirmSignOutBtn}
                            >
                                {signingOut ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.confirmSignOutText}>Sign Out</Text>
                                )}
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F3FAF4',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    backBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#111827',
    },
    headerSubtitle: {
        fontSize: 11.5,
        color: '#6B7280',
    },
    settingsBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 120,
        gap: 14,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    avatar: {
        width: 62,
        height: 62,
        borderRadius: 31,
    },
    profileTextCol: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    userName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#111827',
    },
    userEmail: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
        marginBottom: 8,
    },
    kycBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#DCFCE7',
        borderWidth: 1,
        borderColor: '#86EFAC',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    kycBadgeText: {
        fontSize: 10.5,
        fontWeight: '700',
        color: '#15803D',
    },
    upperLabel: {
        fontSize: 10.5,
        fontWeight: '700',
        color: '#6B7280',
        letterSpacing: 0.4,
        marginBottom: 6,
    },
    landlordName: {
        fontSize: 15,
        fontWeight: '800',
        color: '#111827',
    },
    landlordCompany: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    lastInfoRow: {
        paddingBottom: 2,
    },
    infoLabel: {
        fontSize: 12.5,
        color: '#6B7280',
    },
    infoValue: {
        fontSize: 12.5,
        fontWeight: '700',
        color: '#111827',
    },
    signOutTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 12,
        paddingVertical: 14,
    },
    signOutTriggerText: {
        fontSize: 13.5,
        fontWeight: '700',
        color: '#DC2626',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    modalCard: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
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
        fontSize: 17,
        fontWeight: '800',
        color: '#DC2626',
        marginBottom: 6,
    },
    modalDescription: {
        fontSize: 12.5,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 18,
        marginBottom: 20,
    },
    modalButtonsRow: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    cancelBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    cancelBtnText: {
        fontSize: 13.5,
        fontWeight: '700',
        color: '#374151',
    },
    confirmSignOutBtn: {
        flex: 1,
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: 'center',
        backgroundColor: '#B91C1C',
    },
    confirmSignOutText: {
        fontSize: 13.5,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});
