import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID as string, process.env.TWILIO_AUTH_TOKEN as string);

async function testToUserWithMedia() {
  try {
    const formattedFrom = 'whatsapp:+14155238886';
    
    // Send a message
    const message = await client.messages.create({
      body: 'Test message with media',
      from: formattedFrom,
      to: 'whatsapp:+919321816075',
      mediaUrl: ['https://dummy-url.com/signed/test.pdf']
    });
    console.log("Message SID:", message.sid);
    
    // Wait for a couple of seconds to allow async status update
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Fetch the status
    const fetched = await client.messages(message.sid).fetch();
    console.log("Status:", fetched.status);
    if (fetched.errorCode) {
      console.log("Error Code:", fetched.errorCode);
      console.log("Error Message:", fetched.errorMessage);
    }
  } catch (error) {
    console.error(error);
  }
}
testToUserWithMedia();
