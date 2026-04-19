import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

const AlertSending = ({ route, navigation }) => {
  const { user } = useAuth();
  const { alertId, location } = route.params;
  const [status, setStatus] = useState('sending');
  const [progress, setProgress] = useState(0);
  const [steps, setSteps] = useState([
    { id: 1, title: 'Notifying trusted contacts', completed: false },
    { id: 2, title: 'Recording ambient audio', completed: false },
    { id: 3, title: 'Sending via SMS & Internet', completed: false },
  ]);

  useEffect(() => {
    // Simulate the sending process
    const steps_sequence = [
      { delay: 500, stepIndex: 0 },
      { delay: 1500, stepIndex: 1 },
      { delay: 3000, stepIndex: 2 },
    ];

    steps_sequence.forEach(({ delay, stepIndex }) => {
      const timer = setTimeout(() => {
        setSteps((prev) => {
          const updated = [...prev];
          updated[stepIndex].completed = true;
          return updated;
        });
        setProgress((prev) => Math.min(prev + 33, 100));

        if (stepIndex === 2) {
          setTimeout(() => {
            setStatus('success');
            navigation.replace('alert-success', { alertId, location });
          }, 1000);
        }
      }, delay);

      return () => clearTimeout(timer);
    });
  }, []);

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sending Alert</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.lockIcon}>
            <Text style={styles.lockText}>🔒</Text>
          </View>
        </View>

        <Text style={styles.title}>Sending Emergency Alert</Text>
        <Text style={styles.subtitle}>Please wait while we notify your contacts</Text>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        </View>

        {/* Steps */}
        <View style={styles.stepsContainer}>
          {steps.map((step) => (
            <View key={step.id} style={styles.step}>
              <View style={styles.stepIconContainer}>
                {step.completed ? (
                  <View style={styles.stepIconCompleted}>
                    <Text style={styles.stepCheckmark}>✓</Text>
                  </View>
                ) : (
                  <ActivityIndicator color="#ff6b35" size="small" />
                )}
              </View>
              <Text style={[styles.stepText, step.completed && styles.stepTextCompleted]}>
                {step.title}
              </Text>
            </View>
          ))}
        </View>

        {/* Details */}
        <View style={styles.detailsBox}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Location Shared:</Text>
            <Text style={styles.detailValue}>
              {location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Contacts Being Notified:</Text>
            <Text style={styles.detailValue}>
              {user?.emergencyContacts?.length || 1} contact{(user?.emergencyContacts?.length || 1) !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        {/* Message */}
        <View style={styles.messageBox}>
          <Text style={styles.messageIcon}>📍</Text>
          <Text style={styles.messageText}>
            Stay safe. Help is on the way. Your contacts will reach out to you soon.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ff6b35',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    flex: 1,
    backgroundColor: '#ff6b35',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  lockIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockText: {
    fontSize: 44,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  progressContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  stepsContainer: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepIconContainer: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIconCompleted: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCheckmark: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ff6b35',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  stepTextCompleted: {
    color: '#fff',
    textDecorationLine: 'line-through',
  },
  detailsBox: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  detailItem: {
    gap: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 12,
  },
  messageBox: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  messageIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  messageText: {
    fontSize: 13,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '500',
  },
});

export default AlertSending;
