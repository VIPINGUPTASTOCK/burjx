import React, { useEffect, useReducer } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { initialState, kycReducer, validateStep } from '../machine/kycStateMachine';
import {
  fetchKycApplication,
  pollKycStatus,
  saveKycDraft,
  submitKycApplication,
} from '../services/fakeKycService';
import { kycStorage } from '../storage/KycStorage';

// Import sub-screens
import { PersonalInfoStep } from './steps/personalInfoStep';
import AddressStep from './steps/addressStep';
import DocumentStep from './steps/documentStep';
import ReviewStep from './steps/reviewStep';
import StatusStep from './steps/statusStep';

export default function KycScreen() {
  const [state, dispatch] = useReducer(kycReducer, initialState);
  const { application, isLoading, error, isPolling } = state;

  // 1. Initialization Sync
  useEffect(() => {
    async function bootstrap() {
      dispatch({ type: 'INIT_START' });
      try {
        const localDraft = await kycStorage.getDraft();
        const remoteStatus = await fetchKycApplication();
        dispatch({ type: 'INIT_SUCCESS', payload: { local: localDraft, remote: remoteStatus } });
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to sync initialization.' });
      }
    }
    bootstrap();
  }, []);

  // 2. Polling Engine
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPolling) {
      let counter = 0;
      const poll = async () => {
        if (counter >= 5) {
          dispatch({ type: 'SET_ERROR', payload: 'Polling timeout. Please refresh.' });
          return;
        }
        try {
          const res = await pollKycStatus();
          dispatch({ type: 'POLL_UPDATE', payload: res });
          if (res.status === 'submitted') {
            counter++;
            timer = setTimeout(poll, 2000);
          }
        } catch {
          dispatch({ type: 'SET_ERROR', payload: 'Polling failed connection.' });
        }
      };
      timer = setTimeout(poll, 2000);
    }
    return () => clearTimeout(timer);
  }, [isPolling]);

  // 3. Step Transition Handler
  const handleNext = async (nextStepId: 'address' | 'document' | 'review') => {
    dispatch({ type: 'SET_LOADING', newIsLoading: true });
    const stepErrors = validateStep(application.currentStep, application);
    if (stepErrors.length > 0) {
      dispatch({ type: 'SET_ERROR', payload: `Required: ${stepErrors.join(', ')}` });
      return;
    }

    try {
      await kycStorage.saveDraft(application);
      const savedRemote = await saveKycDraft(application);
      dispatch({ type: 'SAVE_SUCCESS', payload: savedRemote });
      dispatch({ type: 'SET_STEP', payload: nextStepId });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to save progress.' });
    }
  };

  const handleSubmit = async () => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const finalState = await submitKycApplication(application.id);
      await kycStorage.saveDraft(finalState);
      dispatch({ type: 'SUBMIT_SUCCESS', payload: finalState });
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', payload: err.message || 'Submission failed.' });
    }
  };

  if (isLoading) {
    return (
      <View className="layout-screen items-center justify-center">
        <ActivityIndicator size="large" color="#cdff00" />
      </View>
    );
  }

  return (
    <View className="layout-container pt-12">
      <View className="mb-6">
        <Text className="text-h1">Verification</Text>
        <Text className="text-muted">
          Step: {application.currentStep.replace('_', ' ').toUpperCase()}
        </Text>
        {error && <Text className="mt-2 font-medium text-red-500">{error}</Text>}
      </View>

      <View className="flex-1">
        {application.currentStep === 'personal_info' && (
          <PersonalInfoStep
            application={application}
            dispatch={dispatch}
            onNext={() => handleNext('address')}
          />
        )}
        {application.currentStep === 'address' && (
          <AddressStep
            application={application}
            dispatch={dispatch}
            onNext={() => handleNext('document')}
          />
        )}
        {application.currentStep === 'document' && (
          <DocumentStep
            application={application}
            dispatch={dispatch}
            onNext={() => handleNext('review')}
          />
        )}
        {application.currentStep === 'review' && (
          <ReviewStep application={application} onSubmit={handleSubmit} dispatch={dispatch} />
        )}
        {application.currentStep === 'status' && (
          <StatusStep application={application} onRetry={handleSubmit} />
        )}
      </View>
    </View>
  );
}
