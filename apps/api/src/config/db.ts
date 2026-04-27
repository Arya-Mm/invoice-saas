import mongoose from "mongoose";
import { env } from "./env";

let isDatabaseConnected = false;

export const connectToDatabase = async () => {
  if (isDatabaseConnected) {
    return mongoose.connection;
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME,
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10
  });

  isDatabaseConnected = true;

  mongoose.connection.on("disconnected", () => {
    isDatabaseConnected = false;
    console.warn("MongoDB disconnected");
  });

  console.info(`MongoDB connected to database "${env.MONGODB_DB_NAME}"`);

  return mongoose.connection;
};

export const disconnectFromDatabase = async () => {
  if (!isDatabaseConnected) {
    return;
  }

  await mongoose.disconnect();
  isDatabaseConnected = false;
  console.info("MongoDB connection closed");
};
