import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import client, { clearSession, getProfile, setProfile } from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

export function SettingsScreen({ showBackButton = true, onGoBack, onLogout }) {
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setLocalProfile] = useState({
    name: '',
    email: '',
    phone: '',
    emergencyNumber: '',
  });

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const cached = await getProfile();
      if (cached) {
        setLocalProfile((prev) => ({
          ...prev,
          name: cached.name || '',
          email: cached.email || '',
          phone: cached.phone || '',
          emergencyNumber: cached.emergencyNumber || '',
        }));
      }

      const response = await client.get('/auth/me');
      const user = response.data.user || response.data;
      setLocalProfile({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        emergencyNumber: user?.emergencyNumber || '',
      });
      await setProfile(user);
    } catch (_error) {
      Alert.alert('Settings Error', 'We could not load your profile information.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const updateField = (key, value) => {
    setLocalProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await client.put('/auth/me', {
        name: profile.name,
        phone: profile.phone,
        emergencyNumber: profile.emergencyNumber,
      });
      const updatedUser = response.data.user || response.data;
      await setProfile(updatedUser);
      setLocalProfile({
        name: updatedUser?.name || '',
        email: updatedUser?.email || profile.email,
        phone: updatedUser?.phone || '',
        emergencyNumber: updatedUser?.emergencyNumber || '',
      });
      setEditMode(false);
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (error) {
      Alert.alert(
        'Save Failed',
        error.response?.data?.error || error.response?.data?.message || 'We could not save your changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Do you want to sign out of SecureShake?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          onLogout?.();
        },
      },
    ]);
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
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerSide}>
            {showBackButton ? (
              <TouchableOpacity style={styles.headerButton} onPress={onGoBack}>
                <Ionicons name="arrow-back" size={20} color={colors.secondary} />
              </TouchableOpacity>
            ) : null}
          </View>
          <Text style={styles.headerTitle}>Settings</Text>
          <TouchableOpacity style={styles.headerButton} onPress={() => setEditMode((prev) => !prev)}>
            <Ionicons name={editMode ? 'close-outline' : 'create-outline'} size={20} color={colors.secondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileBadge}>
            <Ionicons name="person-outline" size={30} color={colors.primary} />
          </View>
          <Text style={styles.profileTitle}>{profile.name || 'SecureShake User'}</Text>
          <Text style={styles.profileSubtitle}>{profile.email || 'No email available'}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Profile Information</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, !editMode && styles.readonlyInput]}
              value={profile.name}
              onChangeText={(value) => updateField('name', value)}
              editable={editMode}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput style={[styles.input, styles.readonlyInput]} value={profile.email} editable={false} />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={[styles.input, !editMode && styles.readonlyInput]}
              value={profile.phone}
              onChangeText={(value) => updateField('phone', value)}
              editable={editMode}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Emergency Number</Text>
            <TextInput
              style={[styles.input, !editMode && styles.readonlyInput]}
              value={profile.emergencyNumber}
              onChangeText={(value) => updateField('emergencyNumber', value)}
              editable={editMode}
              keyboardType="phone-pad"
            />
          </View>

          {editMode ? (
            <TouchableOpacity
              style={[styles.primaryButton, saving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryButtonText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={colors.error} />
          <Text style={styles.logoutButtonText}>Logout</Text>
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
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  profileBadge: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF1EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  profileTitle: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  profileSubtitle: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  formCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.md,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.base,
    marginBottom: spacing.lg,
  },
  fieldGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    marginBottom: spacing.sm,
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  input: {
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    color: colors.text,
  },
  readonlyInput: {
    color: colors.textMuted,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  logoutButton: {
    marginTop: spacing.xl,
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: '#FFF6F8',
    borderWidth: 1,
    borderColor: '#F4C7D2',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  logoutButtonText: {
    color: colors.error,
    fontWeight: typography.weights.semibold,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
