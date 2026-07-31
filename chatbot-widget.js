// chatbot-widget.js — PRTECH.AI Production Enterprise AI Chatbot
// Includes complete legal policy retrieval (Terms of Service, Privacy Policy, Refund & Cancellation Policy),
// packages/pricing knowledge base, instant multi-device responsiveness, and auto-focus controls.

(function () {
  const CHAT_ENDPOINT = "/.netlify/functions/chat";
  let history = [];

  // Inject Widget Styles
  const style = document.createElement("style");
  style.textContent = `
    /* Floating Chat Container & Animations */
    @keyframes prtechBotFloat {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-7px) rotate(1.5deg); }
    }

    @keyframes prtechPulseGlow {
      0%, 100% {
        box-shadow: 0 0 20px rgba(0, 195, 255, 0.5), 0 0 40px rgba(0, 102, 255, 0.3), inset 0 0 15px rgba(0, 212, 255, 0.4);
      }
      50% {
        box-shadow: 0 0 35px rgba(0, 225, 255, 0.8), 0 0 60px rgba(0, 140, 255, 0.5), inset 0 0 22px rgba(0, 255, 240, 0.6);
      }
    }

    @keyframes prtechRingExpand {
      0% { transform: scale(0.9); opacity: 0.8; }
      100% { transform: scale(1.6); opacity: 0; }
    }

    @keyframes prtechTypingBounce {
      0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
      40% { transform: translateY(-6px); opacity: 1; }
    }

    @keyframes prtechSlideIn {
      from { opacity: 0; transform: translateY(12px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes prtechTooltipPop {
      0% { opacity: 0; transform: translateY(10px) scale(0.9); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* Floating Action Button Wrapper */
    #prtech-chat-btn-wrapper {
      position: fixed;
      bottom: 28px;
      right: 28px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Corporate Callout Tooltip Pill */
    #prtech-chat-tooltip {
      background: rgba(10, 16, 30, 0.94);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(0, 212, 255, 0.4);
      color: #ffffff;
      padding: 9px 15px;
      border-radius: 30px;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.2px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 180, 255, 0.25);
      display: flex;
      align-items: center;
      gap: 8px;
      animation: prtechTooltipPop 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
    }
    #prtech-chat-tooltip:hover {
      border-color: rgba(0, 230, 255, 0.8);
      box-shadow: 0 10px 35px rgba(0, 0, 0, 0.6), 0 0 25px rgba(0, 220, 255, 0.4);
    }
    #prtech-chat-tooltip .tooltip-icon {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #prtech-chat-tooltip .tooltip-close {
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.6);
      font-size: 16px;
      cursor: pointer;
      padding: 0 0 0 4px;
      line-height: 1;
      display: flex;
      align-items: center;
    }
    #prtech-chat-tooltip .tooltip-close:hover {
      color: #ffffff;
    }

    /* Main Floating Circular Button */
    #prtech-chat-btn {
      position: relative;
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, rgba(15, 25, 45, 0.95), rgba(4, 10, 22, 0.98));
      border: 2px solid rgba(0, 212, 255, 0.7);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      outline: none;
      padding: 0;
      animation: prtechBotFloat 3.5s ease-in-out infinite, prtechPulseGlow 2.5s infinite;
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.3s ease;
      touch-action: manipulation;
    }
    #prtech-chat-btn:hover {
      transform: scale(1.1) translateY(-2px);
      border-color: rgba(0, 255, 240, 1);
    }
    #prtech-chat-btn:active {
      transform: scale(0.95);
    }

    /* Expanding Pulse Aura Behind Button */
    #prtech-chat-btn::before {
      content: '';
      position: absolute;
      inset: -6px;
      border-radius: 50%;
      border: 2px solid rgba(0, 212, 255, 0.6);
      animation: prtechRingExpand 2.2s infinite ease-out;
      pointer-events: none;
    }

    /* Avatar Image inside Button */
    .prtech-btn-avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      transition: transform 0.3s ease, opacity 0.3s ease;
    }

    /* Close (X) icon when open */
    .prtech-btn-close-icon {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      color: #ffffff;
      opacity: 0;
      transform: rotate(-90deg) scale(0.5);
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    #prtech-chat-btn.is-open .prtech-btn-avatar {
      opacity: 0;
      transform: scale(0.5) rotate(90deg);
    }
    #prtech-chat-btn.is-open .prtech-btn-close-icon {
      opacity: 1;
      transform: rotate(0deg) scale(1);
    }

    /* Online Status Indicator Dot */
    .prtech-online-badge {
      position: absolute;
      top: 2px;
      right: 2px;
      width: 15px;
      height: 15px;
      background: #00ff88;
      border: 2.5px solid #060c18;
      border-radius: 50%;
      box-shadow: 0 0 10px #00ff88;
      z-index: 2;
    }

    /* Overlay Backdrop ONLY for Mobile Screen Sizes */
    #prtech-chat-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(4, 8, 16, 0.65);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      z-index: 99990;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
      display: none;
    }

    /* Main Chat Window Popup */
    #prtech-chat-window {
      position: fixed;
      bottom: 108px;
      right: 28px;
      width: 380px;
      max-width: calc(100vw - 32px);
      height: 560px;
      max-height: calc(100vh - 130px);
      background: rgba(8, 14, 26, 0.96);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 24px;
      z-index: 99998;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 25px 70px rgba(0, 0, 0, 0.8), 0 0 40px rgba(0, 180, 255, 0.2);
      transform: translateY(20px) scale(0.95);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease, border-color 0.3s ease;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    #prtech-chat-window.open {
      transform: translateY(0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }

    /* Window Header */
    #prtech-chat-header {
      padding: 16px 20px;
      background: linear-gradient(180deg, rgba(15, 25, 45, 0.95), rgba(8, 14, 26, 0.9));
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      user-select: none;
    }

    .prtech-header-profile {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .prtech-header-avatar-box {
      position: relative;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1.5px solid rgba(0, 212, 255, 0.6);
      overflow: hidden;
      background: #000;
      flex-shrink: 0;
    }

    .prtech-header-avatar-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .prtech-header-info {
      display: flex;
      flex-direction: column;
    }

    .prtech-header-title {
      color: #ffffff;
      font-weight: 700;
      font-size: 14.5px;
      letter-spacing: 0.3px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .prtech-header-sub {
      color: #00e1ff;
      font-size: 11px;
      display: flex;
      align-items: center;
      gap: 5px;
      margin-top: 2px;
      letter-spacing: 0.2px;
    }

    .prtech-header-sub .dot {
      width: 6px;
      height: 6px;
      background: #00ff88;
      border-radius: 50%;
      box-shadow: 0 0 6px #00ff88;
    }

    .prtech-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .prtech-header-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.7);
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 14px;
    }
    .prtech-header-btn:hover {
      background: rgba(0, 212, 255, 0.2);
      color: #ffffff;
      border-color: rgba(0, 212, 255, 0.5);
    }
    .prtech-header-btn svg {
      width: 14px;
      height: 14px;
      stroke: currentColor;
    }

    /* Messages Scroll Area */
    #prtech-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 18px 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      scroll-behavior: smooth;
    }

    #prtech-chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    #prtech-chat-messages::-webkit-scrollbar-track {
      background: transparent;
    }
    #prtech-chat-messages::-webkit-scrollbar-thumb {
      background: rgba(0, 212, 255, 0.25);
      border-radius: 10px;
    }
    #prtech-chat-messages::-webkit-scrollbar-thumb:hover {
      background: rgba(0, 212, 255, 0.5);
    }

    /* Corporate Welcome Banner & Quick Prompts */
    .prtech-welcome-card {
      background: linear-gradient(135deg, rgba(0, 140, 255, 0.12), rgba(0, 230, 255, 0.05));
      border: 1px solid rgba(0, 212, 255, 0.25);
      border-radius: 16px;
      padding: 16px;
      color: #e0f2fe;
      font-size: 13px;
      line-height: 1.5;
      animation: prtechSlideIn 0.3s ease;
    }
    .prtech-welcome-title {
      color: #ffffff;
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .prtech-welcome-title::before {
      content: '';
      display: inline-block;
      width: 3px;
      height: 12px;
      background: #00e1ff;
      border-radius: 2px;
    }

    .prtech-quick-prompts {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }

    .prtech-chip {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(0, 212, 255, 0.3);
      color: #00e1ff;
      border-radius: 8px;
      padding: 7px 11px;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      user-select: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .prtech-chip svg {
      width: 12px;
      height: 12px;
      stroke: currentColor;
    }
    .prtech-chip:hover {
      background: linear-gradient(135deg, rgba(0, 180, 255, 0.3), rgba(0, 100, 255, 0.4));
      color: #ffffff;
      border-color: rgba(0, 240, 255, 0.8);
      transform: translateY(-1px);
    }

    /* Message Bubbles */
    .prtech-msg-row {
      display: flex;
      gap: 10px;
      align-items: flex-end;
      animation: prtechSlideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .prtech-msg-row.user {
      justify-content: flex-end;
    }

    .prtech-msg-row.bot {
      justify-content: flex-start;
    }

    .prtech-msg-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid rgba(0, 212, 255, 0.4);
      object-fit: cover;
      flex-shrink: 0;
      margin-bottom: 2px;
    }

    .prtech-msg {
      max-width: 84%;
      padding: 11px 15px;
      border-radius: 14px;
      font-size: 13px;
      line-height: 1.5;
      word-break: break-word;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }

    .prtech-msg-row.user .prtech-msg {
      background: linear-gradient(135deg, #0066ff, #00c6ff);
      color: #ffffff;
      border-bottom-right-radius: 3px;
      font-weight: 400;
    }

    .prtech-msg-row.bot .prtech-msg {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #f0f6fc;
      border-bottom-left-radius: 3px;
    }

    .prtech-msg.typing-box {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 12px 18px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 14px;
      border-bottom-left-radius: 3px;
    }

    .prtech-typing-dot {
      width: 7px;
      height: 7px;
      background: #00e1ff;
      border-radius: 50%;
      animation: prtechTypingBounce 1.4s infinite ease-in-out both;
    }
    .prtech-typing-dot:nth-child(1) { animation-delay: 0s; }
    .prtech-typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .prtech-typing-dot:nth-child(3) { animation-delay: 0.4s; }

    /* Input Footer & Caret Cursor Styling */
    #prtech-chat-input-row {
      padding: 12px 14px;
      background: rgba(10, 16, 28, 0.98);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: text;
    }

    #prtech-chat-input {
      flex: 1;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(0, 212, 255, 0.35);
      border-radius: 12px;
      color: #ffffff;
      padding: 11px 15px;
      font-size: 13.5px;
      outline: none;
      transition: all 0.2s ease;
      font-family: inherit;
      cursor: text;
      caret-color: #00e1ff;
    }
    #prtech-chat-input::placeholder {
      color: rgba(255, 255, 255, 0.45);
    }
    #prtech-chat-input:focus {
      border-color: rgba(0, 240, 255, 0.9);
      background: rgba(255, 255, 255, 0.1);
      box-shadow: 0 0 16px rgba(0, 212, 255, 0.4);
    }

    #prtech-chat-send {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: linear-gradient(135deg, #00e1ff, #0066ff);
      border: none;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
      flex-shrink: 0;
      box-shadow: 0 4px 15px rgba(0, 150, 255, 0.4);
    }
    #prtech-chat-send:hover:not(:disabled) {
      transform: scale(1.06);
      box-shadow: 0 6px 20px rgba(0, 200, 255, 0.6);
    }
    #prtech-chat-send:active:not(:disabled) {
      transform: scale(0.95);
    }
    #prtech-chat-send:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      box-shadow: none;
    }
    #prtech-chat-send svg {
      width: 18px;
      height: 18px;
      fill: currentColor;
    }

    /* Mobile Only Responsiveness */
    @media (max-width: 600px) {
      #prtech-chat-backdrop {
        display: block;
      }
      #prtech-chat-backdrop.active {
        opacity: 1;
        pointer-events: auto;
      }

      #prtech-chat-btn-wrapper {
        bottom: 20px;
        right: 20px;
      }

      #prtech-chat-btn {
        width: 60px;
        height: 60px;
      }

      #prtech-chat-window {
        right: 16px;
        left: 16px;
        bottom: 90px;
        width: auto;
        max-width: none;
        height: min(520px, calc(100vh - 110px));
        border-radius: 20px;
      }

      #prtech-chat-tooltip {
        font-size: 12.5px;
        padding: 8px 14px;
      }
    }

    body.prtech-chat-open-mobile {
      overflow: hidden !important;
    }
  `;
  document.head.appendChild(style);

  // 1. Create Backdrop (Only shown on mobile <= 600px)
  const backdrop = document.createElement("div");
  backdrop.id = "prtech-chat-backdrop";
  document.body.appendChild(backdrop);

  // 2. Create Floating Button & Tooltip Wrapper
  const wrapper = document.createElement("div");
  wrapper.id = "prtech-chat-btn-wrapper";

  wrapper.innerHTML = `
    <div id="prtech-chat-tooltip" role="button" aria-label="Open chat tooltip">
      <span class="tooltip-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00e1ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </span>
      <span>PRTECH AI Assistant</span>
      <button class="tooltip-close" id="prtech-tooltip-close" aria-label="Close tooltip">&times;</button>
    </div>
    <button id="prtech-chat-btn" aria-label="Toggle AI Assistant Chat">
      <span class="prtech-online-badge"></span>
      <img src="chatbot_avatar.png" alt="PRTECH AI Assistant" class="prtech-btn-avatar" />
      <div class="prtech-btn-close-icon">&times;</div>
    </button>
  `;
  document.body.appendChild(wrapper);

  // 3. Create Chat Window
  const win = document.createElement("div");
  win.id = "prtech-chat-window";
  win.innerHTML = `
    <div id="prtech-chat-header">
      <div class="prtech-header-profile">
        <div class="prtech-header-avatar-box">
          <img src="chatbot_avatar.png" alt="PRTECH AI Bot" />
        </div>
        <div class="prtech-header-info">
          <div class="prtech-header-title">PRTECH.AI Assistant</div>
          <div class="prtech-header-sub"><span class="dot"></span> ONLINE • INSTANT RESPONSES</div>
        </div>
      </div>
      <div class="prtech-header-actions">
        <button class="prtech-header-btn" id="prtech-chat-clear" title="Clear Conversation">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
        <button class="prtech-header-btn" id="prtech-chat-close" title="Close Chat">&times;</button>
      </div>
    </div>
    <div id="prtech-chat-messages">
      <div class="prtech-welcome-card">
        <div class="prtech-welcome-title">PRTECH.AI Enterprise Support</div>
        Welcome. I am your AI assistant for services, packages, refund policies, and legal terms. How can we assist your business today?
        <div class="prtech-quick-prompts">
          <button class="prtech-chip" data-prompt="What services do you offer?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            Services & Solutions
          </button>
          <button class="prtech-chip" data-prompt="What are your pricing packages?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
            Pricing Packages
          </button>
          <button class="prtech-chip" data-prompt="What is your refund policy?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
            Refund Policy
          </button>
          <button class="prtech-chip" data-prompt="What are your Terms of Service and Privacy Policy?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            Terms & Privacy
          </button>
          <button class="prtech-chip" data-prompt="How do I contact support or sales?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            Contact Sales
          </button>
        </div>
      </div>
    </div>
    <div id="prtech-chat-input-row">
      <input id="prtech-chat-input" type="text" placeholder="Ask about services, pricing, refund policy..." autocomplete="off" />
      <button id="prtech-chat-send" aria-label="Send message">
        <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
      </button>
    </div>
  `;
  document.body.appendChild(win);

  // References
  const chatBtn = wrapper.querySelector("#prtech-chat-btn");
  const tooltip = wrapper.querySelector("#prtech-chat-tooltip");
  const tooltipClose = wrapper.querySelector("#prtech-tooltip-close");
  const closeBtn = win.querySelector("#prtech-chat-close");
  const clearBtn = win.querySelector("#prtech-chat-clear");
  const messagesEl = win.querySelector("#prtech-chat-messages");
  const inputEl = win.querySelector("#prtech-chat-input");
  const inputRow = win.querySelector("#prtech-chat-input-row");
  const sendBtn = win.querySelector("#prtech-chat-send");

  // Guaranteed Focus Helper Function
  function focusInput() {
    if (!inputEl) return;
    inputEl.focus();
    try {
      const len = inputEl.value.length;
      inputEl.setSelectionRange(len, len);
    } catch (e) {}
  }

  // Toggle State Functions
  function openChat() {
    win.classList.add("open");
    chatBtn.classList.add("is-open");
    tooltip.style.display = "none";
    
    // Only activate backdrop on mobile screens (<= 600px)
    if (window.innerWidth <= 600) {
      backdrop.classList.add("active");
      document.body.classList.add("prtech-chat-open-mobile");
    }
    
    // Auto focus cursor multiple times during open animation
    focusInput();
    setTimeout(focusInput, 50);
    setTimeout(focusInput, 150);
    setTimeout(focusInput, 300);
  }

  function closeChat() {
    win.classList.remove("open");
    chatBtn.classList.remove("is-open");
    backdrop.classList.remove("active");
    document.body.classList.remove("prtech-chat-open-mobile");
  }

  function toggleChat() {
    if (win.classList.contains("open")) {
      closeChat();
    } else {
      openChat();
    }
  }

  // Event Listeners for Easy Open/Close
  chatBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleChat();
  });

  tooltip.addEventListener("click", (e) => {
    if (e.target === tooltipClose) return;
    openChat();
  });

  tooltipClose.addEventListener("click", (e) => {
    e.stopPropagation();
    tooltip.style.display = "none";
  });

  closeBtn.addEventListener("click", closeChat);
  backdrop.addEventListener("click", closeChat);

  // Click outside chat window on desktop closes it naturally
  document.addEventListener("click", (e) => {
    if (!win.classList.contains("open")) return;
    if (window.innerWidth > 600) {
      if (!win.contains(e.target) && !wrapper.contains(e.target)) {
        closeChat();
      }
    }
  });

  // Click inside input row or inside chat window auto-focuses cursor
  inputRow.addEventListener("click", focusInput);
  win.addEventListener("click", (e) => {
    if (!e.target.closest("button") && !e.target.closest(".prtech-chip") && !e.target.closest("a")) {
      focusInput();
    }
  });

  // Focus input when window transition finishes
  win.addEventListener("transitionend", (e) => {
    if (win.classList.contains("open") && e.propertyName === "transform") {
      focusInput();
    }
  });

  // Escape Key Listener to Close Easily
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && win.classList.contains("open")) {
      closeChat();
    }
  });

  // Clear Chat History
  clearBtn.addEventListener("click", () => {
    history = [];
    messagesEl.innerHTML = `
      <div class="prtech-welcome-card">
        <div class="prtech-welcome-title">Conversation Cleared</div>
        Feel free to ask any questions regarding PRTECH.AI services, web design, pricing, or refund policies.
        <div class="prtech-quick-prompts">
          <button class="prtech-chip" data-prompt="What services do you offer?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            Services & Solutions
          </button>
          <button class="prtech-chip" data-prompt="What are your pricing packages?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
            Pricing Packages
          </button>
          <button class="prtech-chip" data-prompt="What is your refund policy?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
            Refund Policy
          </button>
          <button class="prtech-chip" data-prompt="What are your Terms of Service and Privacy Policy?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            Terms & Privacy
          </button>
          <button class="prtech-chip" data-prompt="How do I contact support or sales?">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            Contact Sales
          </button>
        </div>
      </div>
    `;
    bindChipEvents();
    focusInput();
  });

  // Add Message Helper
  function addMessage(text, role) {
    const row = document.createElement("div");
    row.className = `prtech-msg-row ${role}`;

    if (role === "bot") {
      const avatarImg = document.createElement("img");
      avatarImg.src = "chatbot_avatar.png";
      avatarImg.alt = "Bot";
      avatarImg.className = "prtech-msg-avatar";
      row.appendChild(avatarImg);
    }

    const msgDiv = document.createElement("div");
    msgDiv.className = "prtech-msg";
    
    // Clean corporate formatting
    const formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
    msgDiv.innerHTML = formatted;

    row.appendChild(msgDiv);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }

  // Show Typing Indicator
  function showTyping() {
    const row = document.createElement("div");
    row.className = "prtech-msg-row bot typing-row";

    const avatarImg = document.createElement("img");
    avatarImg.src = "chatbot_avatar.png";
    avatarImg.alt = "Bot";
    avatarImg.className = "prtech-msg-avatar";

    const typingBox = document.createElement("div");
    typingBox.className = "prtech-msg typing-box";
    typingBox.innerHTML = `
      <span class="prtech-typing-dot"></span>
      <span class="prtech-typing-dot"></span>
      <span class="prtech-typing-dot"></span>
    `;

    row.appendChild(avatarImg);
    row.appendChild(typingBox);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }

  // Production Knowledge Base Engine (Legal Policies, Services, Pricing & Terms)
  function getSmartFallbackReply(userText) {
    const text = userText.toLowerCase();

    // 1. REFUND & CANCELLATION POLICY
    if (text.includes("refund") || text.includes("cancel") || text.includes("money back") || text.includes("return")) {
      return "REFUND & CANCELLATION POLICY:\n\n" +
        "• **Before Work Begins**: Eligible for a 100% full refund if cancelled within 24 hours of payment before design/development work starts (minus gateway fees).\n\n" +
        "• **Work In Progress**: Proportional billing for work delivered up to cancellation; unused advance balance is refunded.\n\n" +
        "• **Post-Delivery**: Delivered & live projects on custom domains are non-refundable.\n\n" +
        "• **AI Agent Packages**: Non-refundable once agent configuration is complete. Includes 1-month premium support & bug fixes at no additional cost.\n\n" +
        "• **Processing Time**: Approved refunds are issued within 7–10 business days.\n\n" +
        "To initiate a request, email **prtech.build@gmail.com** or call **+91 97873 61860**.";
    }

    // 2. PRIVACY & DATA HANDLING
    if (text.includes("privacy") || text.includes("data") || text.includes("security") || text.includes("cookie") || text.includes("gdpr")) {
      return "PRIVACY POLICY & DATA PROTECTION:\n\n" +
        "• **Collected Data**: Contact form inquiries (Name, Email, Business Name, Project Details) submitted voluntarily.\n\n" +
        "• **Chatbot Logs**: Conversation messages are processed for instant answers and may be temporarily logged for quality assurance. Do not submit sensitive financial details.\n\n" +
        "• **AI Processing**: Data is processed securely via enterprise AI infrastructure (Groq, OpenAI, Anthropic).\n\n" +
        "• **Data Rights**: We never sell your personal data. You may request data access, correction, or deletion anytime by emailing **prtech.build@gmail.com**.";
    }

    // 3. TERMS OF SERVICE & CODE OWNERSHIP
    if (text.includes("term") || text.includes("condition") || text.includes("ip") || text.includes("ownership") || text.includes("copyright") || text.includes("revision") || text.includes("timeline")) {
      return "TERMS OF SERVICE HIGHLIGHTS:\n\n" +
        "• **Full Code Ownership**: Upon complete payment, 100% intellectual property and code ownership transfers to the client.\n\n" +
        "• **Standard Timeline**: Projects are typically completed within 2–4 weeks from confirmed scope and receipt of client assets.\n\n" +
        "• **Included Revisions**: Revisions during active development are included as agreed in your service tier.\n\n" +
        "• **Operator**: PRTECH.AI operated by Prakash (Coimbatore, Tamil Nadu, India).";
    }

    // 4. PACKAGES & PRICING
    if (text.includes("price") || text.includes("cost") || text.includes("package") || text.includes("rate") || text.includes("fee") || text.includes("plan")) {
      return "PRTECH.AI SERVICE PACKAGES:\n\n" +
        "• **Landing Page Package**: ₹999 (~$499)\n  Single-page website, high-speed layout, mobile responsive & SEO foundation.\n\n" +
        "• **Standard Web Package**: ₹2,999 (~$1,499)\n  Multi-page business portal, custom UI/UX design, animations & CMS integration.\n\n" +
        "• **AI Agents Package**: ₹5,999 (~$2,999)\n  Custom 24/7 AI Sales & Support bot, API integration & 1-month support.\n\n" +
        "• **Custom Projects**: Individually quoted based on technical scope.\n\n" +
        "All listed packages are single, one-time payments unless agreed otherwise in writing.";
    }

    // 5. SERVICES & SOLUTIONS
    if (text.includes("service") || text.includes("offer") || text.includes("do") || text.includes("build") || text.includes("tech")) {
      return "ENTERPRISE DIGITAL SERVICES:\n\n" +
        "1. **Custom Web & App Engineering**: High-performance corporate sites, web apps, and web portals.\n" +
        "2. **AI Agents & Voice Automation**: Custom trained AI assistants for 24/7 client engagement & lead capture.\n" +
        "3. **SEO & Performance Optimization**: Fast page load speeds, search ranking structure & analytics.\n" +
        "4. **UI/UX System Design**: Modern glassmorphic dark-mode design systems.\n\n" +
        "Which service aligns with your current project requirements?";
    }

    // 6. PORTFOLIO & SECTORS
    if (text.includes("portfolio") || text.includes("project") || text.includes("work") || text.includes("sample") || text.includes("case study")) {
      return "FEATURED CLIENT SECTORS:\n\n" +
        "• **Coffee Brands & Cafes**: E-commerce & interactive menu systems\n" +
        "• **Construction & Engineering**: Corporate showcase portals\n" +
        "• **Fitness Centers & Gyms**: Membership & booking web apps\n" +
        "• **Law Firms & Legal**: Legal consultation landing platforms\n" +
        "• **Restaurants**: Digital menu & online ordering portals\n\n" +
        "Explore live interactive previews on the portfolio section of this page.";
    }

    // 7. DIRECT CONTACT & SUPPORT
    if (text.includes("contact") || text.includes("call") || text.includes("phone") || text.includes("email") || text.includes("reach") || text.includes("support")) {
      return "DIRECT CONTACT & SUPPORT:\n\n" +
        "• **Telephone**: +91 97873 61860\n" +
        "• **Email**: prtech.build@gmail.com / contact@prtech.ai\n" +
        "• **Location**: Coimbatore, Tamil Nadu, India\n" +
        "• **Website**: prtech.netlify.app\n\n" +
        "Contact us anytime or click 'Book a Call' above to schedule a consultation.";
    }

    // 8. GENERAL CORPORATE RESPONSE
    return "Thank you for contacting PRTECH.AI Enterprise Support.\n\n" +
      "I can assist you with:\n" +
      "• **Services & Engineering Capabilities**\n" +
      "• **Packages & Pricing** (₹999 / ₹2,999 / ₹5,999)\n" +
      "• **Refund & Cancellation Policy**\n" +
      "• **Terms of Service & Data Privacy**\n" +
      "• **Direct Sales & Support Contact**\n\n" +
      "Please enter your query or select an option above.";
  }

  // Send Message Logic
  async function sendMessage(textToSend) {
    const text = textToSend || inputEl.value.trim();
    if (!text) return;

    addMessage(text, "user");
    history.push({ role: "user", content: text });
    if (!textToSend) inputEl.value = "";
    sendBtn.disabled = true;

    const typingRow = showTyping();

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      if (!res.ok) throw new Error("HTTP error " + res.status);
      const data = await res.json();
      typingRow.remove();

      if (data.reply) {
        addMessage(data.reply, "bot");
        history.push({ role: "assistant", content: data.reply });
      } else {
        const fallback = getSmartFallbackReply(text);
        addMessage(fallback, "bot");
        history.push({ role: "assistant", content: fallback });
      }
    } catch (err) {
      // Smooth corporate fallback if Netlify backend function is not running locally
      typingRow.remove();
      const fallback = getSmartFallbackReply(text);
      addMessage(fallback, "bot");
      history.push({ role: "assistant", content: fallback });
    } finally {
      sendBtn.disabled = false;
      focusInput();
    }
  }

  sendBtn.addEventListener("click", () => sendMessage());
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  // Handle Quick Chips
  function bindChipEvents() {
    messagesEl.querySelectorAll(".prtech-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const prompt = chip.getAttribute("data-prompt");
        if (prompt) sendMessage(prompt);
      });
    });
  }
  bindChipEvents();

  // Re-bind chip events whenever messages change
  const observer = new MutationObserver(() => bindChipEvents());
  observer.observe(messagesEl, { childList: true });
})();
