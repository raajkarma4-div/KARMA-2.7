const $ = (id) => document.getElementById(id);
const messages = [];
let mode = "chat";
const featureInfo = {
  coding: ["⌘", "KARMA Coder", "Coding mode currently uses the same configured chat model. Dedicated coding tools and secure code execution will be added in a later phase."],
  image: ["▧", "KARMA Image Studio", "Image generation is not connected yet. Add a permitted image provider adapter in a future phase. No fake generation button is provided."],
  video: ["▷", "KARMA Video Studio", "Video generation needs a separate hosted video model/provider and substantial compute. This module is not active in the zero-cost starter."],
  voice: ["♫", "KARMA Voice", "Speech-to-text and text-to-speech providers will be connected in a later phase."],
  research: ["⌕", "KARMA Research", "Web search and document retrieval will be added with source citations in a later phase."]
};

async function checkHealth() {
  try {
    const r = await fetch("/api/health");
    const data = await r.json();
    $("statusText").textContent = data.chatConfigured ? "AI ready" : "Core online · AI not connected";
    $("connectionLabel").textContent = data.chatConfigured ? "AI provider connected" : "Core online · setup needed";
  } catch {
    $("statusText").textContent = "Offline";
    $("connectionLabel").textContent = "Connection unavailable";
  }
}

function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "U" : "K";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.append(avatar, bubble);
  $("messages").append(row);
  row.scrollIntoView({ behavior: "smooth", block: "end" });
  return bubble;
}

function setMode(next) {
  mode = next;
  document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.mode === next));
  const isChat = next === "chat" || next === "coding";
  $("chatView").classList.toggle("hidden", !isChat);
  $("featureView").classList.toggle("hidden", isChat);
  $("context").textContent = `AI Workspace / ${next[0].toUpperCase()}${next.slice(1)}`;
  if (!isChat) {
    const info = featureInfo[next];
    $("featureIcon").textContent = info[0];
    $("featureTitle").textContent = info[1];
    $("featureDescription").textContent = info[2];
  } else {
    $("context").textContent = `AI Workspace / ${next === "coding" ? "Coding" : "Chat"}`;
  }
}

async function sendMessage(text) {
  const clean = text.trim();
  if (!clean) return;
  $("messages").classList.remove("hidden");
  $("prompt").value = "";
  $("prompt").style.height = "auto";
  addMessage("user", clean);
  messages.push({ role: "user", content: clean });
  const waiting = addMessage("assistant", "KARMA सोच रहा है…");
  $("sendBtn").disabled = true;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [
        { role: "system", content: "You are KARMA 2.7, a helpful, honest, multilingual AI assistant. Answer clearly. Never claim to have generated images, videos, or executed code unless a connected tool actually did so." },
        ...messages.slice(-20)
      ] })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    waiting.textContent = data.answer;
    messages.push({ role: "assistant", content: data.answer });
  } catch (err) {
    waiting.textContent = `अभी AI जवाब नहीं दे पाया: ${err.message}\n\nपहले Worker में AI provider की configuration जोड़ें। Setup के लिए README देखें।`;
  } finally {
    $("sendBtn").disabled = false;
    $("prompt").focus();
  }
}

$("chatForm").addEventListener("submit", e => {
  e.preventDefault();
  sendMessage($("prompt").value);
});
$("prompt").addEventListener("input", e => {
  e.target.style.height = "auto";
  e.target.style.height = Math.min(e.target.scrollHeight, 170) + "px";
});
$("newChat").addEventListener("click", () => {
  messages.length = 0;
  $("messages").replaceChildren();
  $("prompt").value = "";
  setMode("chat");
});
$("backChat").addEventListener("click", () => setMode("chat"));
document.querySelectorAll(".nav-item").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
document.querySelectorAll(".suggestion").forEach(b => b.addEventListener("click", () => sendMessage(b.dataset.prompt)));
checkHealth();
