import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { KycApplication } from '../../types/kyc';

interface Props {
  application: KycApplication;
  dispatch: any;
  onNext: (nextStepId: string) => void;
}

export default function AddressStep({ application, dispatch, onNext }: Props) {
  const updateField = (field: string, value: string) => {
    dispatch({
      type: 'UPDATE_FIELD',
      payload: { address: { ...application.address, [field]: value } },
    });
  };

  return (
    <View className="flex-1 justify-between pb-8">
      <View>
        <Text className="text-h2 mb-6">Where do you live?</Text>

        <View className="mb-4">
          <Text className="input-label">COUNTRY</Text>
          <TextInput
            className="input-field"
            placeholderTextColor="#a1a1aa"
            value={application.address?.country || ''}
            onChangeText={(txt) => updateField('country', txt)}
          />
        </View>

        <View className="mb-4">
          <Text className="input-label">CITY</Text>
          <TextInput
            className="input-field"
            placeholderTextColor="#a1a1aa"
            value={application.address?.city || ''}
            onChangeText={(txt) => updateField('city', txt)}
          />
        </View>

        <View className="mb-4">
          <Text className="input-label">STREET ADDRESS (LINE 1)</Text>
          <TextInput
            className="input-field"
            placeholderTextColor="#a1a1aa"
            value={application.address?.line1 || ''}
            onChangeText={(txt) => updateField('line1', txt)}
          />
        </View>
      </View>

      <TouchableOpacity
        className="btn-primary"
        onPress={() => {
          onNext('document');
        }}>
        <Text className="btn-primary-text">Continue to Document</Text>
      </TouchableOpacity>
    </View>
  );
}
