
(() => {
  "use strict";

  const API_URL =
    "https://zernovix-api.zeydal-dev.workers.dev/api/chat";

  const state = {
    messages: [],
    isLoading: false,
    recognition: null
  };

  const elements = {
    messages: document.getElementById("messages"),
    welcome: document.getElementById("welcomeScreen"),
    form: document.getElementById("chatForm"),
    input: document.getElementById("messageInput"),
    send: document.getElementById("sendBtn"),
    voice: document.getElementById("voiceBtn"),
    language: document.getElementById("languageSelect")
  };

  function scrollToBottom() {
    elements.messages.scrollTop =
      elements.messages.scrollHeight;
  }

  function hideWelcome() {
    if (elements.welcome) {
      elements.welcome.style.display = "none";
    }
  }

  function showWelcome() {
    if (elements.welcome) {
      elements.welcome.style.display = "";
    }
  }

  function addMessage(role, content) {
    const message = document.createElement("div");
    message.className = `message ${role}`;

    const text = document.createElement("div");
    text.className = "message-content";
    text.textContent = content;

    if (role === "assistant") {
      const wrapper = document.createElement("div");
      wrapper.className = "assistant-message-wrapper";

      const actions = document.createElement("div");
      actions.className = "message-actions";

      const copyButton = document.createElement("button");
      copyButton.type = "button";
      copyButton.className = "copy-message-btn";
      copyButton.textContent = "Kopyala";
      copyButton.title = "Yanıtı kopyala";

      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(content);
          copyButton.textContent = "Kopyalandı";
          setTimeout(() => {
            copyButton.textContent = "Kopyala";
          }, 1500);
        } catch {
          copyButton.textContent = "Kopyalanamadı";
        }
      });

      actions.appendChild(copyButton);
      wrapper.appendChild(text);
      wrapper.appendChild(actions);
      message.appendChild(wrapper);
    } else {
      message.appendChild(text);
    }

    elements.messages.appendChild(message);

    state.messages.push({
      role,
      content
    });

    scrollToBottom();
    return message;
  }

  function showTyping() {
    const typing = document.createElement("div");
    typing.className = "typing-indicator";
    typing.id = "zernovixTyping";

    for (let i = 0; i < 3; i++) {
      typing.appendChild(document.createElement("span"));
    }

    elements.messages.appendChild(typing);
    scrollToBottom();
  }

  function removeTyping() {
    document.getElementById("zernovixTyping")?.remove();
  }

  async function requestAI() {
    const currentLanguage =
      elements.language?.value === "en" ? "en" : "tr";

    const currentMessage =
      state.messages[state.messages.length - 1];

    const history = state.messages.slice(0, -1);

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: currentMessage.content,
        history,
        language: currentLanguage
      })
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("Sunucudan geçerli bir yanıt alınamadı.");
    }

    if (!response.ok) {
      throw new Error(
        data.details || data.error || "API bağlantı hatası."
      );
    }

    if (!data.reply) {
      throw new Error("Yapay zekâ boş yanıt verdi.");
    }

    return data.reply;
  }

  async function sendMessage() {
    if (state.isLoading) return;

    const message = elements.input.value.trim();
    if (!message) return;

    hideWelcome();

    elements.input.value = "";
    elements.input.style.height = "auto";

    addMessage("user", message);

    state.isLoading = true;
    elements.send.disabled = true;

    showTyping();

    try {
      const reply = await requestAI();
      removeTyping();
      addMessage("assistant", reply);
    } catch (error) {
      removeTyping();

      addMessage(
        "assistant",
        "Üzgünüm, şu anda yanıt oluşturamadım.\n\n" +
        error.message +
        "\n\nLütfen tekrar dene."
      );

      console.error("ZERNOVIX AI:", error);
    } finally {
      state.isLoading = false;
      elements.send.disabled = false;
      elements.input.focus();
    }
  }

  function clearChat() {
    state.messages = [];
    state.isLoading = false;

    removeTyping();
    elements.messages.innerHTML = "";

    elements.input.value = "";
    elements.input.style.height = "auto";

    elements.send.disabled = false;

    showWelcome();
  }

  function setupVoice() {
    if (!elements.voice) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      elements.voice.addEventListener("click", () => {
        alert("Tarayıcın sesli yazma özelliğini desteklemiyor.");
      });
      return;
    }

    elements.voice.addEventListener("click", () => {
      if (state.recognition) {
        state.recognition.stop();
        state.recognition = null;
        return;
      }

      const recognition = new SpeechRecognition();

      recognition.lang =
        elements.language?.value === "en"
          ? "en-US"
          : "tr-TR";

      recognition.continuous = false;
      recognition.interimResults = false;

      state.recognition = recognition;

      recognition.onresult = (event) => {
        const transcript =
          event.results[0][0].transcript;

        elements.input.value =
          (elements.input.value + " " + transcript).trim();

        elements.input.dispatchEvent(
          new Event("input", { bubbles: true })
        );
      };

      recognition.onerror = () => {
        state.recognition = null;
      };

      recognition.onend = () => {
        state.recognition = null;
      };

      recognition.start();
    });
  }

  function bindEvents() {
    elements.form.addEventListener("submit", (event) => {
      event.preventDefault();
      sendMessage();
    });

    elements.input.addEventListener("keydown", (event) => {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
      ) {
        event.preventDefault();
        sendMessage();
      }
    });

    elements.input.addEventListener("input", () => {
      elements.input.style.height = "auto";
      elements.input.style.height =
        Math.min(elements.input.scrollHeight, 180) + "px";
    });

    document.querySelectorAll("[data-prompt]").forEach(button => {
      button.addEventListener("click", () => {
        elements.input.value =
          button.getAttribute("data-prompt") || "";

        elements.input.focus();
        elements.input.dispatchEvent(
          new Event("input", { bubbles: true })
        );
      });
    });

    document.addEventListener("zernovix:newchat", clearChat);
    setupVoice();
  }

  function init() {
    if (
      !elements.messages ||
      !elements.form ||
      !elements.input ||
      !elements.send
    ) {
      console.error("ZERNOVIX AI: Gerekli HTML elementleri bulunamadı.");
      return;
    }

    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.ZernovixChat = {
    clearChat,
    sendMessage,
    getMessages: () => [...state.messages]
  };
})();
