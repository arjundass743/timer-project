const display = document.getElementById("display");
const logList = document.getElementById("logList");
const STORAGE_KEY = "focuspulse_logs_v1";

let totalSeconds = 25 * 60;
let remaining = totalSeconds;
let intervalId = null;
let logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function renderTime() {
  const m = String(Math.floor(remaining / 60)).padStart(2, "0");
  const s = String(remaining % 60).padStart(2, "0");
  display.textContent = `${m}:${s}`;
}

function renderLogs() {
  logList.innerHTML = "";
  logs.slice(-8).reverse().forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.reason} — ${item.time}`;
    logList.appendChild(li);
  });
}

document.querySelectorAll(".modes button").forEach((btn) => {
  btn.addEventListener("click", () => {
    clearInterval(intervalId); intervalId = null;
    document.querySelectorAll(".modes button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    totalSeconds = Number(btn.dataset.mins) * 60;
    remaining = totalSeconds;
    renderTime();
  });
});

document.getElementById("startBtn").addEventListener("click", () => {
  if (intervalId) return;
  intervalId = setInterval(() => {
    if (remaining > 0) {
      remaining--;
      renderTime();
    } else {
      clearInterval(intervalId); intervalId = null;
      alert("Session complete!");
    }
  }, 1000);
});

document.getElementById("pauseBtn").addEventListener("click", () => {
  clearInterval(intervalId); intervalId = null;
});

document.getElementById("resetBtn").addEventListener("click", () => {
  clearInterval(intervalId); intervalId = null;
  remaining = totalSeconds;
  renderTime();
});

document.querySelectorAll(".reason").forEach((btn) => {
  btn.addEventListener("click", () => {
    const entry = {
      reason: btn.textContent,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    logs.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    renderLogs();
  });
});

document.getElementById("exportBtn").addEventListener("click", async () => {
  const counts = logs.reduce((acc, l) => ((acc[l.reason] = (acc[l.reason] || 0) + 1), acc), {});
  const summary = Object.entries(counts).map(([k, v]) => `- **${k}**: ${v}`).join("\n") || "- No distractions logged";
  const md = `### FocusPulse Report\n${summary}`;
  await navigator.clipboard.writeText(md);
  alert("Markdown report copied!");
});

renderTime();
renderLogs();