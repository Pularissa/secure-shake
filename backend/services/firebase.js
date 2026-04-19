const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const initializeFirebase = () => {
  if (!admin.apps.length) {
    const serviceAccount = {
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      client_email: process.env.FIREBASE_CLIENT_EMAIL
    };

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  }
};

const sendPushNotification = async (deviceTokens, title, body, data = {}) => {
  try {
    initializeFirebase();

    if (!deviceTokens || deviceTokens.length === 0) {
      console.log('[v0] No device tokens provided for push notification');
      return { success: true, sentCount: 0 };
    }

    const message = {
      notification: {
        title,
        body
      },
      data,
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'default'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            'content-available': 1
          }
        }
      }
    };

    console.log(`[v0] Sending push notifications to ${deviceTokens.length} device(s)`);
    const response = await admin.messaging().sendMulticast({
      tokens: deviceTokens,
      notification: message.notification,
      data: message.data,
      android: message.android,
      apns: message.apns
    });

    console.log(`[v0] Push notifications sent. Success: ${response.successCount}, Failed: ${response.failureCount}`);
    return {
      success: true,
      sentCount: response.successCount,
      failureCount: response.failureCount
    };
  } catch (error) {
    console.error('Firebase FCM error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  initializeFirebase,
  sendPushNotification
};
