import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, Dimensions, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { borderRadius, colors, spacing } from '../styles/theme';

const { width } = Dimensions.get('window');

export function SplashScreen({ onComplete }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const loaderAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Initial entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Loader bar animation
    Animated.timing(loaderAnim, {
      toValue: width * 0.4,
      duration: 2000,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false, // Cannot use native driver for width
    }).start();

    // Pulse animation
    Animated.loop(
      Animated.parallel([
        Animated.timing(pulseAnim, {
          toValue: 1.5,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Auto complete
    const timer = setTimeout(() => {
      onComplete?.();
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.secondary, '#162133', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />
      
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <View style={styles.logoBadgeContainer}>
          <Animated.View 
            style={[
              styles.pulseRing,
              {
                opacity: pulseOpacity,
                transform: [{ scale: pulseAnim }]
              }
            ]} 
          />
          <View style={styles.logoBadge}>
            <Ionicons name="shield-checkmark" size={60} color={colors.white} />
          </View>
        </View>
        
        <Text style={styles.appName}>SecureShake</Text>
        
        <View style={styles.loaderBarContainer}>
          <Animated.View 
            style={[
              styles.loaderBar, 
              { width: loaderAnim }
            ]} 
          />
        </View>
        
        <Text style={styles.tagline}>Your safety, prioritized.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  logoBadgeContainer: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  logoBadge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: colors.primary,
    zIndex: 1,
  },
  appName: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: 1.5,
  },
  tagline: {
    marginTop: spacing.md,
    fontSize: 16,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  loaderBarContainer: {
    width: width * 0.4,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    marginTop: spacing['2xl'],
    overflow: 'hidden',
  },
  loaderBar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
});
