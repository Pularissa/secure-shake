import React, { useCallback, useState } from 'react';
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

const avatarColor = (name = '') => {
  const palette = ['#FF6B35', '#2EC4B6', '#20304A', '#1F9D55', '#7C3AED'];
  const index = name.length % palette.length;
  return palette[index];
};

export function ContactsScreen({ showBackButton = true, onGoBack, onNavigateToAddContact }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadContacts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await client.get('/contacts');
      setContacts(response.data?.contacts || response.data || []);
    } catch (_error) {
      Alert.alert('Contacts Error', 'We could not load your trusted contacts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [loadContacts])
  );

  const handleDeleteContact = (contactId) => {
    Alert.alert('Delete Contact', 'Remove this trusted contact from your emergency list?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await client.delete(`/contacts/${contactId}`);
            setContacts((prev) =>
              prev.filter((item) => (item._id || item.id) !== contactId)
            );
          } catch (_error) {
            Alert.alert('Delete Failed', 'We could not delete this contact.');
          }
        },
      },
    ]);
  };

  const renderContact = ({ item }) => {
    const id = item._id || item.id;

    return (
      <View style={styles.contactCard}>
        <View style={[styles.avatar, { backgroundColor: avatarColor(item.name) }]}>
          <Text style={styles.avatarText}>{(item.name?.[0] || '?').toUpperCase()}</Text>
        </View>

        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{item.name || 'Unnamed Contact'}</Text>
          <Text style={styles.contactPhone}>{item.phone || 'No phone number'}</Text>
          {item.relationship ? <Text style={styles.relationship}>{item.relationship}</Text> : null}
        </View>

        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteContact(id)}>
          <Ionicons name="trash-outline" size={18} color={colors.error} />
        </TouchableOpacity>
      </View>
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

        <Text style={styles.headerTitle}>Trusted Contacts</Text>

        <TouchableOpacity style={styles.headerButton} onPress={onNavigateToAddContact}>
          <Ionicons name="add" size={22} color={colors.secondary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={contacts}
        renderItem={renderContact}
        keyExtractor={(item, index) => String(item._id || item.id || index)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={54} color={colors.primary} />
            <Text style={styles.emptyTitle}>No trusted contacts yet</Text>
            <Text style={styles.emptyText}>
              Add the people you want SecureShake to notify during an emergency.
            </Text>
            <TouchableOpacity style={styles.addFirstButton} onPress={onNavigateToAddContact}>
              <Text style={styles.addFirstButtonText}>Add First Contact</Text>
            </TouchableOpacity>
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
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  contactCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.md,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.lg,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    color: colors.text,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  contactPhone: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  relationship: {
    marginTop: spacing.xs,
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF6F8',
    alignItems: 'center',
    justifyContent: 'center',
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
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  addFirstButton: {
    marginTop: spacing.xl,
    minHeight: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFirstButtonText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
});
