import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
  TextInput,
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';

const SettingsScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    emergencyContact: '911',
  });
  const [notifications, setNotifications] = useState({
    smsAlerts: true,
    pushNotifications: true,
    soundEnabled: true,
  });

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          await logout();
        },
        style: 'destructive',
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Profile Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <TouchableOpacity onPress={() => setEditMode(!editMode)}>
            <Text style={styles.editButton}>{editMode ? 'Done' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Your Name</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={profile.name}
                onChangeText={(text) => setProfile({ ...profile, name: text })}
                placeholder="Your name"
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.name}</Text>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Email</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={profile.email}
                onChangeText={(text) => setProfile({ ...profile, email: text })}
                keyboardType="email-address"
                placeholder="your@email.com"
                editable={false}
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.email}</Text>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={profile.phone}
                onChangeText={(text) => setProfile({ ...profile, phone: text })}
                keyboardType="phone-pad"
                placeholder="(250) 729 876 460"
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.phone}</Text>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Emergency Contact Number</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={profile.emergencyContact}
                onChangeText={(text) => setProfile({ ...profile, emergencyContact: text })}
                keyboardType="phone-pad"
                placeholder="911"
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.emergencyContact}</Text>
            )}
          </View>
        </View>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>

        <View style={styles.settingCard}>
          <View style={styles.settingItem}>
            <View>
              <Text style={styles.settingName}>SMS Alerts</Text>
              <Text style={styles.settingDescription}>Receive SMS when alerts are sent</Text>
            </View>
            <Switch
              value={notifications.smsAlerts}
              onValueChange={(value) =>
                setNotifications({ ...notifications, smsAlerts: value })
              }
              trackColor={{ false: '#ddd', true: '#ff6b35' }}
              thumbColor={notifications.smsAlerts ? '#ff6b35' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingDivider} />

          <View style={styles.settingItem}>
            <View>
              <Text style={styles.settingName}>Push Notifications</Text>
              <Text style={styles.settingDescription}>Receive push notifications in app</Text>
            </View>
            <Switch
              value={notifications.pushNotifications}
              onValueChange={(value) =>
                setNotifications({ ...notifications, pushNotifications: value })
              }
              trackColor={{ false: '#ddd', true: '#ff6b35' }}
              thumbColor={notifications.pushNotifications ? '#ff6b35' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingDivider} />

          <View style={styles.settingItem}>
            <View>
              <Text style={styles.settingName}>Sound Alerts</Text>
              <Text style={styles.settingDescription}>Play sound for notifications</Text>
            </View>
            <Switch
              value={notifications.soundEnabled}
              onValueChange={(value) =>
                setNotifications({ ...notifications, soundEnabled: value })
              }
              trackColor={{ false: '#ddd', true: '#ff6b35' }}
              thumbColor={notifications.soundEnabled ? '#ff6b35' : '#f4f3f4'}
            />
          </View>
        </View>
      </View>

      {/* Privacy & Security */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy & Security</Text>

        <View style={styles.settingCard}>
          <TouchableOpacity style={styles.settingLink}>
            <Text style={styles.settingLinkText}>Privacy Policy</Text>
            <Text style={styles.settingLinkArrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingLink}>
            <Text style={styles.settingLinkText}>Terms of Service</Text>
            <Text style={styles.settingLinkArrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingLink}>
            <Text style={styles.settingLinkText}>Contact Support</Text>
            <Text style={styles.settingLinkArrow}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Version & Info */}
      <View style={styles.section}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>App Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Build Number</Text>
          <Text style={styles.infoValue}>1</Text>
        </View>
      </View>

      {/* Logout Button */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>SecureShake v1.0.0</Text>
        <Text style={styles.footerSubtext}>Your safety is our priority</Text>
      </View>
    </ScrollView>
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
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d1b3d',
  },
  editButton: {
    fontSize: 13,
    color: '#ff6b35',
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileField: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fieldLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  fieldValue: {
    fontSize: 14,
    color: '#2d1b3d',
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#2d1b3d',
  },
  divider: {
    height: 1,
    backgroundColor: '#f5f5f5',
  },
  settingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d1b3d',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  settingDivider: {
    height: 1,
    backgroundColor: '#f5f5f5',
  },
  settingLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLinkText: {
    fontSize: 14,
    color: '#2d1b3d',
    fontWeight: '500',
  },
  settingLinkArrow: {
    fontSize: 18,
    color: '#ccc',
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    color: '#ff6b35',
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#ff6b35',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ff6b35',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#2d1b3d',
    fontWeight: '600',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 11,
    color: '#999',
  },
});

export default SettingsScreen;
