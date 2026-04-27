import { config } from 'dotenv';
config({ path: './apps/api/.env' });
import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function test() {
  try {
    const formattedFrom = process.env.TWILIO_WHATSAPP_NUMBER?.startsWith('whatsapp:') 
      ? process.env.TWILIO_WHATSAPP_NUMBER 
      : `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`;
      
    console.log("From:", formattedFrom);
    
    // Using a dummy destination just to see if we get an authentication error or a sandbox error
    const message = await client.messages.create({
      body: 'Test message',
      from: formattedFrom,
      to: 'whatsapp:+919876543210' // some dummy number to trigger a format/auth error, or sandbox error
    });
    console.log(message.sid);
  } catch (error) {
    console.error(error);
  }
}
test();
