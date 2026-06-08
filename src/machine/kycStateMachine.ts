import { KycApplication, KycRequiredField, KycStep } from '../types/kyc';

export interface State {
  application: KycApplication;
  isLoading: boolean;
  error: string | null;
  isPolling: boolean;
}

export type Action =
  | { type: 'INIT_START' }
  | { type: 'SET_LOADING'; newIsLoading: boolean }
  | { type: 'INIT_SUCCESS'; payload: { local: KycApplication | null; remote: KycApplication } }
  | { type: 'UPDATE_FIELD'; payload: Partial<KycApplication> }
  | { type: 'SAVE_SUCCESS'; payload: KycApplication }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS'; payload: KycApplication }
  | { type: 'POLL_UPDATE'; payload: KycApplication }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_STEP'; payload: KycStep };

export const initialState: State = {
  application: { id: '', status: 'not_started', currentStep: 'personal_info', updatedAt: '' },
  isLoading: false,
  error: null,
  isPolling: false,
};

// Step Validation Rules Helper
export function validateStep(step: KycStep, app: KycApplication): string[] {
  const errors: string[] = [];
  if (step === 'personal_info') {
    if (!app.personalInfo?.legalName) errors.push('personalInfo.legalName');
    if (!app.personalInfo?.dateOfBirth) errors.push('personalInfo.dateOfBirth');
    if (!app.personalInfo?.nationality) errors.push('personalInfo.nationality');
  }
  if (step === 'address') {
    if (!app.address?.country) errors.push('address.country');
    if (!app.address?.city) errors.push('address.city');
    if (!app.address?.line1) errors.push('address.line1');
  }
  if (step === 'document') {
    if (!app.document?.type) errors.push('document.type');
    if (!app.document?.documentNumber) errors.push('document.documentNumber');
  }
  return errors;
}

// Router helper if "requires_more_info" triggered
export function getRouteForRequiredFields(fields: KycRequiredField[]): KycStep {
  if (fields.some((f) => f.startsWith('personalInfo'))) return 'personal_info';
  if (fields.some((f) => f.startsWith('address'))) return 'address';
  if (fields.some((f) => f.startsWith('document'))) return 'document';
  return 'review';
}

export function kycReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INIT_START':
    case 'SUBMIT_START':
      return { ...state, isLoading: true, error: null };
    case 'SET_LOADING':
      return { ...state, isLoading: action.newIsLoading };
    case 'INIT_SUCCESS': {
      const { local, remote } = action.payload;

      // RULE: Server status final hai (submitted/approved/rejected), local overwrite nahi karega.
      if (['submitted', 'approved', 'rejected'].includes(remote.status)) {
        return { ...state, application: remote, isLoading: false };
      }

      // RULE: Server state requires_more_info, route to missing field step
      if (remote.status === 'requires_more_info' && remote.requiredFields) {
        const nextStep = getRouteForRequiredFields(remote.requiredFields);
        return { ...state, application: { ...remote, currentStep: nextStep }, isLoading: false };
      }

      // Conflict strategy: Remote draft state vs Local draft state (Newer timestamp wins)
      // if (local && new Date(local.updatedAt) > new Date(remote.updatedAt)) {
      //   return { ...state, application: local, isLoading: false };
      // }
      if (local ) {
        return { ...state, application: local, isLoading: false };
      }

      return { ...state, application: remote, isLoading: false };
    }

    case 'UPDATE_FIELD':
      // Prevent editing if application state is terminal
      if (['submitted', 'approved', 'rejected'].includes(state.application.status)) {
        return state;
      }
      return {
        ...state,
        application: {
          ...state.application,
          ...action.payload,
          updatedAt: new Date().toISOString(),
        },
      };

    case 'SAVE_SUCCESS':
      return { ...state, application: action.payload, isLoading: false };

    case 'SUBMIT_SUCCESS':
      return { ...state, application: action.payload, isLoading: false, isPolling: true };

    case 'POLL_UPDATE': {
      const updatedApp = action.payload;
      const isStillPolling = updatedApp.status === 'submitted';

      let targetStep = updatedApp.currentStep;
      if (updatedApp.status === 'requires_more_info' && updatedApp.requiredFields) {
        targetStep = getRouteForRequiredFields(updatedApp.requiredFields);
      }

      return {
        ...state,
        application: { ...updatedApp, currentStep: targetStep },
        isPolling: isStillPolling,
      };
    }

    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false, isPolling: false };

    case 'SET_STEP':
      return { ...state, application: { ...state.application, currentStep: action.payload } };

    default:
      return state;
  }
}
