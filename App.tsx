
import { StatusBar } from 'expo-status-bar';

import './global.css';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import KycScreen from '@/src/screens/KycScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <KycScreen></KycScreen>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
