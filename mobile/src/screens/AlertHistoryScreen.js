import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import client from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

const normalizeStatus = (status = '') => String(status).toLowerCase();

const isSentStatus = (status) => ['sent', 'success', 'delivered'].includes(normalizeStatus(status));

const formatTime = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Unknown time';

  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
};

export function AlertHistoryScreen({ showBackButton = true, onGoBack, onSelectAlert }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await client.get('/alerts/history');
      setAlerts(response.data?.alerts || response.data || []);
    } catch (_error) {
      Alert.alert('Alert History Error', 'We could not load your alert history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAlerts();
    }, [loadAlerts])
  );

  const filteredAlerts = useMemo(() => {
    return alerts.filter((item) => {
      const status = normalizeStatus(item.status);
      if (filter === 'sent') return isSentStatus(status);
      if (filter === 'failed') return !isSentStatus(status);
      return true;
    });
  }, [alerts, filter]);

  const handleDeleteAlert = (alertId) => {
    Alert.alert('Delete Alert', 'Remove this alert record from history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await client.delete(`/alerts/${alertId}`);
            setAlerts((prev) => prev.filter((item) => (item._id || item.id) !== alertId));
          } catch (_error) {
            Alert.alert('Delete Failed', 'We could not delete that alert.');
          }
        },
      },
    ]);
  };

  const renderAlert = ({ item }) => {
    const sent = isSentStatus(item.status);
    const alertId = item._id || item.id;
    const locationText =
      item.location?.address ||
      (item.location?.lat && item.location?.lng
        ? `${item.location.lat.toFixed(4)}, ${item.location.lng.toFixed(4)}`
        : item.location || 'Location unavailable');

    return (
      <TouchableOpacity style={styles.alertCard} onPress={() => onSelectAlert?.(item)} activeOpacity={0.9}>
        <View style={[styles.statusBadge, { backgroundColor: sent ? '#E8F8F0' : '#FFF6F8' }]}>
          <Ionicons
            name={sent ? 'checkmark-circle' : 'close-circle'}
            size={22}
            color={sent ? colors.success : colors.error}
          />
        </View>

        <View style={styles.alertInfo}>
          <View style={styles.alertHeader}>
            <Text style={styles.alertTitle}>{sent ? 'Alert Delivered' : 'Alert Issue'}</Text>
            <Text style={styles.alertTime}>{formatTime(item.triggeredAt || item.sentAt || item.createdAt)}</Text>
          </View>
          <Text style={styles.alertStatus}>{normalizeStatus(item.status || 'pending')}</Text>
          <Text style={styles.alertLocation} numberOfLines={2}>
            {locationText}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteAlert(alertId)}
        >
          <Ionicons name="trash-outline" size={18} color={colors.error} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide}>
          {showBackButton ? (
            <TouchableOpacity style={styles.headerButton} onPress={onGoBack}>
              <Ionicons name="arrow-back" size={20} color={colors.secondary} />
            </TouchableOpacity>
          ) : null}
        </View>
        <Text style={styles.headerTitle}>Alert History</Text>
        <View style={styles.headerSide} />
      </View>

      <View style={styles.filterRow}>
        {['all', 'sent', 'failed'].map((value) => (
          <TouchableOpacity
            key={value}
            style={[styles.filterChip, filter === value && styles.filterChipActive]}
            onPress={() => setFilter(value)}
          >
            <Text style={[styles.filterChipText, filter === value && styles.filterChipTextActive]}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredAlerts}
        renderItem={renderAlert}
        keyExtractor={(item, index) => String(item._id || item.id || index)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={54} color={colors.primary} />
            <Text style={styles.emptyTitle}>No alert records yet</Text>
            <Text style={styles.emptyText}>
              When you send an emergency alert, its latest status will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  headerSide: {
    width: 44,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  filterChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  filterChipText: {
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  filterChipTextActive: {
    color: colors.white,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  alertCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.md,
  },
  statusBadge: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  alertInfo: {
    flex: 1,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  alertTitle: {
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
  alertTime: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
  },
  alertStatus: {
    marginTop: spacing.xs,
    color: colors.primary,
    fontWeight: typography.weights.semibold,
    textTransform: 'capitalize',
  },
  alertLocation: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF6F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
  emptyState: {
    marginTop: spacing['3xl'],
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    marginTop: spacing.lg,
    color: colors.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    marginTop: spacing.sm,
    textAlign: 'center',
    color: colors.textMuted,
    lineHeight: 22,
  },
});
