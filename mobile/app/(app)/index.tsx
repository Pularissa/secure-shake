import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Switch,
} from "react-native";

import { AuthContext } from "../../context/AuthContext";
import apiClient from "../../utils/api";
import { router } from "expo-router";

const Dashboard = () => {
  const { user, signOut } = useContext(AuthContext);

  const [triggers, setTriggers] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggerActive, setTriggerActive] = useState(true);

  // ✅ FIX: replaced useFocusEffect (causing crash on web)
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const [triggersRes, contactsRes] = await Promise.all([
        apiClient.get("/triggers"),
        apiClient.get("/contacts"),
      ]);

      setTriggers(triggersRes.data || []);
      setContacts(contactsRes.data || []);
    } catch (error: unknown) {
      console.log("[Dashboard error]", error);
      Alert.alert("Error", "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleEmergencyAlert = () => {
    if (!triggerActive) {
      Alert.alert("Alert Disabled", "Enable emergency triggers first");
      return;
    }

    if (contacts.length === 0) {
      Alert.alert(
        "No Contacts",
        "Please add at least one trusted contact"
      );
      return;
    }

    // ✅ FIX: expo-router navigation
    router.push("/emergency");
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/login");
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff6b35" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back</Text>
          <Text style={styles.userName}>{user?.name}</Text>
        </View>

        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>Emergency Status</Text>

          <View style={styles.toggleContainer}>
            <Text style={styles.toggleLabel}>
              {triggerActive ? "Active" : "Inactive"}
            </Text>

            <Switch
              value={triggerActive}
              onValueChange={setTriggerActive}
            />
          </View>
        </View>

        <Text style={styles.statusText}>
          {contacts.length} trusted contact(s)
        </Text>

        <Text style={styles.statusText}>
          {triggers.length} trigger(s) configured
        </Text>
      </View>

      {/* Emergency Button */}
      <TouchableOpacity
        style={[
          styles.emergencyButton,
          !triggerActive && styles.emergencyButtonDisabled,
        ]}
        onPress={handleEmergencyAlert}
        disabled={!triggerActive}
      >
        <Text style={styles.emergencyButtonText}>
          Trigger Emergency Alert
        </Text>
      </TouchableOpacity>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{contacts.length}</Text>
          <Text style={styles.statLabel}>Contacts</Text>

          <TouchableOpacity
            onPress={() => router.push("/contacts")}
          >
            <Text style={styles.statButtonText}>Manage</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{triggers.length}</Text>
          <Text style={styles.statLabel}>Triggers</Text>

          <TouchableOpacity
            onPress={() => router.push("/triggers")}
          >
            <Text style={styles.statButtonText}>Configure</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: "#f9f9f9", paddingHorizontal: 16, }, loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f9f9f9", }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 24, }, greeting: { fontSize: 14, color: "#999", marginBottom: 4, }, userName: { fontSize: 24, fontWeight: "700", color: "#2d1b3d", }, logoutBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#f0f0f0", borderRadius: 6, }, logoutText: { fontSize: 12, color: "#666", fontWeight: "500", }, statusCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: "#ff6b35", }, statusHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12, }, statusTitle: { fontSize: 16, fontWeight: "600", color: "#2d1b3d", }, toggleContainer: { flexDirection: "row", alignItems: "center", gap: 8, }, toggleLabel: { fontSize: 12, color: "#666", fontWeight: "500", }, statusContent: { gap: 8, }, statusText: { fontSize: 14, color: "#555", lineHeight: 20, }, emergencyButton: { backgroundColor: "#ff6b35", borderRadius: 12, paddingVertical: 24, paddingHorizontal: 16, alignItems: "center", marginBottom: 20, shadowColor: "#ff6b35", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8, }, emergencyButtonDisabled: { backgroundColor: "#ccc", shadowOpacity: 0, elevation: 0, }, emergencyButtonText: { fontSize: 18, fontWeight: "700", color: "#fff", marginBottom: 4, }, emergencyButtonSubtext: { fontSize: 12, color: "rgba(255,255,255,0.8)", }, statsContainer: { flexDirection: "row", gap: 12, marginBottom: 20, }, statCard: { flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 16, alignItems: "center", }, statNumber: { fontSize: 28, fontWeight: "700", color: "#ff6b35", marginBottom: 4, }, statLabel: { fontSize: 12, color: "#666", textAlign: "center", marginBottom: 12, }, statButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#f5f5f5", borderRadius: 6, }, statButtonText: { fontSize: 11, color: "#ff6b35", fontWeight: "600", }, infoContainer: { gap: 12, marginBottom: 20, }, infoCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, }, infoIcon: { fontSize: 28, marginBottom: 8, }, infoTitle: { fontSize: 14, fontWeight: "600", color: "#2d1b3d", marginBottom: 4, }, infoText: { fontSize: 12, color: "#666", lineHeight: 18, }, footer: { backgroundColor: "#fff3e0", borderRadius: 12, padding: 16, marginBottom: 32, alignItems: "center", }, footerText: { fontSize: 12, color: "#d97706", textAlign: "center", marginBottom: 12, fontWeight: "500", }, emergencyCallBtn: { backgroundColor: "#ff6b35", paddingHorizontal: 24, paddingVertical: 8, borderRadius: 6, }, emergencyCallText: { color: "#fff", fontWeight: "600", fontSize: 13, }, });

export default Dashboard;