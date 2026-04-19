import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

const AlertSuccess = ({ route, navigation }) => {
  const { alertId, location } = route.params;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Icon */}
      <View style={styles.iconContainer}>
        <View style={styles.successIcon}>
          <Text style={styles.iconText}>✈️</Text>
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title}>Alert Sent!</Text>
      <Text style={styles.subtitle}>Your emergency contacts have been notified</Text>

      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Status</Text>
          <Text style={styles.statusValue}>Alert Sent Successfully</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Time Sent</Text>
          <Text style={styles.statusValue}>{new Date().toLocaleTimeString()}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Alert ID</Text>
          <Text style={styles.statusValue}>{alertId?.substring(0, 8)}...</Text>
        </View>
      </View>

      {/* What's Happening */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What's Happening Now</Text>
        <View style={styles.itemList}>
          <View style={styles.listItem}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>Contacts Notified</Text>
              <Text style={styles.itemDescription}>Your trusted contacts have been notified via SMS</Text>
            </View>
          </View>

          <View style={styles.listItem}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>Location Shared</Text>
              <Text style={styles.itemDescription}>
                Your location ({location?.lat?.toFixed(2)}, {location?.lng?.toFixed(2)}) is being shared
              </Text>
            </View>
          </View>

          <View style={styles.listItem}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>Audio Recording</Text>
              <Text style={styles.itemDescription}>Ambient audio is being recorded and stored securely</Text>
            </View>
          </View>

          <View style={styles.listItem}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>Help on the Way</Text>
              <Text style={styles.itemDescription}>Your contacts will reach out to you soon</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Offline & Connectivity Section */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Offline & Connectivity</Text>
        <View style={styles.infoContent}>
          <Text style={styles.infoBullet}>✓ Offline SMS Mode</Text>
          <Text style={styles.infoDescription}>If internet is unavailable, alerts will be sent via SMS only</Text>
        </View>
      </View>

      {/* Profile Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Information</Text>
        <View style={styles.profileCard}>
          <View style={styles.profileItem}>
            <Text style={styles.profileLabel}>Your Name</Text>
            <Text style={styles.profileValue}>Jane Doe</Text>
          </View>
          <View style={styles.profileDivider} />
          <View style={styles.profileItem}>
            <Text style={styles.profileLabel}>Phone Number</Text>
            <Text style={styles.profileValue}>(250) 729 876 460</Text>
          </View>
          <View style={styles.profileDivider} />
          <View style={styles.profileItem}>
            <Text style={styles.profileLabel}>Emergency Contact Number</Text>
            <Text style={styles.profileValue}>911</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('index')}
        >
          <Text style={styles.primaryButtonText}>Return to Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('alert-history')}
        >
          <Text style={styles.secondaryButtonText}>View Alert History</Text>
        </TouchableOpacity>
      </View>

      {/* Emergency */}
      <View style={styles.emergencyFooter}>
        <Text style={styles.emergencyTitle}>In Immediate Danger?</Text>
        <TouchableOpacity style={styles.callButton}>
          <Text style={styles.callButtonText}>Call 911</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#6b3f9d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 52,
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
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#6b3f9d',
  },
  statusItem: {
    gap: 4,
  },
  statusLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statusValue: {
    fontSize: 13,
    color: '#2d1b3d',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 12,
  },
  itemList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    gap: 12,
  },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6b3f9d',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkmark: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '700',
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 2,
  },
  itemDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  infoBox: {
    backgroundColor: '#f0f4ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#6b3f9d',
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 8,
  },
  infoContent: {
    gap: 8,
  },
  infoBullet: {
    fontSize: 12,
    fontWeight: '500',
    color: '#2d1b3d',
  },
  infoDescription: {
    fontSize: 11,
    color: '#666',
    marginLeft: 8,
    lineHeight: 16,
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  profileItem: {
    gap: 4,
  },
  profileLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  profileValue: {
    fontSize: 13,
    color: '#2d1b3d',
    fontWeight: '500',
  },
  profileDivider: {
    height: 1,
    backgroundColor: '#f5f5f5',
    marginVertical: 12,
  },
  actionContainer: {
    gap: 12,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#6b3f9d',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6b3f9d',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b3f9d',
  },
  emergencyFooter: {
    backgroundColor: '#ffe8d6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  emergencyTitle: {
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

export default AlertSuccess;
