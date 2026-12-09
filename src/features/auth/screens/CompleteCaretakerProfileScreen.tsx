import React, { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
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
import { CaretakerOnboardingStackParamList } from '../types/caretakerOnboarding.types';
import { registerAccount } from '../../../services/auth.service';

type Props = NativeStackScreenProps<
    CaretakerOnboardingStackParamList,
    'CompleteCaretakerProfile'
>;

export const CompleteCaretakerProfileScreen: React.FC<Props> = ({
    navigation,
    route,
}) => {
    const { invitation } = route.params;

    const [inviteToken, setInviteToken] = useState(invitation.inviteCode || '');
    const [fullName, setFullName] = useState(invitation.caretakerFullName || '');
    const [email, setEmail] = useState(invitation.caretakerEmail || '');
    const [phoneNumber, setPhoneNumber] = useState(invitation.caretakerPhone || '+234');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const strengthLevel = useMemo(() => {
        if (!password) return 0;
        let score = 0;
        if (password.length >= 8) score += 1;
        if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;
        return score;
    }, [password]);

    const strengthLabel =
        strengthLevel >= 4
            ? 'Strong'
            : strengthLevel >= 2
                ? 'Medium'
                : strengthLevel === 1
                    ? 'Weak'
                    : '';

    const handleContinue = async () => {
        const trimmedToken = inviteToken.trim();
        if (!trimmedToken) {
            Alert.alert('Missing Invite Token', 'Please enter your caretaker invite token.');
            return;
        }
        if (!fullName.trim() || !email.trim() || !phoneNumber.trim()) {
            Alert.alert('Incomplete Profile', 'Please fill in all contact details.');
            return;
        }
        if (password.length < 8) {
            Alert.alert(
                'Weak Password',
                'Please create a password with at least 8 characters.',
            );
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Password Mismatch', 'Your passwords do not match.');
            return;
        }
        if (!acceptedTerms) {
            Alert.alert(
                'Terms Required',
                'Please accept the RentCheck Terms & Privacy Policy to continue.',
            );
            return;
        }

        const resolvedInvitation = {
            ...invitation,
            inviteCode: trimmedToken,
        };

        setSubmitting(true);
        try {
            const result = await registerAccount({
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                phone: phoneNumber.trim(),
                password,
                role: 'caretaker',
                inviteToken: trimmedToken,
            });

            navigation.navigate('VerifyCaretakerIdentity', {
                invitation: resolvedInvitation,
                profile: {
                    fullName: fullName.trim(),
                    email: email.trim().toLowerCase(),
                    phoneNumber: phoneNumber.trim(),
                    password,
                    confirmPassword,
                    acceptedTerms,
                    devOtp: result.devOtp,
                },
            });
        } catch (error: any) {
            Alert.alert(
                'Registration Failed',
                error?.message ||
                'Unable to create caretaker account. Please verify your invite.',
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.headerRow}>
                        <Pressable
                            onPress={() => navigation.goBack()}
                            style={styles.backButton}
                            accessibilityRole="button"
                            disabled={submitting}
                        >
                            <Ionicons name="chevron-back" size={20} color="#111827" />
                        </Pressable>
                        <View style={styles.headerTextBox}>
                            <Text style={styles.headerTitle}>Complete Caretaker Profile</Text>
                            <Text style={styles.headerSubtitle}>
                                Confirm your invited contact details and set a secure password.
                            </Text>
                        </View>
                    </View>

                    {/* Linked Account Banner */}
                    <LinearGradient
                        colors={['#02281E', '#055C46']}
                        locations={[0.0789, 0.9211]}
                        start={{ x: 0, y: 0.401 }}
                        end={{ x: 1, y: 0.599 }}
                        style={styles.linkedBanner}
                    >
                        <View>
                            <Text style={styles.linkedTitle}>Linked Caretaker Account</Text>
                            <Text style={styles.linkedSub}>
                                Caretaker Invite ({inviteToken.trim() || 'Pending'}) ·{' '}
                                <Text style={styles.linkedInviter}>{invitation.inviterName}</Text>
                            </Text>
                        </View>
                        <Ionicons name="lock-closed-outline" size={18} color="#86EFAC" />
                    </LinearGradient>

                    {/* Form Card */}
                    <View style={styles.card}>
                        <Text style={styles.label}>Invite Token</Text>
                        <TextInput
                            value={inviteToken}
                            onChangeText={setInviteToken}
                            placeholder="Paste caretaker invite token"
                            placeholderTextColor="#9CA3AF"
                            autoCapitalize="none"
                            autoCorrect={false}
                            style={styles.input}
                            editable={!submitting}
                        />

                        <Text style={styles.label}>Full Legal Name</Text>
                        <TextInput
                            value={fullName}
                            onChangeText={setFullName}
                            placeholder="Enter full name"
                            placeholderTextColor="#9CA3AF"
                            style={styles.input}
                            editable={!submitting}
                        />

                        <Text style={styles.label}>Email Address</Text>
                        <TextInput
                            value={email}
                            onChangeText={setEmail}
                            placeholder="caretaker@example.com"
                            placeholderTextColor="#9CA3AF"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            style={styles.input}
                            editable={!submitting}
                        />

                        <Text style={styles.label}>Phone Number (+234)</Text>
                        <TextInput
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            placeholder="+2348022222222"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="phone-pad"
                            style={styles.input}
                            editable={!submitting}
                        />

                        <Text style={styles.label}>Create Password</Text>
                        <View style={styles.passwordWrapper}>
                            <TextInput
                                value={password}
                                onChangeText={setPassword}
                                placeholder="••••••••••••"
                                placeholderTextColor="#9CA3AF"
                                secureTextEntry={!showPassword}
                                style={styles.passwordInput}
                                editable={!submitting}
                            />
                            <Pressable onPress={() => setShowPassword((p) => !p)}>
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={18}
                                    color="#6B7280"
                                />
                            </Pressable>
                        </View>

                        {/* Strength Bars */}
                        <View style={styles.strengthRow}>
                            {[1, 2, 3, 4].map((bar) => (
                                <View
                                    key={bar}
                                    style={[
                                        styles.strengthSegment,
                                        strengthLevel >= bar && styles.strengthSegmentActive,
                                    ]}
                                />
                            ))}
                            {!!strengthLabel && (
                                <Text style={styles.strengthText}>{strengthLabel}</Text>
                            )}
                        </View>

                        <Text style={styles.label}>Confirm Password</Text>
                        <View style={styles.passwordWrapper}>
                            <TextInput
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholder="••••••••••••"
                                placeholderTextColor="#9CA3AF"
                                secureTextEntry={!showConfirmPassword}
                                style={styles.passwordInput}
                                editable={!submitting}
                            />
                            <Pressable onPress={() => setShowConfirmPassword((p) => !p)}>
                                <Ionicons
                                    name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={18}
                                    color="#6B7280"
                                />
                            </Pressable>
                        </View>
                    </View>

                    {/* Locked Account Category Row */}
                    <View style={styles.categoryCard}>
                        <View style={styles.categoryLeft}>
                            <Ionicons
                                name="shield-checkmark-outline"
                                size={18}
                                color="#1B6622"
                            />
                            <Text style={styles.categoryLabel}>Account Category</Text>
                        </View>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryBadgeText}>
                                Caretaker (Locked by Invite)
                            </Text>
                        </View>
                    </View>

                    {/* Terms Checkbox */}
                    <Pressable
                        onPress={() => setAcceptedTerms((prev) => !prev)}
                        style={styles.termsRow}
                        disabled={submitting}
                    >
                        <Ionicons
                            name={acceptedTerms ? 'checkbox' : 'square-outline'}
                            size={20}
                            color="#1B6622"
                        />
                        <Text style={styles.termsText}>
                            I confirm my assigned property details and agree to RentCheck's{' '}
                            <Text style={styles.termsBold}>Terms & Privacy Policy</Text>.
                        </Text>
                    </Pressable>

                    {/* Submit CTA */}
                    <Pressable
                        onPress={handleContinue}
                        disabled={submitting}
                        style={({ pressed }) => [
                            styles.primaryButton,
                            (pressed || submitting) && styles.pressed,
                        ]}
                        accessibilityRole="button"
                    >
                        {submitting ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                            <>
                                <Text style={styles.primaryButtonText}>
                                    Continue to Verification
                                </Text>
                                <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
                            </>
                        )}
                    </Pressable>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    flex: { flex: 1 },
    safeArea: {
        flex: 1,
        backgroundColor: '#F3FAF4',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 14,
        paddingBottom: 32,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        marginBottom: 16,
    },
    backButton: {
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundColor: '#E5EFE7',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    headerTextBox: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 19,
        fontFamily: 'Inter_500Medium',
        color: '#111827',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#4B5563',
        marginTop: 2,
        lineHeight: 17,
    },
    linkedBanner: {
        backgroundColor: '#134E24',
        borderRadius: 14,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    linkedTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#86EFAC',
        marginBottom: 2,
    },
    linkedSub: {
        fontSize: 11,
        color: '#E5E7EB',
    },
    linkedInviter: {
        fontWeight: '700',
        color: '#FFFFFF',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 12,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: '#4B5563',
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 11,
        fontSize: 13,
        color: '#111827',
    },
    passwordWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 10,
        paddingHorizontal: 12,
    },
    passwordInput: {
        flex: 1,
        paddingVertical: 11,
        fontSize: 13,
        color: '#111827',
    },
    strengthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        marginBottom: 4,
    },
    strengthSegment: {
        flex: 1,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#E5E7EB',
    },
    strengthSegmentActive: {
        backgroundColor: '#22C55E',
    },
    strengthText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#16A34A',
        marginLeft: 4,
    },
    categoryCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    categoryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    categoryLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#374151',
    },
    categoryBadge: {
        backgroundColor: '#F0FDF4',
        borderWidth: 1,
        borderColor: '#BBF7D0',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    categoryBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#166534',
    },
    termsRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        marginBottom: 18,
    },
    termsText: {
        flex: 1,
        fontSize: 12,
        color: '#4B5563',
        lineHeight: 17,
    },
    termsBold: {
        fontWeight: '700',
        color: '#111827',
    },
    primaryButton: {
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
        fontSize: 14,
        fontWeight: '700',
    },
    pressed: {
        opacity: 0.9,
    },
});