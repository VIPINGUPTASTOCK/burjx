import { KycApplication } from '../types/kyc';

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// Local in-memory state mimicking DB
let mockDbApplication: KycApplication = {
  id: 'app_12345',
  status: 'not_started',
  currentStep: 'personal_info',
  updatedAt: new Date().toISOString(),
};

export async function fetchKycApplication(): Promise<KycApplication> {
  await delay();
  return { ...mockDbApplication };
}

export async function saveKycDraft(patch: Partial<KycApplication>): Promise<KycApplication> {
  await delay();
  mockDbApplication = {
    ...mockDbApplication,
    ...patch,
    status: mockDbApplication.status === 'not_started' ? 'draft' : mockDbApplication.status,
    updatedAt: new Date().toISOString(),
  };
  return { ...mockDbApplication };
}

export async function submitKycApplication(applicationId: string): Promise<KycApplication> {
  await delay();

  // Deterministic simulation based on mock values entered
  if (mockDbApplication.personalInfo?.legalName.toLowerCase().includes('fail')) {
    throw new Error('NETWORK_ERR: Service unavailable. Try again.');
  }

  mockDbApplication.status = 'submitted';
  mockDbApplication.currentStep = 'status';
  mockDbApplication.updatedAt = new Date().toISOString();
  return { ...mockDbApplication };
}

// Bounded Polling Strategy (Max 5 attempts to prevent endless loop)
let pollCount = 0;
export async function pollKycStatus(): Promise<KycApplication> {
  await delay(1000);
  pollCount++;

  if (pollCount >= 4) {
    pollCount = 0; // reset
    // Deterministic flow routing based on user input
    let legalName: string | undefined = mockDbApplication.personalInfo?.legalName.toLowerCase() || "";
    if (legalName.includes('reject')) {
      mockDbApplication.status = 'rejected';
      mockDbApplication.rejectionReason = 'Document verification failed completely.';
    } else if (legalName.includes('fix')) {
      mockDbApplication.status = 'requires_more_info';
      mockDbApplication.requiredFields = ['document.documentNumber'];
    } else {
      mockDbApplication.status = 'approved';
    }
  }

  mockDbApplication.updatedAt = new Date().toISOString();
  return { ...mockDbApplication };
}
