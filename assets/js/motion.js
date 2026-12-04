/* Short, event-driven animations. No timers or animation loops run while idle. */
(() => {
  const M = globalThis.Moki;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const running = new Map();
  const generations = new WeakMap();
  const ease = "cubic-bezier(.22, 1, .36, 1)";

  function play(element, frames, options = {}) {
    if (!element || preference.matches || !element.animate) return null;
    running.get(element)?.cancel();
    const animation = element.animate(frames, {
      duration: 360,
      easing: ease,
      ...options,
    });
    running.set(element, animation);
    const release = () => {
      if (running.get(element) === animation) running.delete(element);
    };
    animation.finished.then(release, release);
    return animation;
  }

  function preview(image, product) {
    const source = M.imageFor(product.name);
    const changed = image.getAttribute("src") !== source;
    image.src = source;
    image.alt = "Botella MOKI sabor " + product.name;
    if (!changed) return;

    const generation = (generations.get(image) || 0) + 1;
    generations.set(image, generation);
    const ready = image.decode
      ? image.decode().catch(() => {})
      : Promise.resolve();
    ready.then(() => {
      // Rapid selections must never animate an older bottle over the newest choice.
      if (generations.get(image) !== generation) return;
      play(
        image.closest(".preview-photo"),
        [
          { opacity: 0.35, transform: "translateY(14px) scale(.96)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        { duration: 480 },
      );
      play(document.querySelector(".preview-heading"), [
        { opacity: 0.4, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ]);
    });
  }

  function cartRow(row) {
    play(row, [
      { opacity: 0.25, transform: "translateX(14px)" },
      { opacity: 1, transform: "translateX(0)" },
    ]);
  }

  function count(element) {
    play(
      element,
      [
        { opacity: 0.4, transform: "scale(.82)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 280 },
    );
  }

  function filter(cards) {
    cards.forEach((card, index) =>
      play(
        card,
        [
          { opacity: 0.35, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 320, delay: index * 35 },
      ),
    );
  }

  preference.addEventListener("change", () => {
    if (!preference.matches) return;
    running.forEach((animation) => animation.cancel());
    running.clear();
  });
  M.motion = { play, preview, cartRow, count, filter };
})();
