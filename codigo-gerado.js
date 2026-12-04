(function () {
  "use strict";

  /* ===== 1. Dados do cardápio ===== */
  const PRODUCTS = [
    { id: 1, emoji: "☕",  name: "Espresso Duplo",  desc: "Encorpado, com notas de chocolate amargo e caramelo.", price: "R$ 8,00",  cat: "cafes"    },
    { id: 2, emoji: "🥛",  name: "Latte Macchiato", desc: "Leite vaporizado cremoso com um toque de espresso.",   price: "R$ 14,00", cat: "cafes"    },
    { id: 3, emoji: "🧊",  name: "Cold Brew",       desc: "Café extraído a frio por 18 horas, refrescante.",      price: "R$ 16,00", cat: "cafes"    },
    { id: 4, emoji: "🧀",  name: "Pão de Queijo",   desc: "Porção com 5 unidades da Canastra.",                   price: "R$ 10,00", cat: "salgados" },
    { id: 5, emoji: "🥪",  name: "Toast de Abacate",desc: "Pão de fermentação natural, abacate e ovo.",           price: "R$ 22,00", cat: "salgados" },
    { id: 6, emoji: "🍰",  name: "Bolo de Cenoura", desc: "Fatia generosa com chocolate belga.",                  price: "R$ 12,00", cat: "doces"    },
    { id: 7, emoji: "🥐",  name: "Croissant",       desc: "Massa amanteigada recheada com creme de amêndoas.",    price: "R$ 15,00", cat: "doces"    },
    { id: 8, emoji: "🍪",  name: "Cookie Clássico", desc: "Baunilha com gotas abundantes de chocolate.",          price: "R$ 8,00",  cat: "doces"    }
  ];

  /* ===== 2. Tema claro / escuro ===== */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    try { localStorage.setItem("gp-theme", theme); } catch (e) {}
  }

  let storedTheme = null;
  try { storedTheme = localStorage.getItem("gp-theme"); } catch (e) {}
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(storedTheme || (prefersDark ? "dark" : "light"));

  themeToggle.addEventListener("click", function () {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ===== 3. Menu mobile ===== */
  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");

  function closeNav() {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.textContent = "☰";
  }

  navToggle.addEventListener("click", function () {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.textContent = open ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  /* ===== 4. Renderização dos produtos ===== */
  const track = document.getElementById("productTrack");

  function renderProducts(filter) {
    const list = filter === "todos"
      ? PRODUCTS
      : PRODUCTS.filter(function (p) { return p.cat === filter; });

    track.innerHTML = list.map(function (p) {
      return (
        '<article class="card" data-id="' + p.id + '">' +
          '<span class="card__emoji" aria-hidden="true">' + p.emoji + "</span>" +
          '<h3 class="card__title">' + p.name + "</h3>" +
          '<p class="card__desc">' + p.desc + "</p>" +
          '<span class="card__price">' + p.price + "</span>" +
        "</article>"
      );
    }).join("");

    track.scrollTo({ left: 0, behavior: "smooth" });
  }

  renderProducts("todos");

  /* ===== 5. Filtro por categoria ===== */
  const tabs = document.querySelectorAll(".tab");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderProducts(tab.dataset.filter);
    });
  });

  /* ===== 6. Carrossel: setas + arrastar ===== */
  const STEP = 320;

  document.getElementById("prevBtn").addEventListener("click", function () {
    track.scrollBy({ left: -STEP, behavior: "smooth" });
  });

  document.getElementById("nextBtn").addEventListener("click", function () {
    track.scrollBy({ left: STEP, behavior: "smooth" });
  });

  let dragging = false;
  let startX = 0;
  let startScroll = 0;

  track.addEventListener("pointerdown", function (e) {
    dragging = true;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    track.setPointerCapture(e.pointerId);
  });

  track.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    track.scrollLeft = startScroll - (e.clientX - startX);
  });

  ["pointerup", "pointercancel", "pointerleave"].forEach(function (evt) {
    track.addEventListener(evt, function () { dragging = false; });
  });

  /* ===== 7. Contadores animados ===== */
  const counters = document.querySelectorAll(".stat__num");

  function animateCounter(el) {
    const target = Number(el.dataset.target);
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString("pt-BR");
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (c) { observer.observe(c); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ===== 8. Formulário de contato ===== */
  const form = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  function setFormStatus(message, type) {
    formStatus.textContent = message;
    formStatus.className = "form__status" + (type ? " is-" + type : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const nome = form.nome.value.trim();
    const email = form.email.value.trim();
    const mensagem = form.mensagem.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!nome || !email || !mensagem) {
      setFormStatus("Preencha todos os campos para enviar.", "error");
      return;
    }

    if (!emailOk) {
      setFormStatus("Informe um e-mail válido.", "error");
      return;
    }

    setFormStatus("Obrigado, " + nome + "! Sua mensagem foi registrada.", "ok");
    form.reset();
  });

  /* ===== 9. Painel de acessibilidade ===== */
  const a11yToggle = document.getElementById("a11yToggle");
  const a11yPanel = document.getElementById("a11yPanel");
  const a11yClose = document.getElementById("a11yClose");
  const a11yStatus = document.getElementById("a11yStatus");

  let fontScale = 100;

  function setStatus(message) {
    a11yStatus.textContent = message;
  }

  function openPanel(open) {
    a11yPanel.classList.toggle("is-open", open);
    a11yPanel.setAttribute("aria-hidden", String(!open));
    a11yToggle.setAttribute("aria-expanded", String(open));
  }

  a11yToggle.addEventListener("click", function () {
    openPanel(!a11yPanel.classList.contains("is-open"));
  });

  a11yClose.addEventListener("click", function () { openPanel(false); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") openPanel(false);
  });

  a11yPanel.querySelectorAll(".a11y-opt").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const action = btn.dataset.action;

      if (action === "font-up") {
        fontScale = Math.min(140, fontScale + 10);
        root.style.fontSize = fontScale + "%";
        setStatus("Tamanho da fonte: " + fontScale + "%");
      }

      if (action === "font-down") {
        fontScale = Math.max(85, fontScale - 10);
        root.style.fontSize = fontScale + "%";
        setStatus("Tamanho da fonte: " + fontScale + "%");
      }

      if (action === "contrast") {
        const on = document.body.classList.toggle("high-contrast");
        setStatus(on ? "Alto contraste ativado." : "Alto contraste desativado.");
      }

      if (action === "grayscale") {
        const on = root.classList.toggle("grayscale");
        setStatus(on ? "Escala de cinza ativada." : "Escala de cinza desativada.");
      }

      if (action === "underline") {
        const on = document.body.classList.toggle("underline-links");
        setStatus(on ? "Links sublinhados." : "Sublinhado de links removido.");
      }

      if (action === "reset") {
        fontScale = 100;
        root.style.fontSize = "";
        root.classList.remove("grayscale");
        document.body.classList.remove("high-contrast", "underline-links");
        setStatus("Configurações padrão ativas.");
      }
    });
  });
})();