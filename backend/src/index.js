import express from "express";
import "dotenv/config";
import cookieParsor from "cookie-parser";
import path from "path";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { connectDB } from "./lib/db.js";
import { log, error } from "./utils/logger.js";
import { app, server, io } from "./lib/socket.js";

const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

// Manual CORS middleware
app.use((req, res, next) => {
  // Allow requests from any origin
  res.header("Access-Control-Allow-Origin", "http://localhost:3000");
  // Allow credentials
  res.header("Access-Control-Allow-Credentials", "true");
  // Specify allowed headers
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  // Specify allowed HTTP methods
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS"
  );

  // Handle preflight requests
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  next();
});

// If you must accept base64, configure express.json() and other body parsers with higher limits:
// app.use(express.json({ limit: "10mb" }));
// app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(express.json({ limit: "10mb" }));
app.use(cookieParsor());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("/*any", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

// Common error handling middleware
app.use((err, req, res, next) => {
  error(err.stack);
  res.status(err.status || 500);
  res.json({
    message: err.message || "Internal server error.",
    details: err.details,
    // In production, omit stack trace from response for security
    stack: process.env.NODE_ENV === "production" ? "🥞" : err.stack,
  });
});

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      log(`Server is running on port ${PORT}`);
      console.log(process.env.NODE_ENV);
    });
  })
  .catch((err) => {
    error(`Error while connecting with mongoDB server. ${err}`);
  });
