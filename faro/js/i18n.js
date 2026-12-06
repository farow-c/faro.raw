const translations = {
  en: {
    enter: "enter.",
    nav_works: "works",
    nav_about: "about",
    nav_contact: "contact",
    nav_commissions: "commissions",
    nav_shop: "shop",
    plate: "plate",
    works_header: "works.",
    about_title: "faro.raw",
    // final About text, validated by faro. One paragraph per block,
    // separated by a blank line; the last block is set apart (blood red).
    "about.text": "I look for beauty in what isn't supposed to be beautiful, even in what hurts.\n\nI draw what we feel too strongly to say. Love is part of it, among others: loving so hard you lose yourself, getting lost in the other.\n\nFeelings overwhelm us, and overwhelm the people around us. Our identity becomes one with what we feel.\n\nThe body says what words can't.\n\nYou just have to look.",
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

    // work descriptions — EN. Leave "" to hide the paragraph.
    "work.pretty-headed.desc": "",
    "work.lying-on-whats-left-of-a-side.desc": "",
    "work.see-for-me.desc": "",
    "work.prey.desc": "",
    "work.scratching-the-right-spot.desc": "",
    "work.cafard.desc": "",
    "work.shattering-with-her-world.desc": "",
    "work.le-coeur-sur-la-main.desc": "",
    "work.was-it-you.desc": "",
    "work.eye-contact.desc": "",
    "work.friend.desc": "",
    "work.stoic-grace.desc": "",
    "work.knights-best-friend.desc": "",
    "work.ryo.desc": "",
    "work.knight.desc": "",
    "work.as-one.desc": "",
    "work.une-belle-brochette.desc": "",
    "work.portrait.desc": "",
    "work.faith.desc": "",
  },
  fr: {
    enter: "entrer.",
    nav_works: "œuvres",
    nav_about: "à propos",
    nav_contact: "contact",
    nav_commissions: "commandes",
    nav_shop: "boutique",
    plate: "planche",
    works_header: "œuvres.",
    about_title: "faro.raw",
    "about.text": "Je cherche le beau dans ce qui n'est pas censé l'être, même dans ce qui fait mal.\n\nJe dessine ce qu'on ressent trop fort pour le dire. L'amour en fait partie, parmi d'autres : aimer si fort qu'on se perd, se perdre dans l'autre.\n\nLes sentiments nous submergent, et submergent ceux qui nous entourent. Notre identité ne fait plus qu'une avec ce qu'on ressent.\n\nLe corps dit ce que les mots n'arrivent pas à dire.\n\nIl suffit de regarder.",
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

    // work descriptions — FR. Leave "" to hide the paragraph.
    "work.pretty-headed.desc": "",
    "work.lying-on-whats-left-of-a-side.desc": "",
    "work.see-for-me.desc": "",
    "work.prey.desc": "",
    "work.scratching-the-right-spot.desc": "",
    "work.cafard.desc": "",
    "work.shattering-with-her-world.desc": "",
    "work.le-coeur-sur-la-main.desc": "",
    "work.was-it-you.desc": "",
    "work.eye-contact.desc": "",
    "work.friend.desc": "",
    "work.stoic-grace.desc": "",
    "work.knights-best-friend.desc": "",
    "work.ryo.desc": "",
    "work.knight.desc": "",
    "work.as-one.desc": "",
    "work.une-belle-brochette.desc": "",
    "work.portrait.desc": "",
    "work.faith.desc": "",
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
    // anatomical plate captions: "PLATE 07" / "PLANCHE 07"
    document.querySelectorAll("[data-plate]").forEach((el) => {
      const n = parseInt(el.getAttribute("data-plate"), 10);
      el.textContent = n > 0 ? `${this.t("plate")} ${String(n).padStart(2, "0")}` : "";
    });
    // optional text: shown only when filled in for the current language
    // (or, failing that, in English); otherwise the element stays hidden
    document.querySelectorAll("[data-i18n-optional]").forEach((el) => {
      const key = el.getAttribute("data-i18n-optional");
      const cur = translations[this.current] || {};
      const text = ((cur[key] || translations.en[key] || "") + "").trim();
      el.textContent = text;
      el.hidden = !text;
    });
    // multi-paragraph text: blank-line separated blocks become <p>s,
    // the last one set apart. An optional <template data-before-last>
    // inside the element is cloned just above that last line.
    document.querySelectorAll("[data-i18n-paras]").forEach((el) => {
      const key = el.getAttribute("data-i18n-paras");
      const tpl = el.querySelector("template[data-before-last]");
      const blocks = this.t(key).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
      el.querySelectorAll(":scope > :not(template)").forEach((n) => n.remove());
      blocks.forEach((text, i) => {
        const last = i === blocks.length - 1 && blocks.length > 1;
        if (last && tpl) el.appendChild(tpl.content.cloneNode(true));
        const p = document.createElement("p");
        p.textContent = text;
        if (last) p.className = "about-last";
        el.appendChild(p);
      });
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
