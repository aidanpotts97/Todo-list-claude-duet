import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { observe } from '@/lib/observe';

SplashScreen.preventAutoHideAsync();

// SDK 58: one configure() call, before screens mount. Each later call replaces the whole config.
// Debug builds do not send metrics unless dispatchInDebug is true. Leave it off for a store build.
// Skipped in Expo Go, which has no Observe module (see src/lib/observe.ts).
observe?.Observe.configure({
  integrations: { 'expo-router': true },
});

function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack>
        <Stack.Screen name="index" options={{ title: 'To-dos', headerLargeTitle: true }} />
      </Stack>
    </ThemeProvider>
  );
}

export default observe ? observe.ObserveRoot.wrap(RootLayout) : RootLayout;
