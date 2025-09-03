import { Server } from "socket.io";
import http from "http";
import express from "express";

import { log } from "../utils/logger.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000"],
  },
});

export function getReceiverSocketId(userId) {
  return userSocketMap[userId];
}

// used to store online users
const userSocketMap = {}; // {userId: socketId}

// Socket.IO connection handling
io.on("connection", (socket) => {
  log("a user connected:", socket.id);

  const userId = socket.handshake.query.userId;
  if (userId) {
    userSocketMap[userId] = socket.id;
  }

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  //   // Example event from client
  //   socket.on("chat message", (msg) => {
  //     log("message: " + msg);
  //     // Broadcast message to all connected clients
  //     io.emit("chat message", msg);
  //   });

  socket.on("disconnect", () => {
    log("user disconnected:", socket.id);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
