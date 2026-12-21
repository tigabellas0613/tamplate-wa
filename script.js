const chatBody = document.querySelector(".phone-right .chat-messages");
const contactInput = document.getElementById("contactInput");
const zodiacInput = document.getElementById("zodiacInput");
const messageInput = document.getElementById("messageInput");

function escapeHtml(text) {
  const temp = document.createElement("div");
  temp.textContent = text;
  return temp.innerHTML;
}

function makeEditableBubble(text, type) {
  const bubble = document.createElement("p");
  bubble.className = `chat-bubble ${type}`;
  bubble.innerHTML = escapeHtml(text).replace(/\n/g, "<br>");
  bubble.contentEditable = "true";
  bubble.spellcheck = false;
  return bubble;
}

document.querySelectorAll(".chat-bubble").forEach(bubble => {
  bubble.contentEditable = "true";
  bubble.spellcheck = false;
});

contactInput.addEventListener("input", event => {
  const name = event.target.value.trim() || "John";
  document.querySelectorAll(".user-meta strong").forEach(element => {
    element.textContent = name;
  });
});

zodiacInput.addEventListener("change", event => {
  document.querySelectorAll(".wheel-signs text").forEach(sign => {
    sign.classList.toggle("active", sign.dataset.sign === event.target.value);
  });
});

document.querySelector(`.wheel-signs text[data-sign="${zodiacInput.value}"]`).classList.add("active");

function sendMessage(type) {
  const text = messageInput.value.trim();
  if (!text) {
    messageInput.focus();
    return;
  }

  const bubble = makeEditableBubble(text, type);
  chatBody.appendChild(bubble);
  messageInput.value = "";
  bubble.scrollIntoView({ block: "nearest" });
}

document.getElementById("sendSent").addEventListener("click", () => sendMessage("blue"));
document.getElementById("sendReceived").addEventListener("click", () => sendMessage("gray"));

const playButton = document.getElementById("playChat");
let playbackTimer = null;
let queuedBubbles = [];

function playNextBubble() {
  const bubble = queuedBubbles.shift();
  if (!bubble) {
    playbackTimer = null;
    return;
  }

  chatBody.appendChild(bubble);
  if (queuedBubbles.length) playbackTimer = setTimeout(playNextBubble, 700);
}

playButton.addEventListener("click", () => {
  if (playbackTimer !== null) clearTimeout(playbackTimer);

  queuedBubbles.forEach(bubble => chatBody.appendChild(bubble));
  queuedBubbles = [];

  const bubbles = [...chatBody.querySelectorAll(".chat-bubble")];
  if (!bubbles.length) {
    playbackTimer = null;
    return;
  }

  bubbles.forEach(bubble => bubble.remove());
  chatBody.appendChild(bubbles[0]);
  queuedBubbles = bubbles.slice(1);
  playbackTimer = queuedBubbles.length ? setTimeout(playNextBubble, 700) : null;
});
