import { ThemeProvider, DefaultTheme } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'react-native';
import { useContext, useEffect } from 'react';
import { AuthProvider, AuthContext } from '../context/AuthContext';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#ff6b35',
    background: '#ffffff',
    card: '#f5f5f5',
    text: '#2d1b3d',
  }
};

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoading } = useContext(AuthContext);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inAppGroup = segments[0] === '(app)';

    if (!isSignedIn && inAppGroup) {
      router.replace('/login');
    }

    if (isSignedIn && inAuthGroup) {
      router.replace('/');
    }
  }, [isSignedIn, isLoading, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider value={theme}>
        <AuthGate>
          <Stack screenOptions={{ headerShown: false }} />
        </AuthGate>
        <StatusBar barStyle="dark-content" />
      </ThemeProvider>
    </AuthProvider>
  );
}