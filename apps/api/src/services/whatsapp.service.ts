import twilio from 'twilio';
import { env } from '../config/env';

const getTwilioClient = () => {
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_WHATSAPP_NUMBER) {
    return null;
  }
  return twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
};

export const whatsappService = {
  sendInvoiceWhatsApp: async (
    toPhoneNumber: string,
    customerName: string,
    invoiceNumber: string,
    downloadUrl: string
  ): Promise<{ messageId?: string; error?: string }> => {
    const client = getTwilioClient();
    
    // Twilio WhatsApp expects phones in the format "whatsapp:+1234567890"
    const formattedTo = toPhoneNumber.startsWith('whatsapp:') ? toPhoneNumber : `whatsapp:${toPhoneNumber}`;
    const formattedFrom = env.TWILIO_WHATSAPP_NUMBER?.startsWith('whatsapp:') 
      ? env.TWILIO_WHATSAPP_NUMBER 
      : `whatsapp:${env.TWILIO_WHATSAPP_NUMBER}`;

    const messageBody = `Hi ${customerName},\n\nYour HealthyChef Invoice *${invoiceNumber}* is securely generated and ready!\n\nPlease find the attached PDF of your bill.\n\nThank you for your business!`;

    if (!client) {
      console.warn("No TWILIO API keys found! Skipping actual WhatsApp send. Message Body:");
      console.log(messageBody);
      return { messageId: "simulated-twilio-id" };
    }

    try {
      const messageOptions: any = {
        body: messageBody,
        from: formattedFrom,
        to: formattedTo,
      };

      if (downloadUrl && !downloadUrl.includes('dummy-url.com')) {
        messageOptions.mediaUrl = [downloadUrl];
      }

      const message = await client.messages.create(messageOptions);

      return { messageId: message.sid };
    } catch (err: any) {
      return { error: err.message };
    }
  }
};
