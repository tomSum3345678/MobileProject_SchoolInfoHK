import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/useAppTheme';
import { useSchoolStore } from '@/store/useSchoolStore';

export default function RootLayout() {
  const { isDark, colors } = useAppTheme();
  const fetchSchools = useSchoolStore((s) => s.fetchSchools);

  useEffect(() => {
    void fetchSchools(false);
  }, [fetchSchools]);

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="school/[id]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
