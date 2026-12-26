/* WhatsApp prepares a message; it cannot tell this website whether it was sent. */
(() => {
  const M = globalThis.Moki;
  const limits = {
    municipality: 65,
    neighborhood: 90,
    address: 220,
    reference: 160,
  };
  function delivery(values) {
    return Object.fromEntries(
      Object.entries(limits).map(([key, limit]) => [
        key,
        M.cart.clean(values[key]).slice(0, limit),
      ]),
    );
  }
  function validate(values) {
    const data = delivery(values);
    return Object.entries({
      municipality: "Escribe el municipio de entrega.",
      neighborhood: "Escribe el barrio, colonia o zona.",
      address: "Escribe la dirección exacta de entrega.",
    })
      .filter(([key]) => !data[key])
      .map(([key, message]) => ({ key, message }));
  }
  function message(cart, values) {
    const data = delivery(values);
    if (!cart.length || validate(data).length)
      throw new Error("Completa el pedido y la dirección antes de continuar.");
    return [
      "¡Hola, MOKI! Quisiera realizar el siguiente pedido a domicilio.",
      "",
      "MI PEDIDO",
      ...cart.map(
        (item, index) =>
          `${index + 1}. ${item.flavor} — ${item.qty} ${item.qty === 1 ? "bebida" : "bebidas"} — Nombre: ${item.name} — ${M.linePrice(item.flavor, item.qty)}`,
      ),
      "Total de bebidas: " + M.cart.total(cart),
      "",
      M.orderPrice(cart),
      "480 ml por botella · Nombre incluido",
      data.municipality.toLowerCase() === "jalapa"
        ? "Envío gratis en Jalapa"
        : "Fuera de Jalapa: consultar cobertura y envío",
      "",
      "DIRECCIÓN DE ENTREGA",
      "Municipio: " + data.municipality,
      "Barrio/colonia/zona: " + data.neighborhood,
      "Dirección: " + data.address,
      ...(data.reference ? ["Referencia: " + data.reference] : []),
      "",
      "¿Me confirman disponibilidad, total y hora de entrega?",
      "MOKI — Tu bebida, tu estilo.",
    ].join("\n");
  }
  M.checkout = {
    delivery,
    validate,
    message,
    url: (message) =>
      `https://wa.me/${M.config.whatsapp}?text=${encodeURIComponent(message)}`,
  };
})();
