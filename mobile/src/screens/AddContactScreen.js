import React, { useState } from 'react';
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
import  client from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

export function AddContactScreen({ onGoBack, onContactAdded }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const nextErrors = {};

    if (!name.trim()) nextErrors.name = 'Full name is required';
    if (!phone.trim()) nextErrors.phone = 'Phone number is required';
    else if (!/^\+?[1-9]\d{7,14}$/.test(phone.replace(/\s+/g, ''))) {
      nextErrors.phone = 'Enter a valid phone number with country code';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      await client.post('/contacts', {
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.trim(),
      });
      Alert.alert('Contact Saved', 'This trusted contact is now ready for emergency alerts.');
      onContactAdded?.();
    } catch (error) {
      Alert.alert(
        'Save Failed',
        error.response?.data?.error || error.response?.data?.message || 'We could not save this contact.'
      );
    } finally {
      setLoading(false);
    }
  };
  const handleCancel = () => {
    if (!name.trim() && !phone.trim() && !relationship.trim()) {
      onGoBack?.();
      return;
    }

    Alert.alert('Discard Changes', 'Do you want to discard this contact draft?', [
      { text: 'Keep Editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onGoBack },
    ]);
  };

  const renderField = ({ label, icon, value, onChangeText, error, ...inputProps }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, error && styles.inputWrapError]}>
        <Ionicons name={icon} size={18} color={colors.textMuted} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={colors.textMuted}
          editable={!loading}
          {...inputProps}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={handleCancel}>
            <Ionicons name="arrow-back" size={20} color={colors.secondary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Contact</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <Ionicons name="person-add-outline" size={30} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Add a trusted person</Text>
          <Text style={styles.heroText}>
            This contact will receive your emergency alert and latest location updates.
          </Text>
        </View>

        <View style={styles.formCard}>
          {renderField({
            label: 'Full Name',
            icon: 'person-outline',
            value: name,
            onChangeText: setName,
            placeholder: 'Jane Doe',
            error: errors.name,
          })}
          {renderField({
            label: 'Phone Number',
            icon: 'call-outline',
            value: phone,
            onChangeText: setPhone,
            placeholder: '+250 7xx xxx xxx',
            keyboardType: 'phone-pad',
            error: errors.phone,
          })}
          {renderField({
            label: 'Relationship',
            icon: 'heart-outline',
            value: relationship,
            onChangeText: setRelationship,
            placeholder: 'Sister, friend, parent',
          })}

          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.primaryButtonText}>Save Contact</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={handleCancel} disabled={loading}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  headerSpacer: {
    width: 44,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  heroIcon: {
    width: 68,
    height: 68,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF1EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  heroTitle: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  heroText: {
    marginTop: spacing.sm,
    textAlign: 'center',
    color: colors.textMuted,
    lineHeight: 22,
  },
  formCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.md,
  },
  fieldGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    marginBottom: spacing.sm,
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  inputWrap: {
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  inputWrapError: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.base,
  },
  errorText: {
    marginTop: spacing.xs,
    color: colors.error,
    fontSize: typography.sizes.xs,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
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
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: colors.text,
    fontWeight: typography.weights.semibold,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
