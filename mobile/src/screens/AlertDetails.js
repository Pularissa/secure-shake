import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import client from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

const formatDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : 'Unknown time';
};

const DetailRow = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const AlertDetails = ({ route, navigation }) => {
  const routeAlert = route.params?.alert || null;
  const alertId = route.params?.alertId || routeAlert?._id || routeAlert?.id;
  const [alertItem, setAlertItem] = useState(routeAlert);
  const [loading, setLoading] = useState(!routeAlert);

  useEffect(() => {
    const loadAlertDetails = async () => {
      if (!alertId || routeAlert) return;

      try {
        setLoading(true);
        const response = await client.get(`/alerts/${alertId}`);
        setAlertItem(response.data.alert || response.data);
      } catch (error) {
        Alert.alert('Alert Details Error', error.response?.data?.error || 'We could not load this alert.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    loadAlertDetails();
  }, [alertId, navigation, routeAlert]);

  const handleDelete = () => {
    Alert.alert('Delete Alert', 'Remove this alert record from history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await client.delete(`/alerts/${alertId}`);
            navigation.goBack();
          } catch (error) {
            Alert.alert('Delete Failed', error.response?.data?.error || 'We could not delete this alert.');
          }
        },
      },
    ]);
  };

  const openMap = () => {
    const lat = alertItem?.location?.lat;
    const lng = alertItem?.location?.lng;
    if (typeof lat !== 'number' || typeof lng !== 'number') return;

    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`).catch(() => {});
  };

  if (loading || !alertItem) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const locationText =
    alertItem.location?.address ||
    (alertItem.location?.lat && alertItem.location?.lng
      ? `${alertItem.location.lat.toFixed(4)}, ${alertItem.location.lng.toFixed(4)}`
      : 'Location unavailable');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={colors.secondary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Alert Details</Text>
          <TouchableOpacity style={styles.headerButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusBadge}>
            <Ionicons
              name={String(alertItem.status).toLowerCase() === 'failed' ? 'close-circle' : 'checkmark-circle'}
              size={34}
              color={colors.white}
            />
          </View>
          <Text style={styles.statusTitle}>{String(alertItem.status || 'pending')}</Text>
          <Text style={styles.statusTime}>{formatDate(alertItem.triggeredAt || alertItem.createdAt)}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Alert Information</Text>
          <DetailRow label="Alert ID" value={String(alertId || '').slice(0, 16) || 'Unavailable'} />
          <DetailRow label="Status" value={String(alertItem.status || 'pending')} />
          <DetailRow label="Triggered At" value={formatDate(alertItem.triggeredAt || alertItem.createdAt)} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Location</Text>
          <DetailRow label="Last Known Location" value={locationText} />
          <TouchableOpacity style={styles.secondaryButton} onPress={openMap}>
            <Text style={styles.secondaryButtonText}>Open in Map</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Contacts Notified</Text>
          {(alertItem.notifiedContacts || []).length ? (
            (alertItem.notifiedContacts || []).map((contact, index) => (
              <View key={`${contact.name}-${index}`} style={styles.contactRow}>
                <View style={styles.contactBadge}>
                  <Text style={styles.contactBadgeText}>{(contact.name?.[0] || '?').toUpperCase()}</Text>
                </View>
                <View style={styles.contactTextWrap}>
                  <Text style={styles.contactName}>{contact.name || 'Unknown contact'}</Text>
                  <Text style={styles.contactMeta}>
                    {contact.phone || 'No number'} · {contact.notificationType || 'notification'} ·{' '}
                    {contact.deliveryStatus || 'pending'}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No contact delivery data is available for this alert.</Text>
          )}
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
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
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
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  statusBadge: {
    width: 76,
    height: 76,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  statusTitle: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    textTransform: 'capitalize',
  },
  statusTime: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  card: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  detailRow: {
    paddingVertical: spacing.sm,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    marginBottom: spacing.xs,
  },
  detailValue: {
    color: colors.text,
    fontWeight: typography.weights.semibold,
    lineHeight: 20,
  },
  secondaryButton: {
    marginTop: spacing.md,
    minHeight: 48,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: colors.secondary,
    fontWeight: typography.weights.bold,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  contactBadge: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactBadgeText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  contactTextWrap: {
    flex: 1,
  },
  contactName: {
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  contactMeta: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    lineHeight: 20,
  },
  emptyText: {
    color: colors.textMuted,
  },
});

export default AlertDetails;
