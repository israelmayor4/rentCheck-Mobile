import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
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
    TicketStatus,
} from '../types/caretaker.types';
import { getAssignedProperties } from '../services/caretaker.service';
import { apiRequest } from '../../../services/apiClient';

type Props = NativeStackScreenProps<
    CaretakerPropertiesStackParamList,
    'PropertyDetails'
>;

const getStatusBadge = (status: TicketStatus) => {
    if (status === 'Pending') {
        return { bg: '#FEF3C7', dot: '#D97706', text: '#B45309' };
    }
    return { bg: '#F3E8FF', dot: '#A855F7', text: '#7E22CE' };
};

export const PropertyDetailsScreen: React.FC<Props> = ({
    navigation,
    route,
}) => {
    const [property, setProperty] = useState<AssignedProperty>(
        route.params.property,
    );
    const [reportModalVisible, setReportModalVisible] = useState(false);
    const [issueTitle, setIssueTitle] = useState('');
    const [issueDescription, setIssueDescription] = useState('');
    const [submittingIssue, setSubmittingIssue] = useState(false);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            getAssignedProperties()
                .then((list) => {
                    if (!active) return;
                    const updated = list.find((p) => p.id === route.params.property.id);
                    if (updated) {
                        setProperty(updated);
                    }
                })
                .catch(() => { });
            return () => {
                active = false;
            };
        }, [route.params.property.id]),
    );

    const handleSubmitIssue = async () => {
        if (!issueTitle.trim()) {
            Alert.alert('Missing Issue Title', 'Please enter a short issue title.');
            return;
        }

        setSubmittingIssue(true);
        try {
            await apiRequest('/maintenance', {
                method: 'POST',
                body: JSON.stringify({
                    propertyId: Number(property.id),
                    title: issueTitle.trim(),
                    description:
                        issueDescription.trim() ||
                        `Facility issue reported on ${property.name} requiring landlord review.`,
                    category: 'Facility Issue',
                    priority: 'high',
                }),
            });

            setReportModalVisible(false);
            setIssueTitle('');
            setIssueDescription('');
            navigation.navigate('RequestSubmitted', {
                subtitle: 'Your request has been submitted for landlord verification.',
            });
        } catch (error: any) {
            Alert.alert(
                'Submission Error',
                error?.message || 'Unable to submit issue report right now.',
            );
        } finally {
            setSubmittingIssue(false);
        }
    };

    return (
        <View style={styles.screen}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Image Header */}
                <View style={styles.heroWrapper}>
                    <Image
                        source={{ uri: property.imageUri }}
                        style={styles.heroImage}
                        contentFit="cover"
                    />
                    <View style={styles.heroScrim} />

                    <SafeAreaView edges={['top']} style={styles.heroTopBar}>
                        <Pressable
                            onPress={() => navigation.goBack()}
                            style={styles.circleBackBtn}
                        >
                            <Ionicons name="chevron-back" size={20} color="#111827" />
                        </Pressable>
                    </SafeAreaView>

                    <View style={styles.heroBottom}>
                        <View style={styles.unitTag}>
                            <Text style={styles.unitTagText}>{property.unitSummary}</Text>
                        </View>
                        <Text style={styles.heroTitle}>{property.name}</Text>
                        <View style={styles.heroAddressRow}>
                            <Ionicons name="location-outline" size={14} color="#86EFAC" />
                            <Text style={styles.heroAddress}>{property.address}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.body}>
                    {/* View Tenants & Inspect Property Cards */}
                    <View style={styles.dualCardsRow}>
                        <Pressable
                            onPress={() =>
                                navigation.navigate('TenantDirectory', {
                                    propertyName: property.name,
                                })
                            }
                            style={styles.miniActionCard}
                        >
                            <View style={[styles.miniIconBox, { backgroundColor: '#DBEAFE' }]}>
                                <Ionicons name="people-outline" size={18} color="#2563EB" />
                            </View>
                            <View>
                                <Text style={styles.miniCardTitle}>View Tenants</Text>
                                <Text style={styles.miniCardSub}>
                                    {property.activeTenantsCount} Active Tenants
                                </Text>
                            </View>
                        </Pressable>

                        <Pressable
                            onPress={() =>
                                navigation.navigate('NewInspectionReport', {
                                    propertyId: property.id,
                                })
                            }
                            style={styles.miniActionCard}
                        >
                            <View style={[styles.miniIconBox, { backgroundColor: '#DCFCE7' }]}>
                                <Ionicons
                                    name="clipboard-outline"
                                    size={18}
                                    color="#16A34A"
                                />
                            </View>
                            <View>
                                <Text style={styles.miniCardTitle}>Inspect Property</Text>
                                <Text style={styles.miniCardSub}>
                                    Last: {property.lastInspectedLabel.replace('Inspected ', '')}
                                </Text>
                            </View>
                        </Pressable>
                    </View>

                    {/* Report Facility Issue Banner */}
                    <Pressable
                        onPress={() => setReportModalVisible(true)}
                        style={styles.reportBanner}
                    >
                        <View style={styles.reportBannerLeft}>
                            <Ionicons name="warning-outline" size={18} color="#D97706" />
                            <Text style={styles.reportBannerText}>
                                Report Facility Issue to Landlord
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#B45309" />
                    </Pressable>

                    {/* Facility & Utility Infrastructure */}
                    <View style={styles.sectionCard}>
                        <Text style={styles.upperSectionLabel}>
                            FACILITY & UTILITY INFRASTRUCTURE
                        </Text>

                        {property.infrastructure.map((inf) => (
                            <View key={inf.id} style={styles.infraRow}>
                                <View
                                    style={[styles.infraIconBox, { backgroundColor: inf.iconBg }]}
                                >
                                    <Ionicons name={inf.icon} size={18} color={inf.iconColor} />
                                </View>
                                <View style={styles.infraTextBox}>
                                    <Text style={styles.infraTitle}>{inf.title}</Text>
                                    <Text style={styles.infraSub}>{inf.subtitle}</Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* Assigned By Landlord */}
                    <View style={styles.sectionCard}>
                        <Text style={styles.upperSectionLabel}>ASSIGNED BY LANDLORD</Text>
                        <View style={styles.landlordRow}>
                            <View>
                                <Text style={styles.landlordName}>{property.landlordName}</Text>
                                <Text style={styles.landlordPhone}>
                                    {property.landlordPhone}
                                </Text>
                            </View>

                            <Pressable
                                onPress={() =>
                                    navigation.getParent()?.navigate('CaretakerMessages')
                                }
                                style={styles.messageBtn}
                            >
                                <Text style={styles.messageBtnText}>Message</Text>
                            </Pressable>
                        </View>
                    </View>

                    {/* Property Maintenance Tickets */}
                    <Text style={styles.ticketsSectionHeading}>
                        Property Maintenance Tickets ({property.tickets.length})
                    </Text>

                    {property.tickets.length === 0 ? (
                        <View style={styles.emptyTicketsCard}>
                            <Text style={styles.emptyTicketsText}>
                                No open maintenance tickets on this property.
                            </Text>
                        </View>
                    ) : (
                        property.tickets.map((ticket) => {
                            const badge = getStatusBadge(ticket.status);
                            return (
                                <View key={ticket.id} style={styles.ticketCard}>
                                    <Text style={styles.ticketTitle}>{ticket.title}</Text>
                                    <View style={styles.ticketBottomRow}>
                                        <Text style={styles.ticketMeta}>
                                            {ticket.unitLabel} . {ticket.timestampLabel}
                                        </Text>
                                        <View
                                            style={[styles.statusChip, { backgroundColor: badge.bg }]}
                                        >
                                            <View
                                                style={[
                                                    styles.statusDot,
                                                    { backgroundColor: badge.dot },
                                                ]}
                                            />
                                            <Text
                                                style={[styles.statusChipText, { color: badge.text }]}
                                            >
                                                {ticket.status}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            {/* Frame 37: Report Property Issues Modal */}
            <Modal
                visible={reportModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    if (!submittingIssue) {
                        setReportModalVisible(false);
                    }
                }}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.modalBackdrop}
                >
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Report Property Issues</Text>
                            <Pressable
                                onPress={() => setReportModalVisible(false)}
                                disabled={submittingIssue}
                                hitSlop={10}
                            >
                                <Ionicons name="close" size={20} color="#6B7280" />
                            </Pressable>
                        </View>

                        <Text style={styles.inputLabel}>Assigned Property</Text>
                        <View style={styles.readonlyInput}>
                            <Text style={styles.readonlyInputText}>{property.name}</Text>
                        </View>

                        <Text style={styles.inputLabel}>Issue Title</Text>
                        <TextInput
                            value={issueTitle}
                            onChangeText={setIssueTitle}
                            placeholder="e.g., Central generator panel fault"
                            placeholderTextColor="#9CA3AF"
                            editable={!submittingIssue}
                            style={styles.textInput}
                        />

                        <Text style={styles.inputLabel}>
                            Description & Landlord Action Needed
                        </Text>
                        <TextInput
                            value={issueDescription}
                            onChangeText={setIssueDescription}
                            placeholder={`Provide details for ${property.landlordName}...`}
                            placeholderTextColor="#9CA3AF"
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            editable={!submittingIssue}
                            style={[styles.textInput, styles.textArea]}
                        />

                        <Pressable
                            onPress={handleSubmitIssue}
                            disabled={submittingIssue}
                            style={styles.submitModalBtn}
                        >
                            {submittingIssue ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text style={styles.submitModalBtnText}>
                                    Submit & Notify Landlord
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F3FAF4',
    },
    scrollContent: {
        paddingBottom: 110,
    },
    heroWrapper: {
        height: 210,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroScrim: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.38)',
    },
    heroTopBar: {
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    circleBackBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: 'rgba(255,255,255,0.88)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroBottom: {
        position: 'absolute',
        bottom: 14,
        left: 16,
        right: 16,
    },
    unitTag: {
        alignSelf: 'flex-start',
        backgroundColor: '#16A34A',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
        marginBottom: 6,
    },
    unitTagText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    heroTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#FFFFFF',
        marginBottom: 3,
    },
    heroAddressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    heroAddress: {
        fontSize: 11.5,
        color: '#E5E7EB',
    },
    body: {
        padding: 16,
        gap: 12,
    },
    dualCardsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    miniActionCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    miniIconBox: {
        width: 34,
        height: 34,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    miniCardTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#111827',
    },
    miniCardSub: {
        fontSize: 10.5,
        color: '#6B7280',
        marginTop: 1,
    },
    reportBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FEF3C7',
        borderWidth: 1,
        borderColor: '#FDE68A',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    reportBannerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    reportBannerText: {
        fontSize: 12.5,
        fontWeight: '700',
        color: '#B45309',
    },
    sectionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        gap: 10,
    },
    upperSectionLabel: {
        fontSize: 10.5,
        fontWeight: '700',
        color: '#6B7280',
        letterSpacing: 0.4,
    },
    infraRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    infraIconBox: {
        width: 34,
        height: 34,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infraTextBox: {
        flex: 1,
    },
    infraTitle: {
        fontSize: 12.5,
        fontWeight: '700',
        color: '#111827',
    },
    infraSub: {
        fontSize: 11,
        color: '#6B7280',
    },
    landlordRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    landlordName: {
        fontSize: 13.5,
        fontWeight: '700',
        color: '#111827',
    },
    landlordPhone: {
        fontSize: 11,
        color: '#6B7280',
        marginTop: 2,
    },
    messageBtn: {
        backgroundColor: '#DCFCE7',
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 7,
    },
    messageBtnText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#15803D',
    },
    ticketsSectionHeading: {
        fontSize: 13,
        fontWeight: '700',
        color: '#111827',
        marginTop: 4,
    },
    emptyTicketsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        alignItems: 'center',
    },
    emptyTicketsText: {
        fontSize: 12,
        color: '#6B7280',
    },
    ticketCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        gap: 8,
    },
    ticketTitle: {
        fontSize: 12.5,
        fontWeight: '700',
        color: '#111827',
    },
    ticketBottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    ticketMeta: {
        fontSize: 11,
        color: '#6B7280',
    },
    statusChip: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 9,
        paddingVertical: 3,
        gap: 5,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusChipText: {
        fontSize: 10.5,
        fontWeight: '600',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'flex-end',
    },
    modalSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        padding: 20,
        paddingBottom: 32,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    modalTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#111827',
    },
    inputLabel: {
        fontSize: 11.5,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 5,
        marginTop: 10,
    },
    readonlyInput: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    readonlyInputText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#111827',
    },
    textInput: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 13,
        color: '#111827',
    },
    textArea: {
        height: 88,
    },
    submitModalBtn: {
        backgroundColor: '#16A34A',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 18,
    },
    submitModalBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});