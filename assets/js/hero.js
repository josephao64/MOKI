/* Interactive flavor hero: dynamic theme tokens, synchronized transitions, swipe and preloading. */
(() => {
  "use strict";
  const M = globalThis.Moki;
  if (!M) return;

  const flavors = M.heroFlavors && M.heroFlavors.length ? M.heroFlavors : M.catalog;
  const hero = document.querySelector(".hero");
  const stage = document.getElementById("productStage");
  const bgTitle = document.getElementById("bgTitle");
  const cupImg = document.getElementById("cupImg");
  const particlesImg = document.getElementById("particlesImg");
  const flavorList = document.getElementById("flavorList");
  const paginationDots = document.getElementById("paginationDots");
  const prevBtn = document.getElementById("prevFlavor");
  const nextBtn = document.getElementById("nextFlavor");
  const customizeBtn = document.getElementById("heroCustomizeBtn");
  const statusEl = document.getElementById("heroFlavorStatus");

  if (!hero || !stage || !bgTitle || !cupImg || !particlesImg || !flavorList || !paginationDots) {
    return;
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let currentIndex = 0;
  let switchTimer = null;
  let switchGeneration = 0;
  const thumbButtons = [];
  const dotButtons = [];

  function preloadImages() {
    flavors.forEach((flavor) => {
      const cup = new Image();
      cup.src = M.imageFor(flavor.name);
      if (flavor.particlesImage) {
        const particles = new Image();
        particles.src = flavor.particlesImage;
      }
    });
  }

  function applyTheme(flavor) {
    const root = document.documentElement.style;
    root.setProperty("--flavor-accent", flavor.accentColor || flavor.ink);
    root.setProperty("--flavor-glow", flavor.glowColor || flavor.tint);
    root.setProperty("--flavor-soft", flavor.softColor || "rgba(217, 53, 82, 0.14)");
  }

  function buildControls() {
    flavorList.replaceChildren();
    paginationDots.replaceChildren();
    thumbButtons.length = 0;
    dotButtons.length = 0;

    flavors.forEach((flavor, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flavor-thumb";
      btn.dataset.heroFlavor = flavor.name;
      btn.setAttribute("aria-pressed", String(index === currentIndex));
      btn.setAttribute("aria-label", `Ver sabor ${flavor.name}`);

      const ring = document.createElement("span");
      ring.className = "flavor-thumb-ring";
      ring.style.setProperty("--thumb-bg", flavor.glowColor || flavor.tint);

      const img = document.createElement("img");
      img.src = M.imageFor(flavor.name);
      img.alt = "";
      img.width = 48;
      img.height = 128;
      img.loading = "eager";
      ring.append(img);

      const label = document.createElement("span");
      label.className = "flavor-thumb-name";
      label.textContent = flavor.name;

      btn.append(ring, label);
      btn.addEventListener("click", () => selectFlavor(index));
      flavorList.append(btn);
      thumbButtons.push(btn);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "pagination-dot";
      dot.setAttribute("aria-label", `Sabor ${flavor.name}`);
      dot.setAttribute("aria-pressed", String(index === currentIndex));
      dot.addEventListener("click", () => selectFlavor(index));
      paginationDots.append(dot);
      dotButtons.push(dot);
    });
  }

  function updateActiveUI() {
    const active = flavors[currentIndex];
    thumbButtons.forEach((btn, idx) => {
      const isCurrent = idx === currentIndex;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-pressed", String(isCurrent));
    });
    dotButtons.forEach((dot, idx) => {
      const isCurrent = idx === currentIndex;
      dot.classList.toggle("is-active", isCurrent);
      dot.setAttribute("aria-pressed", String(isCurrent));
    });
    if (customizeBtn) {
      customizeBtn.hidden = !M.available(active.name);
      customizeBtn.dataset.selectedHeroFlavor = active.name;
    }
    if (statusEl) {
      statusEl.textContent = `Sabor en vista: ${active.name}. ${active.note}`;
    }
  }

  function commitFlavor(flavor, generation) {
    stage.dataset.flavorId = flavor.image || "";
    bgTitle.textContent = flavor.name;
    document.getElementById("hero-price").textContent = flavor.name + " · " + M.linePrice(flavor.name);
    bgTitle.dataset.len = (flavor.displayTitle || flavor.name).length >= 7 ? "long" : "short";
    cupImg.src = M.imageFor(flavor.name);
    cupImg.alt = `Botella MOKI sabor ${flavor.name}`;
    if (flavor.particlesImage) {
      particlesImg.src = flavor.particlesImage;
    }

    const reveal = () => {
      if (generation !== switchGeneration) return;
      requestAnimationFrame(() => {
        if (generation === switchGeneration) {
          stage.classList.remove("is-switching");
        }
      });
    };

    const waits = [cupImg, particlesImg].map((img) =>
      img.decode ? img.decode().catch(() => {}) : Promise.resolve(),
    );
    Promise.all(waits).then(reveal, reveal);
  }

  function selectFlavor(index, options = {}) {
    const nextIndex = ((index % flavors.length) + flavors.length) % flavors.length;
    const isSame = nextIndex === currentIndex && !options.immediate;
    currentIndex = nextIndex;
    const flavor = flavors[currentIndex];

    applyTheme(flavor);
    updateActiveUI();

    if (isSame) return;

    clearTimeout(switchTimer);
    switchGeneration += 1;
    const gen = switchGeneration;

    if (options.immediate || reducedMotion.matches) {
      stage.classList.remove("is-switching");
      commitFlavor(flavor, gen);
      return;
    }

    stage.classList.add("is-switching");
    switchTimer = setTimeout(() => {
      if (gen !== switchGeneration) return;
      commitFlavor(flavor, gen);
    }, 110);
  }

  prevBtn?.addEventListener("click", () => selectFlavor(currentIndex - 1));
  nextBtn?.addEventListener("click", () => selectFlavor(currentIndex + 1));

  // Keyboard navigation inside the flavor selector
  flavorList.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectFlavor(currentIndex + 1);
      thumbButtons[currentIndex]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectFlavor(currentIndex - 1);
      thumbButtons[currentIndex]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      selectFlavor(0);
      thumbButtons[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      selectFlavor(flavors.length - 1);
      thumbButtons[flavors.length - 1]?.focus();
    }
  });

  // Touch swipe on the product stage (mobile-friendly horizontal gesture)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  stage.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) return;
      if (event.target.closest(".flavor-selector-card")) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
      touchActive = true;
    },
    { passive: true },
  );

  stage.addEventListener(
    "touchend",
    (event) => {
      if (!touchActive || !event.changedTouches.length) return;
      touchActive = false;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        selectFlavor(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    },
    { passive: true },
  );

  // Clicking the primary Hero CTA syncs the active Hero flavor into MOKI's customizer
  customizeBtn?.addEventListener("click", () => {
    const flavorSelect = document.getElementById("flavor");
    const active = flavors[currentIndex];
    if (flavorSelect && active && M.available(active.name)) {
      flavorSelect.value = active.name;
      flavorSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });

  buildControls();
  selectFlavor(0, { immediate: true });
  preloadImages();

  M.hero = { selectFlavor, getCurrent: () => flavors[currentIndex] };
})();
