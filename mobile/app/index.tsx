import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function SplashScreen() {
  const router = useRouter();
  const { isSignedIn, isLoading } = useContext(AuthContext);

  useEffect(() => {
    const navigateToAppropriateScreen = () => {
      if (!isLoading) {
        if (isSignedIn) {
          router.replace('/(app)');
        } else {
          router.replace('/(auth)/login');
        }
      }
    };

    const timer = setTimeout(navigateToAppropriateScreen, 2000);
    return () => clearTimeout(timer);
  }, [isLoading, isSignedIn]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoIcon}>🔒</Text>
        </View>
        <Text style={styles.title}>SecureShake</Text>
        <Text style={styles.subtitle}>Your Silent Guardian</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2d1b3d',
    justifyContent: 'center',
    alignItems: 'center'
  },
  content: {
    alignItems: 'center'
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30
  },
  logoIcon: {
    fontSize: 60
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: 0.5
  },
  subtitle: {
    fontSize: 16,
    color: '#ff6b35',
    fontWeight: '500'
  }
});
