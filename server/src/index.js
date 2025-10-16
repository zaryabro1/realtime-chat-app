const express = require("express");
const cors = require("cors");
const app = express();
const { Server } = require("socket.io");
const port = 6002;

// Enable CORS for all routes
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const chat = [];
const registeredUsers = [];

//Socket.io server
const io = new Server(8899, { cors: { origin: "*" } });
io.on("connection", (socket) => {
  console.log("a user connectedx");

  socket.on("send-message", (messageBody) => {
    console.log("message:", messageBody);
    const messageId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const timestamp = Date.now();
    const newMessage = { 
      id: messageId,
      user: messageBody.username, 
      text: messageBody.message, 
      ts: timestamp 
    }
    chat.push(newMessage);
    
    socket.broadcast.emit("receive-message", newMessage);
  });
});

// respond with "hello world" when a GET request is made to the homepage
app.get("/hello", (req, res) => {
  return res.json({ success: true, message: "hello world" });
});

app.post("/join", (req, res) => {
  console.log("users:", registeredUsers);
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({
      success: false,
      message: "username is required to join the chat",
    });
  }

  const validateUserName = username.split(" ").length;
  if (validateUserName > 1) {
    return res.status(400).json({
      success: false,
      message: "username is not valid",
    });
  }

  if (registeredUsers.includes(username)) {
    return res.status(400).json({
      success: false,
      message: "username already taken",
    });
  }

  registeredUsers.push(username);

  return res.json({
    success: true,
    message: "user joined",
    data: { username },
  });
});

app.post("/send-message", (req, res) => {
  const { username, message } = req.body;
  if (!username || !message) {
    return res.status(400).json({
      success: false,
      message: "username and message are required to send a message",
    });
  }

  if (!registeredUsers.includes(username)) {
    return res.status(400).json({
      success: false,
      message: "user not registered",
    });
  }

  const messageId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const timestamp = Date.now();
  
  chat.push({ 
    id: messageId,
    user: username, 
    text: message, 
    ts: timestamp 
  });
  return res.json({ success: true, message: "message sent" });
});

app.get("/chat", (req, res) => {
  return res.json({ success: true, data: chat, message: "chat fetched" });
});

// Add the missing /users endpoint
app.get("/users", (req, res) => {
  return res.json({ success: true, data: registeredUsers, message: "users fetched" });
});

// TODO: POST /join
/**
 * REST Endpoints
 * 1. POST /join
 * 2. POST /send-message
 * 3. GET /chat
 *
 *
 * WebSocket Listeners
 * 1.
 */

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
