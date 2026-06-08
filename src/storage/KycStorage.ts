import AsyncStorage from '@react-native-async-storage/async-storage';
import { KycApplication } from '../types/kyc';

const STORAGE_KEY = '@kyc_onboarding_draft';

export const kycStorage = {
  async saveDraft(data: KycApplication): Promise<void> {
    // Redact sensitive inputs from accidental console.logs if wrap layers exist
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  async getDraft(): Promise<KycApplication | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  },
};
