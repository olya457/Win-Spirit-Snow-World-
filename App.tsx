import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/store/AppStore';
import { Splash, Onboarding } from './src/screens/Welcome';
import { AppNavigator } from './src/navigation/AppNavigator';
import { MotionProvider } from './src/components/Motion';
import { colors, styles } from './src/theme';
function AppContent() {
  const { state, ready, error, retry } = useApp();
  const [finished, setFinished] = useState(false);
  const complete = useCallback(() => setFinished(true), []);
  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      {!finished ? (
        <Splash onComplete={complete} />
      ) : !ready ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <ActivityIndicator color={colors.blue} />
        </View>
      ) : state.onboarded ? (
        <AppNavigator />
      ) : (
        <Onboarding />
      )}
      {error && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (ready) {
              retry().catch(() => {});
            }
          }}
          style={{
            position: 'absolute',
            top: 60,
            left: 16,
            right: 16,
            padding: 14,
            backgroundColor: '#602c53',
            borderRadius: 12,
          }}
        >
          <Text style={styles.text}>{error}</Text>
        </Pressable>
      )}
    </View>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <MotionProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </MotionProvider>
    </SafeAreaProvider>
  );
}
