
"use strict";

/* =====================================
   ZERNOVIX AI - APPLICATION CORE
===================================== */

const ZernovixApp = (() => {

  const state = {
    language: localStorage.getItem("zernovix_language") || "tr",
    sidebarOpen: false
  };

  /* LANGUAGE DATA */

  const translations = {
    tr: {
      newChat: "Yeni sohbet",
      history: "SOHBET GEÇMİŞİ",
      emptyHistory: "Henüz sohbet bulunmuyor.",
      settings: "Ayarlar",
      profile: "Profil",
      welcomeLabel: "ZERNOVIX YAPAY ZEKÂ",
      welcomeTitle: "Yapay zekânın yeni nesline hoş geldin.",
      welcomeDescription: "Düşüncelerini geliştir, sorularını sor ve geleceği birlikte şekillendir.",
      ideaTitle: "Fikir geliştir",
      ideaDescription: "Yeni fikirler keşfet",
      codeTitle: "Kodlama",
      codeDescription: "Yazılım projeleri geliştir",
      learnTitle: "Bilgi edin",
      learnDescription: "Yeni bilgiler öğren",
      writeTitle: "İçerik oluştur",
      writeDescription: "Metinlerini hazırla",
      messagePlaceholder: "ZERNOVIX AI'ye mesajını yaz...",
      footerNote: "ZERNOVIX AI hata yapabilir. Önemli bilgileri kontrol et.",
      settingsTitle: "Ayarlar",
      languageTitle: "Dil",
      languageDescription: "Uygulama dilini seç.",
      profileTitle: "Profil",
      newChatCreated: "Yeni sohbet hazır.",
      emptyMessage: "Lütfen önce bir mesaj yaz."
    },

    en: {
      newChat: "New chat",
      history: "CHAT HISTORY",
      emptyHistory: "No conversations yet.",
      settings: "Settings",
      profile: "Profile",
      welcomeLabel: "ZERNOVIX ARTIFICIAL INTELLIGENCE",
      welcomeTitle: "Welcome to the next generation of AI.",
      welcomeDescription: "Develop your ideas, ask questions and shape the future together.",
      ideaTitle: "Develop ideas",
      ideaDescription: "Discover new ideas",
      codeTitle: "Coding",
      codeDescription: "Build software projects",
      learnTitle: "Learn something",
      learnDescription: "Discover new knowledge",
      writeTitle: "Create content",
      writeDescription: "Prepare your texts",
      messagePlaceholder: "Write a message to ZERNOVIX AI...",
      footerNote: "ZERNOVIX AI can make mistakes. Check important information.",
      settingsTitle: "Settings",
      languageTitle: "Language",
      languageDescription: "Choose your application language.",
      profileTitle: "Profile",
      newChatCreated: "New chat is ready.",
      emptyMessage: "Please write a message first."
    }
  };

  /* LANGUAGE SYSTEM */

  function applyLanguage(language) {
    if (!translations[language]) {
      language = "tr";
    }

    state.language = language;

    localStorage.setItem("zernovix_language", language);

    document.documentElement.lang = language;

    document.querySelectorAll("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      const translatedText = translations[language][key];

      if (translatedText) {
        element.textContent = translatedText;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      const key = element.dataset.i18nPlaceholder;
      const translatedText = translations[language][key];

      if (translatedText) {
        element.placeholder = translatedText;
      }
    });

    const languageSelect = document.getElementById("languageSelect");

    if (languageSelect) {
      languageSelect.value = language;
    }

    document.title = "ZERNOVIX AI";
  }

  function translate(key) {
    return translations[state.language][key] || key;
  }

  /* SIDEBAR */

  function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");

    if (!sidebar) return;

    state.sidebarOpen = !state.sidebarOpen;

    sidebar.classList.toggle("open", state.sidebarOpen);
  }

  function closeSidebar() {
    const sidebar = document.getElementById("sidebar");

    if (!sidebar) return;

    state.sidebarOpen = false;
    sidebar.classList.remove("open");
  }

  /* NEW CHAT */

  function createNewChat() {
    const messages = document.getElementById("messages");
    const welcomeScreen = document.getElementById("welcomeScreen");
    const messageInput = document.getElementById("messageInput");

    if (messages) {
      messages.innerHTML = "";
    }

    if (welcomeScreen) {
      welcomeScreen.style.display = "block";
    }

    if (messageInput) {
      messageInput.value = "";
      messageInput.focus();
    }

    closeSidebar();

    document.dispatchEvent(new CustomEvent("zernovix:newchat"));

    return true;
  }

  /* SETTINGS */

  function openSettings() {
    document.dispatchEvent(new CustomEvent("zernovix:settings"));
  }

  function openProfile() {
    document.dispatchEvent(new CustomEvent("zernovix:profile"));
  }

  /* EVENT LISTENERS */

  function bindEvents() {

    const languageSelect = document.getElementById("languageSelect");
    const newChatBtn = document.getElementById("newChatBtn");
    const menuBtn = document.getElementById("menuBtn");
    const settingsBtn = document.getElementById("settingsBtn");
    const profileBtn = document.getElementById("profileBtn");

    if (languageSelect) {
      languageSelect.addEventListener("change", event => {
        applyLanguage(event.target.value);
      });
    }

    if (newChatBtn) {
      newChatBtn.addEventListener("click", createNewChat);
    }

    if (menuBtn) {
      menuBtn.addEventListener("click", toggleSidebar);
    }

    if (settingsBtn) {
      settingsBtn.addEventListener("click", openSettings);
    }

    if (profileBtn) {
      profileBtn.addEventListener("click", openProfile);
    }

    document.querySelectorAll(".suggestion-card").forEach(button => {
      button.addEventListener("click", () => {

        const prompt = button.dataset.prompt;
        const messageInput = document.getElementById("messageInput");

        if (!messageInput || !prompt) return;

        messageInput.value = prompt;
        messageInput.focus();

      });
    });

    document.addEventListener("click", event => {
      const sidebar = document.getElementById("sidebar");
      const menuBtn = document.getElementById("menuBtn");

      if (
        window.innerWidth <= 760 &&
        state.sidebarOpen &&
        sidebar &&
        !sidebar.contains(event.target) &&
        menuBtn &&
        !menuBtn.contains(event.target)
      ) {
        closeSidebar();
      }
    });

  }

  /* INITIALIZATION */

  function init() {
    applyLanguage(state.language);
    bindEvents();

    console.log("ZERNOVIX AI application initialized.");
  }

  return {
    init,
    applyLanguage,
    translate,
    createNewChat,
    toggleSidebar,
    closeSidebar
  };

})();

/* START APPLICATION */

document.addEventListener("DOMContentLoaded", () => {
  ZernovixApp.init();
});

/* GLOBAL ACCESS */

window.ZernovixApp = ZernovixApp;

