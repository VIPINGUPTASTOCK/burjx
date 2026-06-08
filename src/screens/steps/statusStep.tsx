import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { KycApplication } from '../../types/kyc';

interface Props {
  application: KycApplication;
  onRetry: () => void;
}

export default function StatusStep({ application, onRetry }: Props) {
  return (
    <View className="flex-1 items-center justify-center pb-12">
      {application.status === 'submitted' && (
        <View className="items-center">
          <ActivityIndicator size="large" color="#cdff00" className="mb-6" />
          <Text className="text-h2 text-center">Processing Verification</Text>
          <Text className="text-body mt-2 text-center">
            We are checking your documents securely. This usually takes a few seconds.
          </Text>
        </View>
      )}

      {application.status === 'approved' && (
        <View className="bg-surface w-full items-center rounded-3xl border border-[#cdff00]/30 p-8">
          <Text className="mb-4 text-6xl">✅</Text>
          <Text className="text-h2 text-accent text-center">Identity Verified</Text>
          <Text className="text-body mt-2 text-center">
            Welcome to BurjX. Your account limits have been increased and you are ready to trade.
          </Text>
        </View>
      )}

      {application.status === 'rejected' && (
        <View className="bg-surface w-full items-center rounded-3xl border border-red-500/30 p-8">
          <Text className="mb-4 text-6xl">❌</Text>
          <Text className="text-h2 text-center text-red-500">Verification Failed</Text>
          <Text className="text-body mt-2 mb-6 text-center">
            {application.rejectionReason ||
              'We could not verify your identity with the provided documents.'}
          </Text>
          <TouchableOpacity className="btn-secondary w-full" onPress={onRetry}>
            <Text className="btn-secondary-text text-foreground">Contact Support</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
