import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProfile } from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

const openEmergencyCall = () => {
  Linking.openURL('tel:112').catch(() => {});
};

const formatCoordinate = (value) => (typeof value === 'number' ? value.toFixed(4) : 'Unavailable');

const InfoRow = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const CompletedItem = ({ title, description }) => (
  <View style={styles.completedItem}>
    <View style={styles.checkWrap}>
      <Ionicons name="checkmark" size={16} color={colors.white} />
    </View>
    <View style={styles.completedTextWrap}>
      <Text style={styles.completedTitle}>{title}</Text>
      <Text style={styles.completedDescription}>{description}</Text>
    </View>
  </View>
);

const AlertSuccess = ({ route, navigation }) => {
  const { alertId, location } = route.params ?? {};
  const [profile, setLocalProfile] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      const userProfile = await getProfile();
      setLocalProfile(userProfile);
    };

    loadProfile();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.successBadge}>
            <Ionicons name="shield-checkmark" size={40} color={colors.white} />
          </View>
          <Text style={styles.title}>Alert sent successfully</Text>
          <Text style={styles.subtitle}>
            Your emergency alert was created and the follow-up flow has been recorded.
          </Text>
        </View>

        <View style={styles.card}>
          <InfoRow label="Status" value="Delivered" />
          <InfoRow label="Time Sent" value={new Date().toLocaleTimeString()} />
          <InfoRow label="Alert ID" value={alertId ? String(alertId).slice(0, 12) : 'Pending'} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>What just happened</Text>
          <CompletedItem
            title="Trusted contacts notified"
            description="The alert flow has started and history records are ready for review."
          />
          <CompletedItem
            title="Location attached"
            description={`${formatCoordinate(location?.lat)}, ${formatCoordinate(location?.lng)}`}
          />
          <CompletedItem
            title="Dashboard can refresh"
            description="Returning home will show updated counts and current user info."
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Logged in profile</Text>
          <InfoRow label="Name" value={profile?.name || 'SecureShake User'} />
          <InfoRow label="Email" value={profile?.email || 'Not available'} />
          <InfoRow label="Phone" value={profile?.phone || 'Not available'} />
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('MainTabs', { screen: 'DashboardTab' })}
        >
          <Text style={styles.primaryButtonText}>Back to Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('MainTabs', { screen: 'HistoryTab' })}
        >
          <Text style={styles.secondaryButtonText}>View Alert History</Text>
        </TouchableOpacity>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Still need urgent help?</Text>
          <TouchableOpacity style={styles.callButton} onPress={openEmergencyCall}>
            <Ionicons name="call-outline" size={18} color={colors.white} />
            <Text style={styles.callButtonText}>Call Emergency Services</Text>
          </TouchableOpacity>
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
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.md,
  },
  successBadge: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.full,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    color: colors.text,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  completedItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  checkWrap: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedTextWrap: {
    flex: 1,
  },
  completedTitle: {
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  completedDescription: {
    color: colors.textMuted,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  primaryButton: {
    marginTop: spacing.xl,
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  secondaryButton: {
    marginTop: spacing.md,
    minHeight: 52,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  secondaryButtonText: {
    color: colors.secondary,
    fontWeight: typography.weights.bold,
  },
  footerCard: {
    marginTop: spacing.xl,
    backgroundColor: '#FFF1EA',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  footerTitle: {
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  callButton: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  callButtonText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
});

export default AlertSuccess;
