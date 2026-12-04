/* Access can fail in private browsing or local file viewers; the current order still works. */
(() => {
  const M = globalThis.Moki;
  function read(storageName, key, fallback) {
    try {
      const raw = globalThis[storageName].getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function write(storageName, key, value) {
    try {
      globalThis[storageName].setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  function remove(storageName, key) {
    try {
      globalThis[storageName].removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
  M.storage = {
    loadCart: () => M.cart.hydrate(read("localStorage", M.config.cartKey, [])),
    saveCart: (cart) =>
      write(
        "localStorage",
        M.config.cartKey,
        cart.map(({ flavor, name, qty }) => ({ flavor, name, qty })),
      ),
    clearCart: () => remove("localStorage", M.config.cartKey),
    loadDraft: () => {
      const draft = read("sessionStorage", M.config.draftKey, {});
      return draft && typeof draft === "object" && !Array.isArray(draft)
        ? draft
        : {};
    },
    saveDraft: (draft) => write("sessionStorage", M.config.draftKey, draft),
    clearDraft: () => remove("sessionStorage", M.config.draftKey),
  };
})();
