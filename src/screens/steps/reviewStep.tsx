import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { KycApplication } from '../../types/kyc';

interface Props {
  application: KycApplication;
  dispatch: any; // Used to navigate back to fix fields
  onSubmit: () => void;
}

export default function ReviewStep({ application, onSubmit, dispatch }: Props) {
  const DataRow = ({ label, value }: { label: string; value?: string }) => (
    <View className="border-border flex-row justify-between border-b py-3">
      <Text className="text-muted">{label}</Text>
      <Text className="text-foreground font-medium">{value || 'Missing'}</Text>
    </View>
  );

  return (
    <View className="flex-1 justify-between pb-8">
      <ScrollView className="flex-1">
        <Text className="text-h2 mb-6">Review your details</Text>

        <View className="bg-surface border-border mb-4 rounded-2xl border p-4">
          <Text className="text-accent mb-2 font-bold">Personal Info</Text>
          <DataRow label="Legal Name" value={application.personalInfo?.legalName} />
          <DataRow label="Date of Birth" value={application.personalInfo?.dateOfBirth} />
          <DataRow label="Nationality" value={application.personalInfo?.nationality} />
        </View>

        <View className="bg-surface border-border mb-4 rounded-2xl border p-4">
          <Text className="text-accent mb-2 font-bold">Address</Text>
          <DataRow label="Country" value={application.address?.country} />
          <DataRow label="City" value={application.address?.city} />
          <DataRow label="Line 1" value={application.address?.line1} />
        </View>

        <View className="bg-surface border-border rounded-2xl border p-4">
          <Text className="text-accent mb-2 font-bold">Document</Text>
          <DataRow label="Type" value={application.document?.type?.replace('_', ' ')} />
          <DataRow label="Number" value={application.document?.documentNumber} />
        </View>
      </ScrollView>

      <View className="mt-4">
        <TouchableOpacity className="btn-primary" onPress={onSubmit}>
          <Text className="btn-primary-text">Submit Application</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
