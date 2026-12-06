(function () {
  "use strict";

  /* ---------- SHOP ----------
     Replace SHOP_URL_A_REMPLACER by the real shop address (https://…).
     Until then the "shop / boutique" link stays hidden everywhere. */
  const SHOP_URL = "SHOP_URL_A_REMPLACER";
  const shopReady = /^https?:\/\//i.test(SHOP_URL);
  document.querySelectorAll("#shop-link, .shop-link").forEach((a) => {
    if (shopReady) {
      a.href = SHOP_URL;
      a.hidden = false;
    } else {
      a.hidden = true;
      a.removeAttribute("href");
    }
  });
  document.querySelectorAll(".shop-sep").forEach((s) => { s.hidden = !shopReady; });

  /* ---------- PLATE numbers ----------
     Numbered in the order of the Works page. On works.html the cards
     themselves give the order; on a work-*.html page the order comes
     from works.html (fetched), with this list as an instant fallback. */
  const WORKS_ORDER = [
    "pretty-headed",
    "lying-on-whats-left-of-a-side",
    "see-for-me",
    "prey",
    "scratching-the-right-spot",
    "cafard",
    "shattering-with-her-world",
    "le-coeur-sur-la-main",
    "was-it-you",
    "eye-contact",
    "friend",
    "stoic-grace",
    "knights-best-friend",
    "ryo",
    "knight",
    "as-one",
    "une-belle-brochette",
    "portrait",
    "faith"
  ];

  function setPlate(el, n) {
    el.setAttribute("data-plate", n);
    if (typeof i18n !== "undefined") i18n.apply();
  }

  const pageFile = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".work-card").forEach((card, i) => {
    const plate = card.querySelector("[data-plate]");
    if (plate) plate.setAttribute("data-plate", i + 1);
  });
  const detailPlate = document.querySelector(".work-detail-wrap [data-plate]");
  const slugMatch = pageFile.match(/^work-(.+)\.html$/);
  if (detailPlate && slugMatch) {
    const slug = slugMatch[1];
    const idx = WORKS_ORDER.indexOf(slug);
    if (idx >= 0) detailPlate.setAttribute("data-plate", idx + 1);
    if (window.fetch && location.protocol.startsWith("http")) {
      fetch("works.html", { cache: "no-cache" })
        .then((r) => (r.ok ? r.text() : ""))
        .then((html) => {
          const order = Array.from(html.matchAll(/class="work-card"[^>]*href="work-([^"]+)\.html"|href="work-([^"]+)\.html"[^>]*class="work-card"/g))
            .map((m) => m[1] || m[2]);
          const i = order.indexOf(slug);
          if (i >= 0 && i !== idx) setPlate(detailPlate, i + 1);
        })
        .catch(() => { /* keep the fallback number */ });
    }
  }

  /* ---------- page entrance fade ---------- */
  document.documentElement.style.visibility = "visible";
  requestAnimationFrame(() => document.body.classList.add("page-ready"));

  /* ---------- nav: active link ---------- */
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-nav .nav-links a[data-page]").forEach((a) => {
    if (a.dataset.page === path) a.classList.add("active");
  });

  /* ---------- nav: dim on scroll ---------- */
  const nav = document.querySelector(".site-nav");
  if (nav) {
    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > lastY && y > 80) {
          nav.classList.add("nav-dim");
        } else {
          nav.classList.remove("nav-dim");
        }
        lastY = y;
        ticking = false;
      });
    });
  }

  /* ---------- page transition veil for internal nav links ---------- */
  const veil = document.createElement("div");
  veil.className = "page-veil";
  document.body.appendChild(veil);

  document.querySelectorAll("a[data-transition]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || a.target === "_blank") return;
      e.preventDefault();
      veil.classList.add("veil-in");
      setTimeout(() => {
        window.location.href = href;
      }, 300);
    });
  });

  /* ---------- works page: card stagger ---------- */
  const cards = document.querySelectorAll(".work-card");
  cards.forEach((card, i) => {
    card.style.animationDelay = `${i * 100}ms`;
  });

  /* ---------- works page: flag landscape artworks ----------
     detected from each image's real natural dimensions, not hardcoded
     per file, so any future landscape piece is handled automatically */
  cards.forEach((card) => {
    const img = card.querySelector("img");
    if (!img) return;
    const flagIfLandscape = () => {
      if (img.naturalWidth > img.naturalHeight) {
        card.classList.add("landscape");
      }
    };
    if (img.complete && img.naturalWidth) {
      flagIfLandscape();
    } else {
      img.addEventListener("load", flagIfLandscape, { once: true });
    }
  });

  /* ---------- commissions: notify form ---------- */
  const notifyForm = document.getElementById("notify-form");
  if (notifyForm) {
    notifyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = notifyForm.querySelector(".notify-btn");
      const original = btn.textContent;
      btn.textContent = i18n.current === "fr" ? "merci." : "thank you.";
      notifyForm.querySelector("input").value = "";
      setTimeout(() => {
        btn.textContent = original;
      }, 2500);
    });
  }
})();
