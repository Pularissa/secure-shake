import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import * as Location from 'expo-location';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/api';

const { width } = Dimensions.get('window');

const EmergencyAlert = ({ navigation }) => {
  const { user } = useAuth();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [countdownStart, setCountdownStart] = useState(false);
  const [countdown, setCountdown] = useState(3);

  // Countdown effect
  useEffect(() => {
    if (!countdownStart) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          triggerEmergencyAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [countdownStart]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to send an emergency alert');
        return null;
      }

      const userLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        lat: userLocation.coords.latitude,
        lng: userLocation.coords.longitude,
      };
    } catch (error) {
      console.log('[v0] Location error:', error.message);
      Alert.alert('Error', 'Failed to get your location');
      return null;
    }
  };

  const triggerEmergencyAlert = async () => {
    try {
      setLoading(true);

      // Get current location
      const userLocation = await getLocation();
      if (!userLocation) {
        setCountdownStart(false);
        setCountdown(3);
        setLoading(false);
        return;
      }

      setLocation(userLocation);

      // Trigger alert via API
      const response = await apiClient.triggerAlert({
        location: userLocation,
        audioBase64: null, // In a full implementation, would record and include audio
      });

      console.log('[v0] Alert triggered:', response.data);

      // Navigate to sending screen
      navigation.replace('alert-sending', {
        alertId: response.data.alertId,
        location: userLocation,
      });
    } catch (error) {
      console.log('[v0] Alert trigger error:', error.message);
      Alert.alert('Error', 'Failed to send emergency alert. Please try again.');
      setCountdownStart(false);
      setCountdown(3);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (countdownStart) {
      setCountdownStart(false);
      setCountdown(3);
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Alert</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {!countdownStart ? (
          <>
            {/* Icon and Description */}
            <View style={styles.iconContainer}>
              <View style={styles.bellIcon}>
                <Text style={styles.bellText}>🔔</Text>
              </View>
            </View>

            <Text style={styles.title}>Send Emergency Alert</Text>
            <Text style={styles.subtitle}>
              Your trusted contacts will be notified immediately with your location
            </Text>

            {/* Alert Details */}
            <View style={styles.detailsContainer}>
              <View style={styles.detail}>
                <Text style={styles.detailIcon}>📍</Text>
                <Text style={styles.detailText}>Your location will be shared</Text>
              </View>
              <View style={styles.detail}>
                <Text style={styles.detailIcon}>📱</Text>
                <Text style={styles.detailText}>SMS alerts will be sent to {user?.emergencyContacts?.length || 1} contacts</Text>
              </View>
              <View style={styles.detail}>
                <Text style={styles.detailIcon}>⏱️</Text>
                <Text style={styles.detailText}>Alert is sent immediately</Text>
              </View>
            </View>

            {/* Warning */}
            <View style={styles.warningBox}>
              <Text style={styles.warningTitle}>⚠️ Are you sure?</Text>
              <Text style={styles.warningText}>
                Emergency alerts should only be triggered when you need immediate help.
              </Text>
            </View>

            {/* Action Buttons */}
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => setCountdownStart(true)}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.confirmButtonText}>Send Alert</Text>
                  <Text style={styles.confirmButtonSubtext}>3 second countdown</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* Countdown Screen */}
            <View style={styles.countdownContainer}>
              <View style={styles.countdownCircle}>
                <Text style={styles.countdownText}>{countdown}</Text>
              </View>
              <Text style={styles.countdownLabel}>Sending alert...</Text>
              <Text style={styles.countdownSubtext}>Tap to cancel</Text>
            </View>

            <TouchableOpacity
              style={styles.cancelCountdownBtn}
              onPress={() => {
                setCountdownStart(false);
                setCountdown(3);
              }}
            >
              <Text style={styles.cancelCountdownText}>Cancel Alert</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Emergency Call Option */}
      <View style={styles.emergencyCallBox}>
        <Text style={styles.emergencyCallTitle}>In Immediate Danger?</Text>
        <TouchableOpacity style={styles.callButton}>
          <Text style={styles.callButtonText}>Call 911</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d1b3d',
  },
  cancelBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  cancelText: {
    fontSize: 14,
    color: '#ff6b35',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 32,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  bellIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff3e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellText: {
    fontSize: 44,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2d1b3d',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  detailsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailIcon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
  detailText: {
    flex: 1,
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
  warningBox: {
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#d97706',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 12,
    color: '#b8860b',
    lineHeight: 16,
  },
  confirmButton: {
    backgroundColor: '#ff6b35',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  confirmButtonSubtext: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  countdownContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  countdownCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#ff6b35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  countdownText: {
    fontSize: 64,
    fontWeight: '700',
    color: '#fff',
  },
  countdownLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 4,
  },
  countdownSubtext: {
    fontSize: 12,
    color: '#666',
  },
  cancelCountdownBtn: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  cancelCountdownText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ff6b35',
  },
  emergencyCallBox: {
    backgroundColor: '#ffe8d6',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#ffd4a3',
    alignItems: 'center',
  },
  emergencyCallTitle: {
    fontSize: 13,
    color: '#d97706',
    fontWeight: '500',
    marginBottom: 8,
  },
  callButton: {
    backgroundColor: '#ff6b35',
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 6,
  },
  callButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default EmergencyAlert;
