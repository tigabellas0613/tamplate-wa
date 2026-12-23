const chatBody = document.querySelector(".phone-right .chat-messages");
const typingIndicator = document.getElementById("typingIndicator");
const contactInput = document.getElementById("contactInput");
const zodiacInput = document.getElementById("zodiacInput");
const messageInput = document.getElementById("messageInput");
const messageTimeInput = document.getElementById("messageTimeInput");
const messageStyleInput = document.getElementById("messageStyleInput");
const playbackIntervalSeconds = 3;

const phone = document.querySelector(".phone");
const phoneRender = document.querySelector(".phone-render");
const phoneFrame = document.querySelector(".phone-frame");

function updatePhoneRenderScale() {
  const width = phone.clientWidth;
  const height = phone.clientHeight;
  if (!width || !height) return;

  phoneFrame.style.transform = `scale(${1080 / width}, ${1920 / height})`;
  phoneRender.style.transform = `scale(${width / 1080}, ${height / 1920})`;
}

updatePhoneRenderScale();
window.addEventListener("resize", updatePhoneRenderScale);
if (typeof ResizeObserver !== "undefined") {
  new ResizeObserver(updatePhoneRenderScale).observe(phone);
}

function escapeHtml(text) {
  const temp = document.createElement("div");
  temp.textContent = text;
  return temp.innerHTML;
}

function makeEditableBubble(text, type, style = "normal") {
  const bubble = document.createElement("p");
  bubble.className = `chat-bubble ${type}`;
  if (style === "italic" || style === "bold-italic") bubble.classList.add(style);
  bubble.innerHTML = escapeHtml(text).replace(/\n/g, "<br>");
  bubble.contentEditable = "true";
  bubble.spellcheck = false;
  return bubble;
}

function scrollChatToBottom() {
  requestAnimationFrame(() => {
    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: "smooth"
    });
  });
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

  if (!messageTimeInput.reportValidity()) {
    messageTimeInput.focus();
    return;
  }

  const detik = Number(messageTimeInput.value);
  const bubble = makeEditableBubble(text, type, messageStyleInput.value);
  bubble.dataset.detik = String(detik);
  chatBody.appendChild(bubble);
  messageInput.value = "";
  messageTimeInput.value = String(detik + playbackIntervalSeconds);
  scrollChatToBottom();
}

document.getElementById("sendSent").addEventListener("click", () => sendMessage("blue"));
document.getElementById("sendReceived").addEventListener("click", () => sendMessage("gray"));

const playButton = document.getElementById("playChat");
let playbackTimer = null;
let queuedBubbles = [];
let playbackStartedAt = 0;

function showTypingIndicator() {
  typingIndicator.hidden = false;
  chatBody.appendChild(typingIndicator);
  scrollChatToBottom();
}

function hideTypingIndicator() {
  typingIndicator.hidden = true;
}

function playNextBubble() {
  playbackTimer = null;
  while (queuedBubbles.length) {
    const { bubble, detik } = queuedBubbles[0];
    const target = playbackStartedAt + detik * 1000;
    const sisa = target - performance.now();

    if (sisa > 0) {
      showTypingIndicator();
      playbackTimer = setTimeout(playNextBubble, Math.min(sisa, 2147483647));
      return;
    }

    queuedBubbles.shift();
    hideTypingIndicator();
    chatBody.appendChild(bubble);
    scrollChatToBottom();
  }

  hideTypingIndicator();
}

playButton.addEventListener("click", () => {
  if (playbackTimer !== null) clearTimeout(playbackTimer);
  hideTypingIndicator();

  queuedBubbles.forEach(({ bubble }) => chatBody.appendChild(bubble));
  queuedBubbles = [];

  const bubbles = [...chatBody.querySelectorAll(".chat-bubble")];
  if (!bubbles.length) {
    showTypingIndicator();
    playbackTimer = setTimeout(() => {
      hideTypingIndicator();
      playbackTimer = null;
    }, 1500);
    return;
  }

  queuedBubbles = bubbles.map((bubble, index) => {
    const detik = Number(bubble.dataset.detik);
    return {
      bubble,
      detik: Number.isFinite(detik) && detik >= 0
        ? detik
        : (index + 1) * playbackIntervalSeconds
    };
  });
  bubbles.forEach(bubble => bubble.remove());
  playbackStartedAt = performance.now();
  showTypingIndicator();
  playNextBubble();
});

const assistiveBtn = document.getElementById("assistiveBtn");
let assistiveDrag = null;
let suppressAssistiveClick = false;
let assistiveIdleTimer = null;

function wakeAssistiveButton() {
  assistiveBtn.classList.remove("idle");
  clearTimeout(assistiveIdleTimer);
  assistiveIdleTimer = setTimeout(() => assistiveBtn.classList.add("idle"), 3000);
}

assistiveBtn.addEventListener("pointerdown", event => {
  if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;

  const bounds = assistiveBtn.getBoundingClientRect();
  assistiveDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    left: bounds.left,
    top: bounds.top,
    moved: false
  };
  assistiveBtn.setPointerCapture(event.pointerId);
  wakeAssistiveButton();
});

assistiveBtn.addEventListener("pointermove", event => {
  if (!assistiveDrag || event.pointerId !== assistiveDrag.pointerId) return;

  const deltaX = event.clientX - assistiveDrag.startX;
  const deltaY = event.clientY - assistiveDrag.startY;
  if (Math.abs(deltaX) + Math.abs(deltaY) > 8) assistiveDrag.moved = true;
  if (!assistiveDrag.moved) return;

  const maxLeft = window.innerWidth - assistiveBtn.offsetWidth - 4;
  const maxTop = window.innerHeight - assistiveBtn.offsetHeight - 4;
  assistiveBtn.style.left = `${Math.max(4, Math.min(maxLeft, assistiveDrag.left + deltaX))}px`;
  assistiveBtn.style.top = `${Math.max(4, Math.min(maxTop, assistiveDrag.top + deltaY))}px`;
  assistiveBtn.style.right = "auto";
  assistiveBtn.style.bottom = "auto";
});

assistiveBtn.addEventListener("pointerup", event => {
  if (!assistiveDrag || event.pointerId !== assistiveDrag.pointerId) return;
  if (assistiveDrag.moved) {
    suppressAssistiveClick = true;
    setTimeout(() => { suppressAssistiveClick = false; }, 0);
  }
  assistiveDrag = null;
  wakeAssistiveButton();
});

assistiveBtn.addEventListener("pointercancel", () => {
  assistiveDrag = null;
});

assistiveBtn.addEventListener("click", () => {
  if (!suppressAssistiveClick) playButton.click();
});

wakeAssistiveButton();
