import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";

import apiClient from "../../utils/api";
import { useFocusEffect, router } from "expo-router";

const ContactsScreen = () => {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ FIX: correct useFocusEffect import (expo-router / react-navigation)
  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [])
  );

  const loadContacts = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getContacts();
      setContacts(response.data || []);
    } catch (error: any) {
      console.log("[contacts error]", error);
      Alert.alert("Error", "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContact = (contactId: string) => {
    Alert.alert("Delete Contact", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await apiClient.deleteContact(contactId);
            setContacts((prev) =>
              prev.filter((c) => c._id !== contactId)
            );
          } catch (error: any) {
            Alert.alert("Error", "Failed to delete contact");
          }
        },
      },
    ]);
  };

  const renderContact = ({ item }: any) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name?.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.contactDetails}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.contactPhone}>{item.phone}</Text>
          <Text style={styles.contactRelationship}>
            {item.relationship}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDeleteContact(item._id)}
      >
        <Text style={styles.deleteBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff6b35" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Contacts</Text>

        <View style={{ width: 50 }} />
      </View>

      {/* List */}
      {contacts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyTitle}>No contacts yet</Text>
          <Text style={styles.emptyText}>
            Add trusted people to receive alerts
          </Text>
        </View>
      ) : (
        <FlatList
          data={contacts}
          renderItem={renderContact}
          keyExtractor={(item) => item._id}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/add-contact")}
      >
        <Text style={styles.addButtonText}>+ Add Contact</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#f9f9f9', }, loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9f9f9', }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee', }, backButton: { fontSize: 14, color: '#ff6b35', fontWeight: '500', }, headerTitle: { fontSize: 18, fontWeight: '600', color: '#2d1b3d', }, listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100, }, contactCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#6b3f9d', }, contactInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, }, avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#6b3f9d', justifyContent: 'center', alignItems: 'center', }, avatarText: { fontSize: 20, fontWeight: '700', color: '#fff', }, contactDetails: { flex: 1, }, contactName: { fontSize: 14, fontWeight: '600', color: '#2d1b3d', marginBottom: 2, }, contactPhone: { fontSize: 12, color: '#666', marginBottom: 2, }, contactRelationship: { fontSize: 11, color: '#999', fontStyle: 'italic', }, deleteBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#ffebee', justifyContent: 'center', alignItems: 'center', }, deleteBtnText: { fontSize: 18, color: '#ff6b35', fontWeight: '600', }, emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, }, emptyIcon: { fontSize: 64, marginBottom: 16, }, emptyTitle: { fontSize: 18, fontWeight: '600', color: '#2d1b3d', marginBottom: 8, textAlign: 'center', }, emptyText: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20, }, addButton: { position: 'absolute', bottom: 20, left: 16, right: 16, backgroundColor: '#ff6b35', borderRadius: 12, paddingVertical: 16, paddingHorizontal: 16, alignItems: 'center', shadowColor: '#ff6b35', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8, }, addButtonText: { fontSize: 16, fontWeight: '700', color: '#fff', }, });
export default ContactsScreen;