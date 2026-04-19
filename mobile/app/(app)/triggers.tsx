import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
  Slider,
  useFocusEffect,
} from "react-native";
import { apiClient } from "../../utils/api";

const TriggersScreen = ({ navigation }) => {
  const [triggers, setTriggers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shakeTrigger, setShakeTrigger] = useState(null);
  const [tapTrigger, setTapTrigger] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadTriggers();
    }, []),
  );

  const loadTriggers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getTriggers();
      const allTriggers = response.data || [];
      setTriggers(allTriggers);

      const shake = allTriggers.find((t) => t.triggerType === "shake");
      const tap = allTriggers.find((t) => t.triggerType === "tap");

      setShakeTrigger(shake || null);
      setTapTrigger(tap || null);
    } catch (error) {
      console.log("[v0] Load triggers error:", error.message);
      Alert.alert("Error", "Failed to load triggers");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTrigger = async (triggerType, data) => {
    try {
      if (triggerType === "shake" && shakeTrigger) {
        await apiClient.updateTrigger(shakeTrigger._id, data);
        setShakeTrigger({ ...shakeTrigger, ...data });
      } else if (triggerType === "tap" && tapTrigger) {
        await apiClient.updateTrigger(tapTrigger._id, data);
        setTapTrigger({ ...tapTrigger, ...data });
      } else {
        const newTrigger = await apiClient.createTrigger({
          triggerType,
          ...data,
        });
        if (triggerType === "shake") setShakeTrigger(newTrigger.data);
        else setTapTrigger(newTrigger.data);
      }
      Alert.alert("Success", "Trigger configuration saved");
    } catch (error) {
      console.log("[v0] Save trigger error:", error.message);
      Alert.alert("Error", "Failed to save trigger");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff6b35" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Triggers</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Shake Detection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔄 Shake Detection</Text>
        <View style={styles.triggerCard}>
          <View style={styles.triggerHeader}>
            <Text style={styles.triggerName}>Shake Phone Vigorously</Text>
            <Switch
              value={shakeTrigger?.isActive || false}
              onValueChange={(value) => {
                handleSaveTrigger("shake", { isActive: value });
              }}
              trackColor={{ false: "#ddd", true: "#ff6b35" }}
              thumbColor={shakeTrigger?.isActive ? "#ff6b35" : "#f4f3f4"}
            />
          </View>
          <Text style={styles.triggerDescription}>
            Shake your phone 3 times in quick succession to trigger an emergency
            alert
          </Text>

          <View style={styles.settingGroup}>
            <Text style={styles.settingLabel}>Sensitivity</Text>
            <View style={styles.sensitivityContainer}>
              <Text style={styles.sensitivityLabel}>Less</Text>
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={10}
                step={1}
                value={shakeTrigger?.sensitivity || 5}
                onValueChange={(value) => {
                  handleSaveTrigger("shake", { sensitivity: value });
                }}
                minimumTrackTintColor="#ff6b35"
                maximumTrackTintColor="#ddd"
                thumbTintColor="#ff6b35"
              />
              <Text style={styles.sensitivityLabel}>More</Text>
            </View>
            <Text style={styles.settingValue}>
              Level {shakeTrigger?.sensitivity || 5}
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>💡</Text>
            <Text style={styles.infoText}>
              Higher sensitivity means you need to shake less forcefully to
              trigger an alert
            </Text>
          </View>
        </View>
      </View>

      {/* Tap Pattern */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👆 Tap Gesture</Text>
        <View style={styles.triggerCard}>
          <View style={styles.triggerHeader}>
            <Text style={styles.triggerName}>Triple Tap Power Button</Text>
            <Switch
              value={tapTrigger?.isActive || false}
              onValueChange={(value) => {
                handleSaveTrigger("tap", { isActive: value });
              }}
              trackColor={{ false: "#ddd", true: "#ff6b35" }}
              thumbColor={tapTrigger?.isActive ? "#ff6b35" : "#f4f3f4"}
            />
          </View>
          <Text style={styles.triggerDescription}>
            Triple tap the power button to trigger an emergency alert
          </Text>

          <View style={styles.settingGroup}>
            <Text style={styles.settingLabel}>Number of Taps</Text>
            <View style={styles.tapButtonContainer}>
              {[2, 3, 4, 5].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.tapButton,
                    (tapTrigger?.tapCount || 3) === num &&
                      styles.tapButtonActive,
                  ]}
                  onPress={() => {
                    handleSaveTrigger("tap", { tapCount: num });
                  }}
                >
                  <Text
                    style={[
                      styles.tapButtonText,
                      (tapTrigger?.tapCount || 3) === num &&
                        styles.tapButtonTextActive,
                    ]}
                  >
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>💡</Text>
            <Text style={styles.infoText}>
              You must complete all {tapTrigger?.tapCount || 3} taps within 2
              seconds to trigger an alert
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>Quick Tips</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>✓</Text>
          <Text style={styles.tipText}>
            You can enable multiple triggers at the same time
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>✓</Text>
          <Text style={styles.tipText}>
            Test your triggers in a safe environment first
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>✓</Text>
          <Text style={styles.tipText}>
            Triggers only work when you have the app running
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    fontSize: 14,
    color: "#ff6b35",
    fontWeight: "500",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2d1b3d",
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2d1b3d",
    marginBottom: 12,
  },
  triggerCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#ff6b35",
  },
  triggerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  triggerName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2d1b3d",
  },
  triggerDescription: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
    marginBottom: 16,
  },
  settingGroup: {
    marginVertical: 12,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2d1b3d",
    marginBottom: 8,
  },
  sensitivityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  sensitivityLabel: {
    fontSize: 11,
    color: "#999",
    fontWeight: "500",
  },
  slider: {
    flex: 1,
    height: 40,
  },
  settingValue: {
    fontSize: 12,
    color: "#ff6b35",
    fontWeight: "600",
    textAlign: "center",
  },
  tapButtonContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  tapButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  tapButtonActive: {
    borderColor: "#ff6b35",
    backgroundColor: "#ffe8d6",
  },
  tapButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999",
  },
  tapButtonTextActive: {
    color: "#ff6b35",
  },
  infoBox: {
    backgroundColor: "#f0f4ff",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  infoIcon: {
    fontSize: 14,
    marginTop: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: "#2d1b3d",
    lineHeight: 16,
  },
  tipsSection: {
    paddingHorizontal: 16,
    marginVertical: 20,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2d1b3d",
    marginBottom: 12,
  },
  tipCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  tipIcon: {
    fontSize: 14,
    color: "#6b3f9d",
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: "#555",
    lineHeight: 16,
  },
});

export default TriggersScreen;
