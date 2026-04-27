import puppeteer from "puppeteer";
import { InvoiceDocument } from "../models/invoice.model";
// Real app would render an actual HTML file with Handlebars/EJS or a React component
// For now we will return a simple HTML string

const renderInvoiceHtml = (invoice: InvoiceDocument) => {
  const discountBreakdown = invoice.lineItems
    .filter(i => i.discountMinor > 0)
    .map(i => `₹${(i.discountMinor / 100).toFixed(2)} from ${i.name}`)
    .join(" + ");
  const discountText = discountBreakdown ? `<span style="font-size: 12px; color: #64748b; font-weight: 500;">(${discountBreakdown})</span>` : "";

  return `
    <html>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; }
          body { 
            font-family: 'Inter', sans-serif; 
            padding: 50px 60px; 
            color: #1e293b; 
            background: white; 
            margin: 0; 
            font-size: 13px;
            line-height: 1.5;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 50px;
          }
          .logo {
            font-size: 26px;
            font-weight: 700;
            letter-spacing: -0.5px;
            color: #0f172a;
          }
          .logo-accent { color: #74b42a; }
          .invoice-title {
            text-align: right;
            font-size: 32px;
            font-weight: 300;
            color: #94a3b8;
            letter-spacing: 2px;
            text-transform: uppercase;
          }
          .invoice-meta {
            text-align: right;
            margin-top: 10px;
            color: #64748b;
          }
          .invoice-meta strong {
            color: #0f172a;
            font-weight: 600;
          }
          .parties {
            display: flex;
            justify-content: space-between;
            margin-bottom: 50px;
          }
          .party {
            width: 45%;
          }
          .party h3 {
            font-size: 11px;
            text-transform: uppercase;
            color: #94a3b8;
            letter-spacing: 1px;
            margin: 0 0 10px 0;
            border-bottom: 1px solid #f1f5f9;
            padding-bottom: 8px;
          }
          .party p { margin: 4px 0; color: #475569; }
          .party .party-name {
            font-size: 15px;
            font-weight: 600;
            color: #0f172a;
            margin-bottom: 8px;
          }
          table.line-items {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          table.line-items th {
            text-align: left;
            padding: 12px 15px;
            background: #f8fafc;
            color: #475569;
            font-weight: 600;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-bottom: 2px solid #e2e8f0;
          }
          table.line-items td {
            padding: 16px 15px;
            border-bottom: 1px solid #f1f5f9;
            color: #334155;
            vertical-align: middle;
          }
          table.line-items tr:last-child td {
            border-bottom: 2px solid #e2e8f0;
          }
          .item-name {
            font-weight: 600;
            color: #0f172a;
            font-size: 14px;
            display: block;
            margin-bottom: 4px;
          }
          .item-desc {
            font-size: 12px;
            color: #94a3b8;
          }
          .right { text-align: right !important; }
          .center { text-align: center !important; }
          
          .summary-container {
            display: flex;
            justify-content: flex-end;
          }
          .summary-table {
            width: 320px;
            border-collapse: collapse;
          }
          .summary-table td {
            padding: 10px 15px;
            color: #475569;
          }
          .summary-table td:last-child {
            text-align: right;
            font-weight: 500;
            color: #0f172a;
          }
          .summary-table .discount-row td {
            color: #74b42a;
          }
          .summary-table .discount-row td:last-child {
            color: #74b42a;
          }
          .summary-table .total-row td {
            border-top: 2px solid #e2e8f0;
            padding: 15px;
            font-size: 18px;
            font-weight: 700;
            color: #0f172a;
            background: #f8fafc;
          }
          .summary-table .total-row td:first-child {
            border-radius: 8px 0 0 8px;
          }
          .summary-table .total-row td:last-child {
            border-radius: 0 8px 8px 0;
            color: #74b42a;
          }
          
          .footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            color: #94a3b8;
            font-size: 11px;
            display: flex;
            justify-content: space-between;
          }
          .footer-col h4 {
            color: #475569;
            margin: 0 0 8px 0;
            font-size: 12px;
          }
          .footer-col p { margin: 4px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">Healthy<span class="logo-accent">Chef</span></div>
          <div>
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-meta">
              <div>Invoice No: <strong>${invoice.invoiceNumber}</strong></div>
              <div>Issue Date: <strong>${new Date(invoice.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></div>
              <div>Due Date: <strong>${new Date(invoice.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></div>
            </div>
          </div>
        </div>
        
        <div class="parties">
          <div class="party">
            <h3>Billed To</h3>
            <div class="party-name">${invoice.customer.name}</div>
            <p>${invoice.customer.address.line1}</p>
            <p>${invoice.customer.address.city}, ${invoice.customer.address.postalCode}</p>
            <p>${invoice.customer.email}</p>
            ${invoice.customer.phone ? `<p>${invoice.customer.phone}</p>` : ''}
          </div>
          <div class="party right">
            <h3>From</h3>
            <div class="party-name">HealthyChef SaaS</div>
            <p>1st Main, Indiranagar</p>
            <p>Bengaluru, 560001</p>
            <p>billing@healthychef.com</p>
          </div>
        </div>

        <table class="line-items">
          <thead>
            <tr>
              <th style="width: 40%;">Description</th>
              <th class="center" style="width: 10%;">Qty</th>
              <th class="right" style="width: 15%;">Price</th>
              <th class="right" style="width: 10%;">Tax</th>
              <th class="right" style="width: 25%;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.lineItems.map(item => `
              <tr>
                <td>
                  <span class="item-name">${item.name}</span>
                  ${item.discountMinor > 0 ? `<span class="item-desc">Includes ₹${(item.discountMinor / 100).toFixed(2)} discount</span>` : ''}
                </td>
                <td class="center">${item.quantity}</td>
                <td class="right">₹${(item.unitPriceMinor / 100).toFixed(2)}</td>
                <td class="right">${item.gstRateBps / 100}%</td>
                <td class="right" style="font-weight: 500; color: #0f172a;">₹${(item.totalMinor / 100).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="summary-container">
          <table class="summary-table">
            <tr>
              <td>Subtotal</td>
              <td>₹${(invoice.subtotalMinor / 100).toFixed(2)}</td>
            </tr>
            ${invoice.discountMinor > 0 ? `
            <tr class="discount-row">
              <td>Total Discount</td>
              <td>-₹${(invoice.discountMinor / 100).toFixed(2)}</td>
            </tr>
            ` : ''}
            <tr>
              <td>Total Tax (GST)</td>
              <td>+₹${(invoice.taxMinor / 100).toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td>Grand Total</td>
              <td>₹${(invoice.totalMinor / 100).toFixed(2)}</td>
            </tr>
          </table>
        </div>
        
        <div class="footer">
          <div class="footer-col">
            <h4>Terms & Conditions</h4>
            <p>Payment is due within 15 days of the invoice date.</p>
            <p>Late fee of 2% per month applies to overdue balances.</p>
          </div>
          <div class="footer-col right">
            <h4>Thank You</h4>
            <p>We appreciate your business.</p>
            <p>HealthyChef Team</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

export const pdfService = {
  generatePdf: async (invoice: InvoiceDocument): Promise<Buffer> => {
    // We launch a headless browser
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      const htmlContent = renderInvoiceHtml(invoice);
      
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      // We generate A4 PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
      });
      
      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }
};
