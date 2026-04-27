import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID as string, process.env.TWILIO_AUTH_TOKEN as string);

async function checkMessage(sid: string) {
  try {
    const message = await client.messages(sid).fetch();
    console.log("Status:", message.status);
    console.log("Error Code:", message.errorCode);
    console.log("Error Message:", message.errorMessage);
  } catch (error) {
    console.error(error);
  }
}

checkMessage('MM3a02831ec868eb59c94ce4a03b7c8b43');
