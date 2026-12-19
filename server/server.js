
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

let waitingUser = null;
const partners = new Map();

function updateOnlineCount() {
  io.emit("online-count", io.engine.clientsCount);
}

function disconnectPair(id) {
  const partnerId = partners.get(id);
  partners.delete(id);

  if (partnerId) {
    partners.delete(partnerId);
    io.to(partnerId).emit("partner-left");
  }
}

io.on("connection", (socket) => {
  updateOnlineCount();

  socket.on("find-partner", () => {
    disconnectPair(socket.id);

    if (waitingUser && waitingUser !== socket.id) {
      const partner = waitingUser;
      waitingUser = null;

      partners.set(socket.id, partner);
      partners.set(partner, socket.id);

      socket.emit("matched");
      io.to(partner).emit("matched");
    } else {
      waitingUser = socket.id;
      socket.emit("waiting");
    }
  });

  socket.on("message", (message) => {
    const partner = partners.get(socket.id);

    if (
      partner &&
      typeof message === "string" &&
      message.trim().length > 0 &&
      message.length <= 1000
    ) {
      io.to(partner).emit("message", message.trim());
    }
  });

  socket.on("next", () => {
    disconnectPair(socket.id);

    if (waitingUser === socket.id) {
      waitingUser = null;
    }

    socket.emit("partner-left");
  });

  socket.on("disconnect", () => {
    if (waitingUser === socket.id) {
      waitingUser = null;
    }

    disconnectPair(socket.id);
    updateOnlineCount();
  });
});

app.get("/", (req, res) => {
  res.send("Magura Strangers Server is running!");
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
