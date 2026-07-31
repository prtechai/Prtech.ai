// chatbot-widget.js — PRTECH.AI floating AI Agent chatbot
// Include with: <script src="chatbot-widget.js" defer></script> before </body>

(function () {
  const CHAT_ENDPOINT = "/.netlify/functions/chat";
  let history = [];

  const style = document.createElement("style");
  style.textContent = `
    #prtech-chat-btn {
      position: fixed; bottom: 24px; right: 24px; width: 60px; height: 60px;
      border-radius: 50%; background: #000; border: 1px solid #333;
      cursor: pointer; z-index: 9998; display: flex; align-items: center;
      justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.4);
      transition: transform .2s ease;
    }
    #prtech-chat-btn:hover { transform: scale(1.08); }
    #prtech-chat-btn img { width: 32px; height: 32px; border-radius: 50%; }
    #prtech-chat-window {
      position: fixed; bottom: 96px; right: 24px; width: 360px; max-width: 90vw;
      height: 480px; max-height: 70vh; background: #0a0a0a; border: 1px solid #262626;
      border-radius: 16px; z-index: 9999; display: none; flex-direction: column;
      overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.6); font-family: inherit;
    }
    #prtech-chat-window.open { display: flex; }
    #prtech-chat-header {
      padding: 14px 16px; background: #111; border-bottom: 1px solid #262626;
      color: #fff; font-weight: 600; font-size: 14px; display: flex;
      align-items: center; justify-content: space-between;
    }
    #prtech-chat-close { cursor: pointer; color: #888; font-size: 18px; background:none; border:none; }
    #prtech-chat-messages {
      flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px;
    }
    .prtech-msg { max-width: 85%; padding: 9px 12px; border-radius: 12px; font-size: 13.5px; line-height: 1.4; }
    .prtech-msg.user { align-self: flex-end; background: #fff; color: #000; border-bottom-right-radius: 3px; }
    .prtech-msg.bot { align-self: flex-start; background: #1a1a1a; color: #eee; border-bottom-left-radius: 3px; }
    .prtech-msg.typing { align-self: flex-start; background: #1a1a1a; color: #888; font-style: italic; }
    #prtech-chat-input-row { display: flex; border-top: 1px solid #262626; padding: 10px; gap: 8px; }
    #prtech-chat-input {
      flex: 1; background: #111; border: 1px solid #333; border-radius: 8px; color: #fff;
      padding: 9px 10px; font-size: 13.5px; outline: none;
    }
    #prtech-chat-send {
      background: #fff; color: #000; border: none; border-radius: 8px; padding: 0 14px;
      font-weight: 600; cursor: pointer; font-size: 13px;
    }
    #prtech-chat-send:disabled { opacity: 0.5; cursor: not-allowed; }
  `;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.id = "prtech-chat-btn";
  btn.innerHTML = `<img src="/hero_robot.png" alt="AI Agent" />`;
  document.body.appendChild(btn);

  const win = document.createElement("div");
  win.id = "prtech-chat-window";
  win.innerHTML = `
    <div id="prtech-chat-header">
      <span>PRTECH AI Agent</span>
      <button id="prtech-chat-close">&times;</button>
    </div>
    <div id="prtech-chat-messages"></div>
    <div id="prtech-chat-input-row">
      <input id="prtech-chat-input" type="text" placeholder="Ask about services, pricing..." />
      <button id="prtech-chat-send">Send</button>
    </div>
  `;
  document.body.appendChild(win);

  const messagesEl = win.querySelector("#prtech-chat-messages");
  const inputEl = win.querySelector("#prtech-chat-input");
  const sendBtn = win.querySelector("#prtech-chat-send");

  function addMessage(text, role) {
    const div = document.createElement("div");
    div.className = `prtech-msg ${role}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  addMessage("Hi! I'm the PRTECH.AI agent. Ask me about services, pricing, or portfolio.", "bot");

  btn.addEventListener("click", () => {
    win.classList.toggle("open");
    if (win.classList.contains("open")) inputEl.focus();
  });
  win.querySelector("#prtech-chat-close").addEventListener("click", () => win.classList.remove("open"));

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text) return;
    addMessage(text, "user");
    history.push({ role: "user", content: text });
    inputEl.value = "";
    sendBtn.disabled = true;

    const typingEl = addMessage("Typing...", "typing");

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();
      typingEl.remove();

      if (data.reply) {
        addMessage(data.reply, "bot");
        history.push({ role: "assistant", content: data.reply });
      } else {
        addMessage("Sorry, something went wrong. Try again or call +91 97873 61860.", "bot");
      }
    } catch (err) {
      typingEl.remove();
      addMessage("Connection issue. Please try again shortly.", "bot");
    } finally {
      sendBtn.disabled = false;
    }
  }

  sendBtn.addEventListener("click", sendMessage);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });
})();
