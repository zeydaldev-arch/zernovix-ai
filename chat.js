
"use strict";

/* ==========================================
   ZERNOVIX AI - CHAT ENGINE
   ChatGPT-style conversation interface
========================================== */

const ZernovixChat = (() => {

  // API adresini backend hazır olduğunda buraya ekleyeceğiz.
  const API_URL = "";

  const state = {
    messages: [],
    isLoading: false
  };

  const elements = {};

  /* ELEMENTS */

  function getElements() {
    elements.form = document.getElementById("chatForm");
    elements.input = document.getElementById("messageInput");
    elements.messages = document.getElementById("messages");
    elements.welcome = document.getElementById("welcomeScreen");
    elements.sendButton = document.getElementById("sendBtn");
  }

  /* MESSAGE CREATION */

  function createMessageElement(role, content) {
    const message = document.createElement("div");

    message.className = `message ${role}`;
    message.textContent = content;

    return message;
  }

  /* COPY MESSAGE */

  async function copyMessage(text, button) {
    try {
      await navigator.clipboard.writeText(text);

      const oldText = button.textContent;
      button.textContent = "Kopyalandı";

      setTimeout(() => {
        button.textContent = oldText;
      }, 1500);

    } catch (error) {
      console.error("Copy error:", error);
      button.textContent = "Kopyalanamadı";
    }
  }

  /* ASSISTANT MESSAGE */

  function addAssistantMessage(content) {
    const wrapper = document.createElement("div");
    wrapper.className = "assistant-message-wrapper";

    const message = createMessageElement("assistant", content);

    const actions = document.createElement("div");
    actions.className = "message-actions";

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "copy-message-btn";
    copyButton.textContent = "Kopyala";

    copyButton.addEventListener("click", () => {
      copyMessage(content, copyButton);
    });

    actions.appendChild(copyButton);

    wrapper.appendChild(message);
    wrapper.appendChild(actions);

    elements.messages.appendChild(wrapper);

    scrollToBottom();
  }

  /* USER MESSAGE */

  function addUserMessage(content) {
    const message = createMessageElement("user", content);

    elements.messages.appendChild(message);

    scrollToBottom();
  }

  /* TYPING INDICATOR */

  function showTyping() {
    const typing = document.createElement("div");

    typing.className = "message assistant typing-indicator";
    typing.id = "zernovixTyping";

    typing.innerHTML = `
      <span></span>
      <span></span>
      <span></span>
    `;

    elements.messages.appendChild(typing);

    scrollToBottom();
  }

  function hideTyping() {
    const typing = document.getElementById("zernovixTyping");

    if (typing) {
      typing.remove();
    }
  }

  /* SCROLL */

  function scrollToBottom() {
    requestAnimationFrame(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
      });
    });
  }

  /* WELCOME SCREEN */

  function hideWelcome() {
    if (elements.welcome) {
      elements.welcome.style.display = "none";
    }
  }

  function showWelcome() {
    if (elements.welcome) {
      elements.welcome.style.display = "block";
    }
  }

  /* BUTTON STATE */

  function setLoading(loading) {
    state.isLoading = loading;

    if (elements.sendButton) {
      elements.sendButton.disabled = loading;
      elements.sendButton.textContent = loading ? "..." : "↑";
    }

    if (elements.input) {
      elements.input.disabled = loading;
    }
  }

  /* API REQUEST */

  async function requestAI(message) {

    if (!API_URL) {
      throw new Error(
        "API bağlantısı henüz yapılandırılmadı. Backend bağlantısını tamamlamamız gerekiyor."
      );
    }

    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: message,
        history: state.messages.slice(0, -1),
        language: document.documentElement.lang || "tr"
      })
    });

    if (!response.ok) {
      throw new Error(
        `Sunucu hatası: ${response.status}`
      );
    }

    const data = await response.json();

    const reply =
      data.reply ||
      data.response ||
      data.output ||
      data.message;

    if (typeof reply !== "string" || !reply.trim()) {
      throw new Error("Sunucudan geçerli bir cevap alınamadı.");
    }

    return reply.trim();
  }

  /* SEND MESSAGE */

  async function sendMessage(text) {

    if (state.isLoading) return;

    const message = text.trim();

    if (!message) return;

    hideWelcome();

    addUserMessage(message);

    state.messages.push({
      role: "user",
      content: message
    });

    elements.input.value = "";
    elements.input.style.height = "auto";

    setLoading(true);
    showTyping();

    try {

      const reply = await requestAI(message);

      hideTyping();

      addAssistantMessage(reply);

      state.messages.push({
        role: "assistant",
        content: reply
      });

    } catch (error) {

      hideTyping();

      console.error("ZERNOVIX AI error:", error);

      const errorMessage =
        "Şu anda cevap oluşturulamıyor. Lütfen bağlantıyı kontrol edip tekrar dene.";

      addAssistantMessage(errorMessage);

    } finally {

      setLoading(false);

      if (elements.input) {
        elements.input.focus();
      }

    }
  }

  /* FORM EVENTS */

  function bindEvents() {

    if (!elements.form || !elements.input) return;

    elements.form.addEventListener("submit", event => {
      event.preventDefault();

      sendMessage(elements.input.value);
    });

    elements.input.addEventListener("keydown", event => {

      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
      ) {
        event.preventDefault();

        elements.form.requestSubmit();
      }

    });

    /* AUTO RESIZE */

    elements.input.addEventListener("input", () => {

      elements.input.style.height = "auto";

      elements.input.style.height =
        Math.min(elements.input.scrollHeight, 180) + "px";

    });

  }

  /* NEW CHAT EVENT */

  function bindApplicationEvents() {

    document.addEventListener("zernovix:newchat", () => {

      state.messages = [];

      if (elements.messages) {
        elements.messages.innerHTML = "";
      }

      showWelcome();

    });

  }

  /* INITIALIZATION */

  function init() {

    getElements();

    if (!elements.form || !elements.input || !elements.messages) {
      console.error("ZERNOVIX AI: Chat elements not found.");
      return;
    }

    bindEvents();
    bindApplicationEvents();

    console.log("ZERNOVIX AI chat engine initialized.");

  }

  return {
    init,
    sendMessage,
    addUserMessage,
    addAssistantMessage
  };

})();

/* START CHAT ENGINE */

document.addEventListener("DOMContentLoaded", () => {
  ZernovixChat.init();
});

/* GLOBAL ACCESS */

window.ZernovixChat = ZernovixChat;

