import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID as string, process.env.TWILIO_AUTH_TOKEN as string);

async function test() {
  try {
    const formattedFrom = 'whatsapp:+14155238886';
    console.log("From:", formattedFrom);
    
    // Using a dummy destination just to see if we get an authentication error or a sandbox error
    const message = await client.messages.create({
      body: 'Test message',
      from: formattedFrom,
      to: 'whatsapp:+919876543210' 
    });
    console.log(message.sid);
  } catch (error) {
    console.error(error);
  }
}
test();
