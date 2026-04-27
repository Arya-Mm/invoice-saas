import { Resend } from "resend";
import { env } from "../config/env";

const getResendClient = () => {
  if (!env.RESEND_API_KEY) {
    return null;
  }
  return new Resend(env.RESEND_API_KEY);
};

export const emailService = {
  sendInvoiceEmail: async (
    to: string,
    customerName: string,
    invoiceNumber: string,
    pdfBuffer: Buffer
  ): Promise<{ messageId?: string; error?: string }> => {
    const resend = getResendClient();

    const html = `
      <p>Hi ${customerName},</p>
      <p>Your invoice <strong>${invoiceNumber}</strong> is ready.</p>
      <p>Please find attached the PDF of your bill.</p>
      <br/>
      <p style="color: #64748b; font-size: 14px;"><strong>Thank you to shop again! We sincerely appreciate your business.</strong></p>
    `;

    if (!resend) {
      console.warn("No RESEND_API_KEY set. Skipping actual email send.");
      console.log("Email content:", html)
      return { messageId: "simulated-id" };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: 'HealthyChef Invoices <onboarding@resend.dev>', // Sandboxed delivery bypass
        to,
        subject: `Invoice ${invoiceNumber} is ready`,
        html,
        attachments: [
          {
            filename: `Invoice_${invoiceNumber}.pdf`,
            content: pdfBuffer
          }
        ]
      });

      if (error) {
        return { error: error.message };
      }

      return { messageId: data?.id };
    } catch (err: any) {
      return { error: err.message };
    }
  }
};
