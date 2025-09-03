import mongoose from "mongoose";

import { log, error } from "../utils/logger.js";


export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    error(`MonogDB connection error: ${err}`);
  }
};
