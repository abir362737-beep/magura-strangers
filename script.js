const SERVER_URL = "https://magura-strangers.onrender.com";

const socket = io(SERVER_URL);

const startBtn = document.getElementById("startBtn");
const welcome = document.getElementById("welcome");
const chatBox = document.getElementById("chatBox");
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const nextBtn = document.getElementById("nextBtn");
const endBtn = document.getElementById("endBtn");
const onlineCount = document.getElementById("onlineCount");

let matched = false;

socket.on("connect", () => {
  statusText.textContent = "Connected! Ready to chat.";
});

socket.on("connect_error", () => {
  statusText.textContent = "Server connection failed. Try again.";
});

socket.on("online-count", (count) => {
  onlineCount.textContent = count;
});

function addMessage(text, type) {
  const bubble = document.createElement("div");
  bubble.className = "message " + type;
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}

startBtn.addEventListener("click", () => {
  if (!socket.connected) {
    statusText.textContent = "Connecting to server...";
    return;
  }

  messages.innerHTML = "";
  welcome.hidden = true;
  chatBox.hidden = false;
  matched = false;
  statusText.textContent = "Finding a stranger...";
  socket.emit("find-partner");
});

socket.on("waiting", () => {
  statusText.textContent = "Waiting for a stranger...";
  addMessage("Looking for someone to chat with...", "system");
});

socket.on("matched", () => {
  matched = true;
  messages.innerHTML = "";
  statusText.textContent = "You are connected!";
  addMessage("You are now chatting anonymously!", "system");
  messageInput.focus();
});

function sendMessage() {
  const message = messageInput.value.trim();

  if (!matched || !message || message.length > 1000) return;

  socket.emit("message", message);
  addMessage(message, "mine");
  messageInput.value = "";
}

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage();
});

socket.on("message", (message) => {
  addMessage(message, "theirs");
});

nextBtn.addEventListener("click", () => {
  if (!socket.connected) return;

  messages.innerHTML = "";
  matched = false;
  statusText.textContent = "Finding a new stranger...";
  socket.emit("find-partner");
});

endBtn.addEventListener("click", () => {
  socket.emit("next");
  matched = false;
  chatBox.hidden = true;
  welcome.hidden = false;
  statusText.textContent = "Chat ended. Start again!";
});

socket.on("partner-left", () => {
  matched = false;
  addMessage("Stranger has left the chat.", "system");
  statusText.textContent = "Stranger disconnected.";
});
