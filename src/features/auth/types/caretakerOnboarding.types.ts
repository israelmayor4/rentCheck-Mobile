export type CaretakerPermission =
  | 'Maintenance Ops'
  | 'Tenant Directory'
  | 'Property Viewing'
  | 'Inspections'
  | 'Resident Chat';

export interface AssignedPropertySummary {
  id: string;
  name: string;
  address: string;
  unitsCount: number;
}

export interface CaretakerInvitationDetails {
  inviteCode: string;
  inviterName: string;
  caretakerFullName: string;
  caretakerEmail: string;
  caretakerPhone: string;
  roleLabel: string;
  assignedProperties: AssignedPropertySummary[];
  grantedPermissions: CaretakerPermission[];
}

export interface CaretakerProfileFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
  devOtp?: string;
}

export type CaretakerOnboardingStackParamList = {
  CaretakerInviteLanding: { invitation?: CaretakerInvitationDetails } | undefined;
  CaretakerSignIn: { invitation: CaretakerInvitationDetails };
  CompleteCaretakerProfile: { invitation: CaretakerInvitationDetails };
  VerifyCaretakerIdentity: {
    invitation: CaretakerInvitationDetails;
    profile: CaretakerProfileFormData;
  };
  CaretakerActivated: {
    invitation: CaretakerInvitationDetails;
    profile?: CaretakerProfileFormData;
  };
  CaretakerDashboard: undefined;
};