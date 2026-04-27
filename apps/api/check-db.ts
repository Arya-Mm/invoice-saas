import mongoose from 'mongoose';
import { config } from 'dotenv';
config({ path: '.env' });

async function checkLatestInvoice() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error("No Mongo URI");
  
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB_NAME || 'invoice_saas' });
  const db = mongoose.connection.db;
  if (!db) throw new Error("No DB");
  
  const latestInvoice = await db.collection('invoices').find({}).sort({ createdAt: -1 }).limit(1).toArray();
  if (latestInvoice.length > 0) {
    console.log("Latest invoice customer name:", latestInvoice[0].customer?.name);
    console.log("Latest invoice customer phone:", latestInvoice[0].customer?.phone);
    console.log("Latest invoice status:", latestInvoice[0].status);
    console.log("Delivery info:", latestInvoice[0].delivery);
  } else {
    console.log("No invoices found.");
  }
  
  await mongoose.disconnect();
}

checkLatestInvoice().catch(console.error);
