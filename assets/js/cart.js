/* Pure cart operations, independent of browser rendering and storage. */
(() => {
  const M = globalThis.Moki;
  const clean = (value) =>
    typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  const normalizeName = (value) =>
    Array.from(clean(value)).slice(0, 24).join("");
  const quantity = (value) =>
    Math.max(1, Math.min(M.config.maxQuantity, Math.trunc(Number(value)) || 1));
  const keyFor = (item) =>
    item.flavor + "\u0000" + item.name.toLocaleLowerCase("es");
  const hydrate = (saved) => {
    if (!Array.isArray(saved)) return [];
    return saved
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          M.productFor(item.flavor) &&
          normalizeName(item.name),
      )
      .slice(0, M.config.maxLines)
      .map((item, index) => ({
        id: index + 1,
        flavor: item.flavor,
        name: normalizeName(item.name),
        qty: quantity(item.qty),
      }));
  };
  const total = (cart) => cart.reduce((sum, item) => sum + item.qty, 0);
  function add(cart, candidate) {
    const item = {
      flavor: candidate.flavor,
      name: normalizeName(candidate.name),
      qty: quantity(candidate.qty),
    };
    if (!M.productFor(item.flavor))
      return { error: "Selecciona un sabor del catálogo." };
    if (!item.name) return { error: "Escribe un nombre para la etiqueta." };
    const found = cart.find((row) => keyFor(row) === keyFor(item));
    if (found && found.qty + item.qty > M.config.maxQuantity)
      return { error: "Máximo 20 bebidas por sabor y nombre." };
    if (!found && cart.length >= M.config.maxLines)
      return { error: "Puedes agregar hasta 20 combinaciones por pedido." };
    return {
      cart: found
        ? cart.map((row) =>
            row.id === found.id ? { ...row, qty: row.qty + item.qty } : row,
          )
        : [
            ...cart,
            { ...item, id: Math.max(0, ...cart.map((row) => row.id)) + 1 },
          ],
    };
  }
  function edit(cart, id, name) {
    const row = cart.find((item) => item.id === id);
    if (!row) return { error: "La bebida ya no está en el pedido." };
    const normalized = normalizeName(name);
    if (!normalized) return { error: "Escribe un nombre para la etiqueta." };
    const duplicate = cart.find(
      (item) =>
        item.id !== id && keyFor(item) === keyFor({ ...row, name: normalized }),
    );
    if (duplicate && duplicate.qty + row.qty > M.config.maxQuantity)
      return {
        error:
          "La combinación supera 20 bebidas. Ajusta las cantidades primero.",
      };
    return {
      cart: duplicate
        ? cart
            .filter((item) => item.id !== id)
            .map((item) =>
              item.id === duplicate.id
                ? { ...item, qty: item.qty + row.qty }
                : item,
            )
        : cart.map((item) =>
            item.id === id ? { ...item, name: normalized } : item,
          ),
    };
  }
  function changeQuantity(cart, id, delta) {
    return cart.map((row) =>
      row.id === id
        ? {
            ...row,
            qty: Math.max(1, Math.min(M.config.maxQuantity, row.qty + delta)),
          }
        : row,
    );
  }
  M.cart = {
    clean,
    normalizeName,
    quantity,
    hydrate,
    total,
    add,
    edit,
    changeQuantity,
  };
})();
