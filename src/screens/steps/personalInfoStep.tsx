import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { KycApplication } from '../../types/kyc';

interface Props {
  application: KycApplication;
  dispatch: any;
  onNext: (nextStepId:string) => void;
}

export function PersonalInfoStep({ application, dispatch, onNext }: Props) {
  const updateField = (field: string, value: string) => {
    dispatch({
      type: 'UPDATE_FIELD',
      payload: { personalInfo: { ...application.personalInfo, [field]: value } },
    });
  };

  return (
    <View className="flex-1 justify-between pb-8">
      <View>
        <Text className="text-h2 mb-6">Tell us about yourself</Text>

        <View className="mb-4">
          <Text className="input-label">LEGAL FULL NAME</Text>
          <TextInput
            className="input-field"
            placeholder="John Doe"
            placeholderTextColor="#a1a1aa"
            value={application.personalInfo?.legalName || ''}
            onChangeText={(txt) => updateField('legalName', txt)}
          />
        </View>

        <View className="mb-4">
          <Text className="input-label">DATE OF BIRTH</Text>
          <TextInput
            className="input-field"
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#a1a1aa"
            value={application.personalInfo?.dateOfBirth || ''}
            onChangeText={(txt) => updateField('dateOfBirth', txt)}
          />
        </View>

        <View className="mb-4">
          <Text className="input-label">NATIONALITY</Text>
          <TextInput
            className="input-field"
            placeholder="e.g. US, IN, UAE"
            placeholderTextColor="#a1a1aa"
            value={application.personalInfo?.nationality || ''}
            onChangeText={(txt) => updateField('nationality', txt)}
          />
        </View>
      </View>

      <TouchableOpacity className="btn-primary" onPress={()=>{
        onNext('address');
      }}>
        <Text className="btn-primary-text">Continue to Address</Text>
      </TouchableOpacity>
    </View>
  );
}
