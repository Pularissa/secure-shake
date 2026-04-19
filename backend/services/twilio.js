const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

const sendSmsAlert = async (phoneNumber, message) => {
  try {
    console.log(`[v0] Sending SMS to ${phoneNumber}`);
    const result = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: phoneNumber
    });
    console.log(`[v0] SMS sent successfully. SID: ${result.sid}`);
    return {
      success: true,
      messageSid: result.sid
    };
  } catch (error) {
    console.error('Twilio SMS error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  sendSmsAlert
};
