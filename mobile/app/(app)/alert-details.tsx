import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiClient } from '../../utils/api';

const AlertDetails = ({ route, navigation }) => {
  const { alertId } = route.params;
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlertDetails();
  }, []);

  const loadAlertDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAlertDetails(alertId);
      setAlert(response.data);
    } catch (error) {
      console.log('[v0] Load alert details error:', error.message);
      Alert.alert('Error', 'Failed to load alert details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading || !alert) {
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
        <Text style={styles.headerTitle}>Alert Details</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusBadge}>
          <Text style={styles.statusIcon}>✓</Text>
        </View>
        <Text style={styles.statusTitle}>Alert {alert.status}</Text>
        <Text style={styles.statusTime}>{formatDate(alert.createdAt)}</Text>
      </View>

      {/* Alert Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alert Information</Text>
        
        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Alert ID</Text>
            <Text style={styles.infoValue}>{alert._id?.substring(0, 12)}...</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={styles.infoValue}>{alert.status}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sent At</Text>
            <Text style={styles.infoValue}>{formatDate(alert.triggeredAt)}</Text>
          </View>
        </View>
      </View>

      {/* Location Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📍 Location</Text>
        
        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValue}>{alert.location?.address || 'Location unknown'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Coordinates</Text>
            <Text style={styles.infoValue}>
              {alert.location?.lat?.toFixed(4)}, {alert.location?.lng?.toFixed(4)}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.mapButton}>
          <Text style={styles.mapButtonText}>View on Map</Text>
        </TouchableOpacity>
      </View>

      {/* Contacts Notified */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👥 Contacts Notified</Text>
        
        <View style={styles.contactsList}>
          {alert.notifiedContacts?.map((contact, index) => (
            <View key={index}>
              <View style={styles.contactItem}>
                <View style={styles.contactAvatar}>
                  <Text style={styles.contactAvatarText}>{contact.name?.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  <Text style={styles.contactPhone}>{contact.phone}</Text>
                </View>
                <View style={styles.notificationStatus}>
                  <Text style={styles.notificationBadge}>{contact.notificationType}</Text>
                  <Text style={styles.deliveryStatus}>{contact.deliveryStatus}</Text>
                </View>
              </View>
              {index < alert.notifiedContacts.length - 1 && <View style={styles.contactDivider} />}
            </View>
          ))}
        </View>
      </View>

      {/* Audio Recording */}
      {alert.audioUrl && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎤 Audio Recording</Text>
          
          <View style={styles.audioBox}>
            <Text style={styles.audioIcon}>🔊</Text>
            <View style={styles.audioInfo}>
              <Text style={styles.audioLabel}>Ambient Audio Recorded</Text>
              <Text style={styles.audioDetails}>
                Recorded at {alert.audioMetadata?.uploadedAt 
                  ? formatDate(alert.audioMetadata.uploadedAt)
                  : 'Unknown time'
                }
              </Text>
            </View>
            <TouchableOpacity style={styles.playButton}>
              <Text style={styles.playButtonText}>Play</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>Resend Notifications</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    fontSize: 14,
    color: '#ff6b35',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d1b3d',
  },
  statusCard: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: 'center',
  },
  statusBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6b3f9d',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIcon: {
    fontSize: 40,
    color: '#fff',
    fontWeight: '700',
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2d1b3d',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  statusTime: {
    fontSize: 12,
    color: '#999',
  },
  section: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 10,
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    color: '#2d1b3d',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#f5f5f5',
  },
  mapButton: {
    backgroundColor: '#ff6b35',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  mapButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  contactsList: {
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  contactAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6b3f9d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 11,
    color: '#999',
  },
  notificationStatus: {
    alignItems: 'flex-end',
  },
  notificationBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ff6b35',
    backgroundColor: '#ffe8d6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 2,
  },
  deliveryStatus: {
    fontSize: 10,
    color: '#999',
    fontWeight: '500',
  },
  contactDivider: {
    height: 1,
    backgroundColor: '#f5f5f5',
  },
  audioBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  audioIcon: {
    fontSize: 28,
  },
  audioInfo: {
    flex: 1,
  },
  audioLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 2,
  },
  audioDetails: {
    fontSize: 11,
    color: '#999',
  },
  playButton: {
    backgroundColor: '#6b3f9d',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  playButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  actionButton: {
    backgroundColor: '#ff6b35',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});

export default AlertDetails;
