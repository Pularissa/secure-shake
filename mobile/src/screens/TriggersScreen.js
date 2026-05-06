import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import client from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

export function TriggersScreen({ showBackButton = true, onGoBack }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shakeTriggerActive, setShakeTriggerActive] = useState(true);
  const [tapTriggerActive, setTapTriggerActive] = useState(false);
  const [shakeSensitivity, setShakeSensitivity] = useState(7);
  const [tapCount, setTapCount] = useState(3);

  const loadTriggers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await client.get('/triggers');
      const triggers = response.data.triggers || response.data || [];
      const shake = triggers.find((item) => item.triggerType === 'shake');
      const tap = triggers.find((item) => item.triggerType === 'tap');

      if (shake) {
        setShakeTriggerActive(shake.isActive !== false);
        setShakeSensitivity(shake.sensitivity || 7);
      }

      if (tap) {
        setTapTriggerActive(tap.isActive === true);
        setTapCount(tap.tapCount || 3);
      }
    } catch (_error) {
      Alert.alert('Triggers Error', 'We could not load your trigger settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTriggers();
    }, [loadTriggers])
  );

  const handleSave = async () => {
    try {
      setSaving(true);
      await Promise.all([
        client.post('/triggers', {
          triggerType: 'shake',
          isActive: shakeTriggerActive,
          sensitivity: shakeSensitivity,
        }),
        client.post('/triggers', {
          triggerType: 'tap',
          isActive: tapTriggerActive,
          tapCount,
        }),
      ]);

      Alert.alert('Saved', 'Trigger settings updated successfully.');
    } catch (error) {
      Alert.alert(
        'Save Failed',
        error.response?.data?.error || error.response?.data?.message || 'We could not save your trigger settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  const sensitivityLabel =
    shakeSensitivity <= 3 ? 'Easy to trigger' : shakeSensitivity <= 7 ? 'Balanced sensitivity' : 'Hard to trigger';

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
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerSide}>
            {showBackButton ? (
              <TouchableOpacity style={styles.headerButton} onPress={onGoBack}>
                <Ionicons name="arrow-back" size={20} color={colors.secondary} />
              </TouchableOpacity>
            ) : null}
          </View>
          <Text style={styles.headerTitle}>Emergency Triggers</Text>
          <View style={styles.headerSide} />
        </View>

        <View style={styles.triggerCard}>
          <View style={styles.triggerHeader}>
            <View style={styles.triggerTitleRow}>
              <MaterialCommunityIcons name="gesture-swipe" size={22} color={colors.primary} />
              <Text style={styles.triggerTitle}>Shake Detection</Text>
            </View>
            <Switch
              value={shakeTriggerActive}
              onValueChange={setShakeTriggerActive}
              trackColor={{ false: colors.border, true: '#FFC5B2' }}
              thumbColor={shakeTriggerActive ? colors.primary : colors.surface}
            />
          </View>
          {shakeTriggerActive ? (
            <>
              <Text style={styles.settingText}>Sensitivity: {shakeSensitivity}/10</Text>
              <Slider
                minimumValue={1}
                maximumValue={10}
                step={1}
                value={shakeSensitivity}
                onValueChange={setShakeSensitivity}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
              />
              <Text style={styles.helperText}>{sensitivityLabel}</Text>
            </>
          ) : (
            <Text style={styles.helperText}>Shake trigger is currently disabled.</Text>
          )}
        </View>

        <View style={styles.triggerCard}>
          <View style={styles.triggerHeader}>
            <View style={styles.triggerTitleRow}>
              <MaterialCommunityIcons name="gesture-double-tap" size={22} color={colors.accent} />
              <Text style={styles.triggerTitle}>Tap Trigger</Text>
            </View>
            <Switch
              value={tapTriggerActive}
              onValueChange={setTapTriggerActive}
              trackColor={{ false: colors.border, true: '#B7EEE7' }}
              thumbColor={tapTriggerActive ? colors.accent : colors.surface}
            />
          </View>
          {tapTriggerActive ? (
            <View style={styles.chipRow}>
              {[2, 3, 4, 5].map((count) => (
                <TouchableOpacity
                  key={count}
                  style={[styles.chip, tapCount === count && styles.chipActive]}
                  onPress={() => setTapCount(count)}
                >
                  <Text style={[styles.chipText, tapCount === count && styles.chipTextActive]}>
                    {count} taps
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Text style={styles.helperText}>Tap trigger is currently disabled.</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.saveButtonText}>Save Trigger Settings</Text>
          )}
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
  triggerCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  triggerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  triggerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  triggerTitle: {
    color: colors.text,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  settingText: {
    marginTop: spacing.lg,
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  helperText: {
    marginTop: spacing.sm,
    color: colors.textMuted,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    minHeight: 40,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontWeight: typography.weights.medium,
  },
  chipTextActive: {
    color: colors.white,
  },
  saveButton: {
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
