const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

if (!accountSid || !authToken) {
  throw new Error(
    'Missing Twilio credentials. Please set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN'
  );
}

const client = twilio(accountSid, authToken);

const sendSmsAlert = async (phoneNumber, message) => {
  try {
    if (!phoneNumber || !message) {
      return {
        success: false,
        error: 'Phone number and message are required'
      };
    }

    console.log(`Sending SMS to ${phoneNumber}`);

    const payload = {
      body: message,
      to: phoneNumber
    };


    if (twilioPhoneNumber) {
      payload.from = twilioPhoneNumber;
    } else {
      return {
        success: false,
        error: 'TWILIO_PHONE_NUMBER is missing in environment variables'
      };
    }

    const result = await client.messages.create(payload);

    console.log(`SMS sent successfully. SID: ${result.sid}`);

    return {
      success: true,
      messageSid: result.sid,
      status: result.status
    };
  } catch (error) {
    console.error('Twilio SMS error:', error.message);

    return {
      success: false,
      error: error.message,
      code: error.code || null
    };
  }
};

module.exports = {
  sendSmsAlert
};