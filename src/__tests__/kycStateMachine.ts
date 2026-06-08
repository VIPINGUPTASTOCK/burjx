import { kycReducer, initialState, validateStep } from '../machine/kycStateMachine';
import { KycApplication } from '../types/kyc';
import { describe, test, expect } from '@jest/globals';
describe('KYC State Machine Unit Tests Matrix', () => {
  test('Step Validation works accurately for empty values', () => {
    const emptyApp: KycApplication = {
      id: '1',
      status: 'not_started',
      currentStep: 'personal_info',
      updatedAt: '',
    };
    const missingFields = validateStep('personal_info', emptyApp);
    expect(missingFields).toContain('personalInfo.legalName');
  });

  test('Conflict resolution: Server terminal state takes absolute precedence', () => {
    const localDraft: KycApplication = {
      id: '1',
      status: 'draft',
      currentStep: 'address',
      updatedAt: '2026-06-05T12:00:00.000Z',
      personalInfo: { legalName: 'New Local Name', dateOfBirth: '1990', nationality: 'US' },
    };
    const remoteApprovedServer: KycApplication = {
      id: '1',
      status: 'approved',
      currentStep: 'status',
      updatedAt: '2026-06-01T12:00:00.000Z',
    };

    const state = kycReducer(initialState, {
      type: 'INIT_SUCCESS',
      payload: { local: localDraft, remote: remoteApprovedServer },
    });

    // Output status local change drop karke strictly approved follow karega
    expect(state.application.status).toBe('approved');
  });

  test('Requires More Info fallback step assignment evaluates correctly', () => {
    const remoteInfoRequested: KycApplication = {
      id: '1',
      status: 'requires_more_info',
      currentStep: 'review',
      requiredFields: ['document.documentNumber'],
      updatedAt: '2026-06-05T12:00:00.000Z',
    };

    const state = kycReducer(initialState, {
      type: 'INIT_SUCCESS',
      payload: { local: null, remote: remoteInfoRequested },
    });

    expect(state.application.currentStep).toBe('document');
  });
});
