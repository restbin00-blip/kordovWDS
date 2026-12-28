(function () {
  const config = window.SITE_CONFIG || {};

  const defaultMessage =
    config.defaultMessage || "Здравствуйте! Интересуют сайты/оформление для бизнеса";

  const text = encodeURIComponent(defaultMessage);
  const number = String(config.whatsappNumber || "").replace(/\D/g, "");
  const email = config.email || "";

  const rawTelegram = config.telegram || config.telegramUsername || "";
  const telegramBase = rawTelegram
    ? rawTelegram.startsWith("http")
      ? rawTelegram.replace(/\/+$/, "")
      : `https://t.me/${String(rawTelegram).replace(/^@/, "")}`
    : "";

  const links = {
    whatsapp: number ? `https://wa.me/${number}?text=${text}` : "#",
    telegram: telegramBase ? `${telegramBase}?text=${text}` : "#",
    vk: config.vkUrl || "#",
    email: email
      ? `mailto:${email}?subject=${encodeURIComponent("Запрос по сайту")}&body=${text}`
      : "#",
    plastmaster: config.plastmasterDemoUrl || "",
    catalog:
      config.futureCases && config.futureCases.catalog
        ? config.futureCases.catalog
        : "",
    landing:
      config.futureCases && config.futureCases.landing
        ? config.futureCases.landing
        : ""
  };

  document.querySelectorAll("[data-link]").forEach(function (el) {
    const key = el.getAttribute("data-link");
    const url = links[key];

    if (!url) {
      if (key === "plastmaster" || key === "catalog" || key === "landing") {
        el.hidden = true;
      }
      return;
    }

    el.setAttribute("href", url);

    if (key !== "email" && !el.hasAttribute("target")) {
      el.setAttribute("target", "_blank");
    }

    if (el.getAttribute("target") === "_blank") {
      el.setAttribute("rel", "noopener");
    }
  });

  ["catalog", "landing"].forEach(function (key) {
    if (!links[key]) return;

    document.querySelectorAll('[data-link="' + key + '"]').forEach(function (link) {
      link.hidden = false;

      const card = link.closest(".case-card");
      const placeholder = card && card.querySelector("[data-future-placeholder]");

      if (placeholder) {
        placeholder.hidden = true;
      }
    });
  });

  // Sticky header
  const header = document.querySelector(".site-header");

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Mobile menu
  const burger = document.querySelector(".burger");
  const nav = document.getElementById("siteNav");

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    });

    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Contact modal
  const modal = document.getElementById("contactModal");
  const openContactButtons = document.querySelectorAll("[data-open-contact]");
  const closeModalButtons = modal ? modal.querySelectorAll("[data-close-modal]") : [];

  function openModal() {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  openContactButtons.forEach(function (btn) {
    btn.addEventListener("click", openModal);
  });

  closeModalButtons.forEach(function (btn) {
    btn.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  // Spotlight за курсором
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover && !reduceMotion) {
    document
      .querySelectorAll(".card, .case-card, .calc-mock, .step, .contact-panel, .table-wrap")
      .forEach(function (el) {
        el.classList.add("spotlight");

        el.addEventListener("pointermove", function (e) {
          const rect = el.getBoundingClientRect();
          el.style.setProperty("--mx", e.clientX - rect.left + "px");
          el.style.setProperty("--my", e.clientY - rect.top + "px");
        });
      });
  }

  // Reveal on scroll
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.from(group.children).forEach(function (child, index) {
      child.classList.add("reveal");
      child.style.setProperty(
        "--reveal-delay",
        Math.min(index * 60, 300) + "ms"
      );
    });
  });

  const revealEls = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      io.observe(el);
    });

    requestAnimationFrame(function () {
      document.querySelectorAll(".hero .reveal").forEach(function (el) {
        el.classList.add("is-visible");
      });
    });
  }

  // Переключение двух JPG-скринов Plastmaster: hover на десктопе, тап на телефоне
  document.querySelectorAll("[data-case-media]").forEach(function (media) {
    const img = media.querySelector(".case-poster");
    if (!img) return;

    const originalSrc = img.getAttribute("src");
    const hoverSrc = img.getAttribute("data-hover-src");

    if (!originalSrc || !hoverSrc) return;

    const preload = new Image();
    preload.src = hoverSrc;

    let showingAlt = false;

    function setAlt(enable) {
      showingAlt = enable;
      img.setAttribute("src", enable ? hoverSrc : originalSrc);
    }

    if (canHover) {
      media.addEventListener("mouseenter", function () {
        setAlt(true);
      });

      media.addEventListener("mouseleave", function () {
        setAlt(false);
      });
    } else {
      media.addEventListener("click", function () {
        setAlt(!showingAlt);
      });
    }
  });

  // Year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
