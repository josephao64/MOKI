/* Shared catalog: keep flavor names stable for existing moki-cart-v1 records. */
(() => {
  const M = (globalThis.Moki = globalThis.Moki || {});
  M.config = Object.freeze({
    cartKey: "moki-cart-v1",
    draftKey: "moki-draft-v1",
    whatsapp: "50252304656",
    maxLines: 20,
    maxQuantity: 20,
  });
  M.catalog = Object.freeze([
    {
      name: "Café",
      image: "cafe",
      family: "Clásicos",
      note: "El clásico de tus pausas.",
      tint: "#f3dfce",
      ink: "#84482e",
      labelTop: "62%",
      displayTitle: "CAFÉ",
      accentColor: "#8C4519",
      glowColor: "#F7DFC7",
      softColor: "rgba(140, 69, 25, 0.14)",
      particlesImage: "assets/images/particles/cafe.webp",
    },
    {
      name: "Chai",
      image: "chai",
      family: "Tés",
      note: "Un toque de especias.",
      tint: "#f6e3c9",
      ink: "#805224",
      labelTop: "62%",
      displayTitle: "CHAI",
      accentColor: "#B8560A",
      glowColor: "#FDE5C4",
      softColor: "rgba(184, 86, 10, 0.14)",
      particlesImage: "assets/images/particles/chai.webp",
    },
    {
      name: "Oreo",
      image: "oreo",
      family: "Dulces",
      note: "Tu galleta, en versión fría.",
      tint: "#ece5df",
      ink: "#655047",
      labelTop: "62%",
      displayTitle: "OREO",
      accentColor: "#533324",
      glowColor: "#E8DDD5",
      softColor: "rgba(83, 51, 36, 0.14)",
      particlesImage: "assets/images/particles/oreo.webp",
    },
    {
      name: "Fresa",
      image: "fresa",
      family: "Frutales",
      note: "El lado rosa de MOKI.",
      tint: "#f9dce2",
      ink: "#a13c52",
      labelTop: null,
      displayTitle: "FRESA",
      accentColor: "#D93552",
      glowColor: "#FFE0E7",
      softColor: "rgba(217, 53, 82, 0.14)",
      particlesImage: "assets/images/particles/fresa.webp",
    },
    {
      name: "Caramelo",
      image: "caramelo",
      family: "Dulces",
      note: "Para un antojo dulce.",
      tint: "#efd8be",
      ink: "#8a502a",
      labelTop: null,
      displayTitle: "CARAMELO",
      accentColor: "#A85810",
      glowColor: "#FCE6C8",
      softColor: "rgba(168, 88, 16, 0.14)",
      particlesImage: "assets/images/particles/caramelo.webp",
    },
    {
      name: "Matcha",
      image: "matcha",
      family: "Tés",
      note: "Tu pausa en verde.",
      tint: "#e2e8d6",
      ink: "#4e6243",
      labelTop: null,
      displayTitle: "MATCHA",
      accentColor: "#53731C",
      glowColor: "#E4F1CC",
      softColor: "rgba(83, 115, 28, 0.15)",
      particlesImage: "assets/images/particles/matcha.webp",
    },
  ]);
  const prices = new Map([["Café", 15], ["Oreo", 17], ["Chai", 20]]);
  M.available = flavor => prices.has(flavor);
  M.linePrice = (flavor, qty = 1) =>
    prices.has(flavor) ? "Q" + prices.get(flavor) * qty : "Próximamente";
  M.orderPrice = (items) => {
    const known = items.filter(item => prices.has(item.flavor));
    const sum = known.reduce((n, item) => n + prices.get(item.flavor) * item.qty, 0);
    if (known.length === items.length) return "Bebidas: Q" + sum;
    return "Retira los sabores marcados como Próximamente para continuar.";
  };
  M.heroOrder = Object.freeze([
    "Café", "Oreo", "Chai", "Fresa", "Caramelo", "Matcha",
  ]);
  M.productFor = (name) => M.catalog.find((product) => product.name === name);
  M.heroFlavors = Object.freeze(
    M.heroOrder.map((name) => M.productFor(name)).filter(Boolean),
  );
  M.imageFor = (name) =>
    "assets/images/" + (M.productFor(name) || M.catalog[0]).image + ".webp";
})();
