const chatBody = document.querySelector(".phone-right .chat-body");
const contactInput = document.getElementById("contactInput");
const zodiacInput = document.getElementById("zodiacInput");
const messageInput = document.getElementById("messageInput");

const initialMessages = [
  { type: "gray", text: "Got any plans for the weekend?" },
  { type: "blue", text: "Thinking of hiking the beach.<br>Wanna join?" },
  { type: "gray right", text: "Sounds awesome!<br>What time are you going?" },
  { type: "blue", text: "How about 10 AM? We can<br>grab brunch first!" }
];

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

messageInput.addEventListener("keydown", event => {
  if (event.key === "Enter") sendMessage("blue");
});

document.getElementById("playChat").addEventListener("click", () => {
  const sequence = [
    { type: "gray", text: "Got any plans for the weekend?" },
    { type: "blue", text: "Thinking of hiking the beach.\nWanna join?" },
    { type: "gray right", text: "Sounds awesome!\nWhat time are you going?" },
    { type: "blue", text: "How about 10 AM? We can\ngrab brunch first!" }
  ];

  chatBody.querySelectorAll(".chat-bubble").forEach(bubble => bubble.remove());
  chatBody.querySelectorAll(".voice-message, .voice-caption").forEach(element => {
    element.style.display = "none";
  });

  let index = 0;
  const timer = setInterval(() => {
    if (index >= sequence.length) {
      clearInterval(timer);
      chatBody.querySelectorAll(".voice-message, .voice-caption").forEach(element => {
        element.style.display = "";
      });
      return;
    }

    const item = sequence[index++];
    chatBody.appendChild(makeEditableBubble(item.text, item.type));
  }, 700);
});
