const EmergencyAlert = require('../models/EmergencyAlert');
const User = require('../models/User');
const TrustedContact = require('../models/TrustedContact');
const { sendSmsAlert } = require('../services/twilio');
const { sendPushNotification } = require('../services/firebase');
const { uploadAudio } = require('../services/cloudinary');
const { reverseGeocode } = require('../services/reverseGeocode');

const triggerAlert = async (req, res) => {
  try {
    const userId = req.userId;
    const { location, audioBase64 } = req.body;

    if (!location || !location.lat || !location.lng) {
      return res.status(400).json({ error: 'Location data is required' });
    }

    console.log(` Emergency alert triggered by user ${userId}`);
    console.log(` Location: ${location.lat}, ${location.lng}`);

    // Step 1: Get user and their trusted contacts
    const user = await User.findById(userId).populate('emergencyContacts');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.emergencyContacts || user.emergencyContacts.length === 0) {
      return res.status(400).json({ error: 'No trusted contacts configured' });
    }

    // Step 2: Reverse geocode location to get address
    const geoData = await reverseGeocode(location.lat, location.lng);
    console.log(` Geocoded address: ${geoData.address}`);

    // Step 3: Create emergency alert document
    const alert = new EmergencyAlert({
      userId,
      status: 'sending',
      location: {
        lat: location.lat,
        lng: location.lng,
        address: geoData.address
      },
      notifiedContacts: user.emergencyContacts.map(contact => ({
        contactId: contact._id,
        name: contact.name,
        phone: contact.phone,
        notificationType: 'sms',
        deliveryStatus: 'pending'
      }))
    });

    await alert.save();
    console.log(` Emergency alert created with ID: ${alert._id}`);

    // Step 4: Upload audio file if provided
    if (audioBase64) {
      const fileName = `${userId}_${Date.now()}`;
      const audioResult = await uploadAudio(audioBase64, fileName);
      
      if (audioResult.success) {
        alert.audioUrl = audioResult.url;
        alert.audioMetadata = {
          duration: audioResult.duration,
          uploadedAt: new Date()
        };
        await alert.save();
        console.log(`Audio file uploaded and saved`);
      }
    }

    // Step 5: Send SMS alerts to all trusted contacts
    const mapsLink = `https://maps.google.com/?q=${location.lat},${location.lng}`;
    const smsMessage = `Emergency! ${user.name} needs help. Location: ${geoData.address} ${mapsLink}`;

    console.log(` Sending SMS alerts to ${user.emergencyContacts.length} contacts`);
    
    const smsPromises = user.emergencyContacts.map(contact =>
      sendSmsAlert(contact.phone, smsMessage).then(result => ({
        contactId: contact._id,
        result
      }))
    );

    const smsResults = await Promise.all(smsPromises);

    // Update notification delivery status
    smsResults.forEach(({ contactId, result }) => {
      const notificationIndex = alert.notifiedContacts.findIndex(
        n => n.contactId.toString() === contactId.toString()
      );
      if (notificationIndex !== -1) {
        alert.notifiedContacts[notificationIndex].deliveryStatus = result.success ? 'delivered' : 'failed';
        alert.notifiedContacts[notificationIndex].sentAt = new Date();
      }
    });

    // Step 6: Send push notifications to contacts who are also SecureShake users
    try {
      const contactPhones = user.emergencyContacts.map(c => c.phone);
      const contactUsers = await User.find({ phone: { $in: contactPhones }, pushToken: { $ne: '' } });
      
      const deviceTokens = contactUsers.map(u => u.pushToken);
      
      if (deviceTokens.length > 0) {
        await sendPushNotification(
          deviceTokens,
          'EMERGENCY ALERT',
          `${user.name} has triggered an emergency alert!`,
          {
            alertId: alert._id.toString(),
            userId: userId.toString(),
            type: 'EMERGENCY'
          }
        );
      }
    } catch (pushError) {
      console.error(' Push notification error:', pushError);
    }

    // Step 7: Update alert status to sent
    alert.status = 'sent';
    await alert.save();
    console.log(` Emergency alert sent successfully`);

    res.status(201).json({
      message: 'Emergency alert triggered successfully',
      alert: {
        id: alert._id,
        status: alert.status,
        location: alert.location,
        contactsNotified: alert.notifiedContacts.length,
        createdAt: alert.createdAt
      }
    });
  } catch (error) {
    console.error('Trigger alert error:', error);
    res.status(500).json({ error: error.message });
  }
};

const getAlertHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const alerts = await EmergencyAlert.find({ userId })
      .populate('notifiedContacts.contactId')
      .sort({ createdAt: -1 });
    
    res.json(alerts);
  } catch (error) {
    console.error('Get alert history error:', error);
    res.status(500).json({ error: error.message });
  }
};

const getAlertDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const alert = await EmergencyAlert.findOne({ _id: id, userId })
      .populate('notifiedContacts.contactId');
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    res.json(alert);
  } catch (error) {
    console.error('Get alert details error:', error);
    res.status(500).json({ error: error.message });
  }
};

const resendAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const alert = await EmergencyAlert.findOne({ _id: id, userId })
      .populate('notifiedContacts.contactId');
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    // Resend SMS to all contacts that failed
    const mapsLink = `https://maps.google.com/?q=${alert.location.lat},${alert.location.lng}`;
    const user = await User.findById(userId);
    const smsMessage = `Emergency! ${user.name} needs help. Location: ${alert.location.address} ${mapsLink}`;

    console.log(` Resending alert ${id}`);

    const resendPromises = alert.notifiedContacts.map(notification =>
      sendSmsAlert(notification.name, smsMessage)
    );

    await Promise.all(resendPromises);
    console.log('Alert resent successfully');

    res.json({
      message: 'Alert resent successfully',
      alert
    });
  } catch (error) {
    console.error('Resend alert error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  triggerAlert,
  getAlertHistory,
  getAlertDetails,
  resendAlert
};

