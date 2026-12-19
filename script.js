const SERVER_URL = "https://magura-strangers.onrender.com";

const socket = io(SERVER_URL);

const startBtn = document.getElementById("startBtn");
const chatBox = document.getElementById("chatBox");
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const nextBtn = document.getElementById("nextBtn");
const endBtn = document.getElementById("endBtn");

let matched = false;

function showMessage(text, type = "system") {
  const item = document.createElement("p");
  item.textContent = text;
  item.className = type;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

socket.on("connect", () => {
  statusText.textContent = "Connected. Ready to chat!";
});

socket.on("connect_error", () => {
  statusText.textContent = "Server connection failed. Please retry.";
});

startBtn.addEventListener("click", () => {
  if (!socket.connected) {
    statusText.textContent = "Connecting to server...";
    return;
  }

  messages.textContent = "";
  chatBox.hidden = false;
  startBtn.disabled = true;
  statusText.textContent = "Finding a stranger...";
  socket.emit("find-partner");
});

socket.on("waiting", () => {
  statusText.textContent = "Waiting for a stranger...";
  showMessage("Looking for someone to chat with...");
});

socket.on("matched", () => {
  matched = true;
  messages.textContent = "";
  statusText.textContent = "You are connected! Say hello.";
  showMessage("You are now chatting anonymously!");
});

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage();
});

function sendMessage() {
  const message = messageInput.value.trim();

  if (!matched || !message || message.length > 1000) return;

  socket.emit("message", message);
  showMessage("You: " + message, "mine");
  messageInput.value = "";
}

socket.on("message", (message) => {
  showMessage("Stranger: " + message, "theirs");
});

nextBtn.addEventListener("click", () => {
  messages.textContent = "";
  matched = false;
  statusText.textContent = "Finding a new stranger...";
  socket.emit("find-partner");
});

endBtn.addEventListener("click", () => {
  socket.emit("next");
  matched = false;
  chatBox.hidden = true;
  startBtn.disabled = false;
  statusText.textContent = "Chat ended. Start again when ready.";
});

socket.on("partner-left", () => {
  matched = false;
  showMessage("The stranger has left the chat.");
  statusText.textContent = "Stranger disconnected.";
});
