import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { KycApplication } from '../../types/kyc';

interface Props {
  application: KycApplication;
  dispatch: any;
  onNext: (nextStepId:string) => void;
}

export default function DocumentStep({ application, dispatch, onNext }: Props) {
  const updateType = (type: 'passport' | 'national_id' | 'drivers_license') => {
    dispatch({
      type: 'UPDATE_FIELD',
      payload: {
        document: {
          ...application.document,
          type,
          documentNumber: application.document?.documentNumber || '',
        },
      },
    });
  };

  return (
    <View className="flex-1 justify-between pb-8">
      <View>
        <Text className="text-h2 mb-6">Verify your identity</Text>

        <Text className="input-label">DOCUMENT TYPE</Text>
        <View className="mb-6 flex-row gap-2">
          {['passport', 'national_id', 'drivers_license'].map((doc) => {
            const isSelected = application.document?.type === doc;
            return (
              <TouchableOpacity
                key={doc}
                className={`flex-1 rounded-xl border px-2 py-3 ${isSelected ? 'border-accent bg-surface-highlight' : 'border-border bg-surface'} items-center`}
                onPress={() => updateType(doc as any)}>
                <Text
                  className={`text-xs font-bold ${isSelected ? 'text-accent' : 'text-foreground'}`}>
                  {doc.replace('_', ' ').toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View className="mb-4">
          <Text className="input-label">DOCUMENT NUMBER</Text>
          <TextInput
            className="input-field"
            placeholderTextColor="#a1a1aa"
            value={application.document?.documentNumber || ''}
            onChangeText={(txt) =>
              dispatch({
                type: 'UPDATE_FIELD',
                payload: { document: { ...application.document, documentNumber: txt } },
              })
            }
          />
        </View>
      </View>

      <TouchableOpacity
        className="btn-primary"
        onPress={() => {
          onNext('review');
        }}>
        <Text className="btn-primary-text">Review Application</Text>
      </TouchableOpacity>
    </View>
  );
}
