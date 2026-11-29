const translations = {
  en: {
    enter: "enter.",
    nav_works: "works",
    nav_about: "about",
    nav_contact: "contact",
    nav_commissions: "commissions",
    nav_shop: "shop",
    works_header: "works.",
    about_title: "faro.raw",
    about_soon: "— text coming soon —",
    contact_header: "contact.",
    commissions_header: "commissions.",
    commissions_status: "Commissions are currently closed.",
    commissions_body: "faro takes on a limited number of private commissions when available. Each piece is original — traditional media, graphite on paper.",
    commissions_notify: "To be notified when commissions open:",
    notify_btn: "notify me",
    notify_placeholder: "your email",
    back_to_works: "← works",
    contact_instagram: "Instagram — @faro.raw",
    contact_tiktok: "TikTok — @faro.raw",
  },
  fr: {
    enter: "entrer.",
    nav_works: "œuvres",
    nav_about: "à propos",
    nav_contact: "contact",
    nav_commissions: "commandes",
    nav_shop: "boutique",
    works_header: "œuvres.",
    about_title: "faro.raw",
    about_soon: "— texte à venir —",
    contact_header: "contact.",
    commissions_header: "commandes.",
    commissions_status: "Les commandes sont actuellement fermées.",
    commissions_body: "faro accepte un nombre limité de commandes privées selon les disponibilités. Chaque pièce est originale — techniques traditionnelles, graphite sur papier.",
    commissions_notify: "Pour être notifié·e à la réouverture :",
    notify_btn: "me notifier",
    notify_placeholder: "votre email",
    back_to_works: "← œuvres",
    contact_instagram: "Instagram — @faro.raw",
    contact_tiktok: "TikTok — @faro.raw",
  }
};

const i18n = {
  current: localStorage.getItem("faro_lang") || "en",

  t(key) {
    return (translations[this.current] && translations[this.current][key]) || translations.en[key] || key;
  },

  setLang(lang) {
    if (!translations[lang]) return;
    this.current = lang;
    localStorage.setItem("faro_lang", lang);
    this.apply();
  },

  apply() {
    document.documentElement.setAttribute("lang", this.current);
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = this.t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", this.t(key));
    });
    document.querySelectorAll(".lang-toggle button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === this.current);
    });
  },

  init() {
    this.apply();
    document.querySelectorAll(".lang-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => this.setLang(btn.dataset.lang));
    });
  }
};

document.addEventListener("DOMContentLoaded", () => i18n.init());
