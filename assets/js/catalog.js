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
    },
    {
      name: "Chai",
      image: "chai",
      family: "Tés",
      note: "Un toque de especias.",
      tint: "#f6e3c9",
      ink: "#805224",
      labelTop: "62%",
    },
    {
      name: "Oreo",
      image: "oreo",
      family: "Dulces",
      note: "Tu galleta, en versión fría.",
      tint: "#ece5df",
      ink: "#655047",
      labelTop: "62%",
    },
    {
      name: "Fresa",
      image: "fresa",
      family: "Frutales",
      note: "El lado rosa de MOKI.",
      tint: "#f9dce2",
      ink: "#a13c52",
      labelTop: null,
    },
    {
      name: "Caramelo",
      image: "caramelo",
      family: "Dulces",
      note: "Para un antojo dulce.",
      tint: "#efd8be",
      ink: "#8a502a",
      labelTop: null,
    },
    {
      name: "Matcha",
      image: "matcha",
      family: "Tés",
      note: "Tu pausa en verde.",
      tint: "#e2e8d6",
      ink: "#4e6243",
      labelTop: null,
    },
  ]);
  M.productFor = (name) => M.catalog.find((product) => product.name === name);
  M.imageFor = (name) =>
    "assets/images/" + (M.productFor(name) || M.catalog[0]).image + ".webp";
})();
