
const startBtn = document.getElementById("startBtn");
const status = document.getElementById("status");

startBtn.addEventListener("click", function() {
  status.textContent = "🔍 Searching for a stranger...";

  startBtn.textContent = "Searching...";
  startBtn.disabled = true;

  setTimeout(function() {
    status.textContent =
      "🚧 Chat system is under development!";

    startBtn.textContent = "Try Again";
    startBtn.disabled = false;
  }, 2000);
});
