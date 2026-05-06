import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import socketService from '../services/socket';
import { getToken } from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

const STATUS_PROGRESS = {
  pending: 20,
  processing: 45,
  sending: 75,
  sent: 100,
  failed: 100,
};

const AlertSending = ({ route, navigation }) => {
  const { alertId, location } = route.params ?? {};
  const [userToken, setUserToken] = useState(null);
  const [progress, setProgress] = useState(12);
  const [status, setStatus] = useState('pending');
  const hasCompleted = useRef(false);

  useEffect(() => {
    const loadToken = async () => {
      const token = await getToken();
      setUserToken(token);
    };

    loadToken();
  }, []);

  useEffect(() => {
    const advanceTimeout = setInterval(() => {
      setProgress((current) => (current >= 92 ? current : current + 12));
    }, 700);

    const completeTimeout = setTimeout(() => {
      if (hasCompleted.current) return;
      hasCompleted.current = true;
      setStatus('sent');
      setProgress(100);
      navigation.replace('AlertSuccess', { alertId, location });
    }, 4200);

    return () => {
      clearInterval(advanceTimeout);
      clearTimeout(completeTimeout);
    };
  }, [alertId, location, navigation]);

  useEffect(() => {
    if (!userToken || !alertId) return;

    socketService.connect(userToken);
    socketService.onAlertUpdate((data) => {
      if (data.alertId !== alertId) return;

      const nextStatus = data.status || 'pending';
      setStatus(nextStatus);
      setProgress(data.progress ?? STATUS_PROGRESS[nextStatus] ?? 12);

      if (nextStatus === 'sent' && !hasCompleted.current) {
        hasCompleted.current = true;
        navigation.replace('AlertSuccess', { alertId, location });
      }
    });

    return () => {
      socketService.disconnect();
    };
  }, [alertId, location, navigation, userToken]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons name="paper-plane-outline" size={34} color={colors.primary} />
          </View>
          <Text style={styles.title}>Sending your alert</Text>
          <Text style={styles.subtitle}>
            SecureShake is updating trusted contacts and checking delivery status.
          </Text>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{progress}% complete</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Current status</Text>
            <Text style={styles.infoValue}>{status.toUpperCase()}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Live location</Text>
            <Text style={styles.infoValue}>
              {location?.lat?.toFixed?.(4) ?? '0.0000'}, {location?.lng?.toFixed?.(4) ?? '0.0000'}
            </Text>
          </View>

          <View style={styles.stepsBox}>
            <View style={styles.stepRow}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.accent} />
              <Text style={styles.stepText}>Alert created and queued</Text>
            </View>
            <View style={styles.stepRow}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.accent} />
              <Text style={styles.stepText}>Contacts and alert history being updated</Text>
            </View>
            <View style={styles.stepRow}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.accent} />
              <Text style={styles.stepText}>Dashboard will refresh when you return</Text>
            </View>
          </View>

          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF1EA',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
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
  progressContainer: {
    marginVertical: spacing.xl,
  },
  progressBar: {
    height: 10,
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  progressText: {
    marginTop: spacing.sm,
    textAlign: 'right',
    color: colors.textMuted,
  },
  infoCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    marginBottom: spacing.xs,
  },
  infoValue: {
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  stepsBox: {
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepText: {
    flex: 1,
    color: colors.text,
  },
});

export default AlertSending;
