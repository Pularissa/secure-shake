import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import client from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

export function EmergencyAlertScreen() {
  const navigation = useNavigation();
  const [countdown, setCountdown] = useState(5);
  const [isSending, setIsSending] = useState(false);
  const hasTriggered = useRef(false);

  const handleEmergencyAlert = useCallback(async () => {
    if (hasTriggered.current) return;
    hasTriggered.current = true;

    try {
      setIsSending(true);
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Location Needed', 'SecureShake needs your location to send an emergency alert.');
        navigation.goBack();
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const payload = {
        location: {
          lat: currentLocation.coords.latitude,
          lng: currentLocation.coords.longitude,
        },
        audioBase64: null,
      };

      const response = await client.post('/alerts/trigger', payload);
      const alertId = response?.data?.alertId || response?.data?.id || response?.data?._id;

      navigation.replace('AlertSending', {
        alertId: alertId || Date.now().toString(),
        location: payload.location,
      });
    } catch (error) {
      Alert.alert(
        'Alert Failed',
        error.response?.data?.message || 'We could not send the emergency alert.'
      );
      hasTriggered.current = false;
      setIsSending(false);
    }
  }, [navigation]);

  useEffect(() => {
    if (hasTriggered.current) return;

    if (countdown <= 0) {
      handleEmergencyAlert();
      return undefined;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, handleEmergencyAlert]);

  const handleCancel = () => {
    if (isSending) return;

    Alert.alert('Cancel Alert', 'Do you want to stop this emergency alert before it sends?', [
      { text: 'Keep Going', style: 'cancel' },
      { text: 'Cancel', style: 'destructive', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.sheet}>
        <View style={styles.iconWrap}>
          <Ionicons name="warning" size={38} color={colors.white} />
        </View>
        <Text style={styles.title}>Emergency alert ready</Text>
        <Text style={styles.subtitle}>
          Your trusted contacts will be notified automatically unless you cancel now.
        </Text>

        <View style={styles.countdownCircle}>
          {isSending ? (
            <ActivityIndicator size="large" color={colors.white} />
          ) : (
            <Text style={styles.countdownText}>{countdown}</Text>
          )}
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={colors.primary} />
            <Text style={styles.infoText}>Live location will be attached to the alert.</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="people-outline" size={18} color={colors.primary} />
            <Text style={styles.infoText}>Trusted contacts receive delivery updates.</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="pulse-outline" size={18} color={colors.primary} />
            <Text style={styles.infoText}>Alert history will track the status automatically.</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel} disabled={isSending}>
          <Text style={styles.cancelButtonText}>Cancel Alert</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    alignSelf: 'center',
  },
  title: {
    marginTop: spacing.lg,
    textAlign: 'center',
    color: colors.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    marginTop: spacing.sm,
    textAlign: 'center',
    color: colors.textMuted,
    lineHeight: 22,
  },
  countdownCircle: {
    alignSelf: 'center',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
  },
  countdownText: {
    color: colors.white,
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
  },
  infoCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    color: colors.text,
    lineHeight: 20,
  },
  cancelButton: {
    marginTop: spacing.xl,
    minHeight: 52,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
});
