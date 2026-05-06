import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import client, { clearSession, getProfile, setProfile } from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

const normalizeCount = (payload, fallbackKey) => {
  if (Array.isArray(payload)) return payload.length;
  if (Array.isArray(payload?.[fallbackKey])) return payload[fallbackKey].length;
  return 0;
};

export function DashboardScreen({
  onNavigateToEmergency,
  onNavigateToSettings,
  onNavigateToContacts,
  onNavigateToTriggers,
  onNavigateToHistory,
  onLogout,
}) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    userName: 'User',
    contactsCount: 0,
    triggersCount: 0,
    alertsCount: 0,
  });

  const loadDashboardData = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      let profile = await getProfile();

      if (!profile) {
        const profileResponse = await client.get('/auth/me');
        profile = profileResponse.data.user || profileResponse.data;
        await setProfile(profile);
      }

      const [contactsResponse, triggersResponse, alertsResponse] = await Promise.all([
        client.get('/contacts'),
        client.get('/triggers'),
        client.get('/alerts/history'),
      ]);

      const triggersList = triggersResponse.data.triggers || triggersResponse.data || [];
      const activeTriggers = Array.isArray(triggersList)
        ? triggersList.filter((item) => item.isActive !== false).length
        : 0;
      const alertsList = alertsResponse.data.alerts || alertsResponse.data || [];

      setStats({
        userName:
          profile?.name || profile?.first_name || profile?.firstName || profile?.username || 'User',
        contactsCount: normalizeCount(contactsResponse.data, 'contacts'),
        triggersCount: activeTriggers,
        alertsCount: normalizeCount({ alerts: alertsList }, 'alerts'),
      });
    } catch (error) {
      if (error.response?.status === 401) {
        await clearSession();
        onLogout?.();
        return;
      }

      Alert.alert('Dashboard Error', 'We could not refresh your latest dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [onLogout]);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData])
  );

  const confirmLogout = () => {
    Alert.alert('Logout', 'Do you want to sign out of SecureShake?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await clearSession();
          onLogout?.();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboardData(true)}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.greeting}>Welcome back, {stats.userName}</Text>
            <Text style={styles.subgreeting}>Your contacts and response tools are ready.</Text>
          </View>
          <TouchableOpacity style={styles.iconButton} onPress={onNavigateToSettings}>
            <Ionicons name="settings-outline" size={22} color={colors.secondary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.heroCard} onPress={onNavigateToEmergency} activeOpacity={0.92}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="warning-outline" size={28} color={colors.white} />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroTitle}>Send Emergency Alert</Text>
            <Text style={styles.heroSubtitle}>
              Share your live location and notify trusted contacts right away.
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={22} color={colors.white} />
        </TouchableOpacity>

        <View style={styles.statsGrid}>
          <TouchableOpacity style={styles.statCard} onPress={onNavigateToContacts}>
            <Ionicons name="people-outline" size={22} color={colors.primary} />
            <Text style={styles.statValue}>{stats.contactsCount}</Text>
            <Text style={styles.statLabel}>Trusted Contacts</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statCard} onPress={onNavigateToTriggers}>
            <MaterialCommunityIcons name="gesture-double-tap" size={22} color={colors.accent} />
            <Text style={styles.statValue}>{stats.triggersCount}</Text>
            <Text style={styles.statLabel}>Active Triggers</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.historyCard} onPress={onNavigateToHistory}>
          <View style={styles.historyBadge}>
            <Ionicons name="time-outline" size={20} color={colors.secondary} />
          </View>
          <View style={styles.historyTextBlock}>
            <Text style={styles.historyTitle}>Alert History</Text>
            <Text style={styles.historySubtitle}>
              Review recent alerts, delivery status, and response details.
            </Text>
          </View>
          <View style={styles.historyCountPill}>
            <Text style={styles.historyCountText}>{stats.alertsCount}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>Stay prepared</Text>
          <Text style={styles.tipText}>
            Keep your contacts updated and verify your trigger settings whenever your routine changes.
          </Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Ionicons name="log-out-outline" size={18} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  headerTextBlock: {
    flex: 1,
    paddingRight: spacing.md,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  greeting: {
    color: colors.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  subgreeting: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    lineHeight: 20,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  heroCard: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.lg,
  },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    color: colors.white,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  heroSubtitle: {
    marginTop: spacing.xs,
    color: 'rgba(255,255,255,0.86)',
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  statValue: {
    marginTop: spacing.lg,
    color: colors.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.md,
  },
  historyBadge: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6EDF7',
  },
  historyTextBlock: {
    flex: 1,
  },
  historyTitle: {
    color: colors.text,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.base,
  },
  historySubtitle: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    lineHeight: 20,
  },
  historyCountPill: {
    minWidth: 40,
    paddingHorizontal: spacing.sm,
    height: 32,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1EA',
  },
  historyCountText: {
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  tipCard: {
    marginTop: spacing.xl,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    backgroundColor: '#E8F8F5',
  },
  tipTitle: {
    color: colors.secondary,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  tipText: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  logoutButton: {
    marginTop: spacing.xl,
    minHeight: 52,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: '#F4C7D2',
    backgroundColor: '#FFF6F8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  logoutText: {
    color: colors.error,
    fontWeight: typography.weights.semibold,
  },
});
