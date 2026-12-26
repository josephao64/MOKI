/* Composition root: catalog, pure domain operations, persistence and view modules. */
(() => {
  "use strict";
  const M = globalThis.Moki;
  const { $, toast, scrollTo, fieldError, renderCart } = M.ui;
  M.ui.initNavigation();
  const form = $("#order-form"),
    flavor = $("#flavor"),
    name = $("#client-name"),
    qty = $("#quantity");
  const dialog = $("#order-dialog"),
    editDialog = $("#edit-dialog");
  const deliveryFields = [
    "municipality",
    "neighborhood",
    "address",
    "reference",
  ];
  let cart = M.storage.loadCart(),
    editingId = null,
    snapshot = null;
  let cartStorageWarning = false,
    draftStorageWarning = false;
  const values = () =>
    Object.fromEntries(
      deliveryFields.map((key) => [key, $("#delivery-" + key).value]),
    );
  function saveDraft() {
    const saved = M.storage.saveDraft({
      ...values(),
      flavor: flavor.value,
      name: name.value,
      quantity: qty.value,
    });
    if (!saved && !draftStorageWarning) {
      draftStorageWarning = true;
      toast(
        "El navegador no permite guardar el borrador. Conserva esta pestaña abierta.",
      );
    }
    updateSteps();
  }
  function updateSteps() {
    const ready = !M.checkout.validate(values()).length;
    $("#step-delivery").classList.toggle("is-complete", ready);
  }
  document.querySelectorAll(".product-details h3").forEach((heading) => {
    const price = document.createElement("small");
    price.className = "menu-price";
    price.textContent = M.linePrice(heading.textContent.trim());
    heading.after(price);
  });
  for (const option of flavor.options) {
    option.disabled = !M.available(option.value);
    option.textContent = option.value + " · " + M.linePrice(option.value);
  }
  document.querySelectorAll("[data-flavor]").forEach(button => {
    if (M.available(button.dataset.flavor)) return;
    button.disabled = true;
    button.setAttribute("aria-label", button.dataset.flavor + " · Próximamente");
    if (button.classList.contains("product-add")) button.hidden = true;
    else button.querySelector("small").textContent += " · Próximamente";
  });
  function updatePreview() {
    const product = M.productFor(flavor.value) || M.catalog[0];
    const image = $("#preview-product");
    M.motion.preview(image, product);
    const normalized = M.cart.normalizeName(name.value);
    $("#preview-name").textContent = normalized;
    $("#preview-name").hidden = !product.labelTop || !normalized;
    $("#preview-name").style.top = product.labelTop || "62%";
    $("#preview-name").style.fontSize =
      normalized.length > 15
        ? "16px"
        : normalized.length > 10
          ? "20px"
          : "26px";
    $("#preview-label").textContent = normalized
      ? "Para " + normalized
      : "Tu nombre va aquí";
    $("#preview-flavor").textContent = product.name;
    $("#preview-note").textContent = product.note;
    $("#selection-price").textContent = product.name + " × " + M.cart.quantity(qty.value) +
      " · " + M.linePrice(product.name, M.cart.quantity(qty.value));
    $("#preview-area").style.setProperty("--flavor-tint", product.tint);
    $("#preview-area").style.setProperty("--flavor-ink", product.ink);
    $("#name-count").textContent = Array.from(name.value).length + "/24";
    $("#decrease").disabled = M.cart.quantity(qty.value) <= 1;
    $("#increase").disabled =
      M.cart.quantity(qty.value) >= M.config.maxQuantity;
    document
      .querySelectorAll(".flavor-choice")
      .forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.flavor === product.name),
        ),
      );
  }
  function sync() {
    if (!M.storage.saveCart(cart) && !cartStorageWarning) {
      cartStorageWarning = true;
      toast(
        "Tu pedido funciona, pero este navegador no permite guardarlo al cerrar.",
      );
    }
    renderCart(cart);
  }
  const draft = M.storage.loadDraft();
  deliveryFields.forEach((key) => {
    const field = $("#delivery-" + key);
    if (typeof draft[key] === "string")
      field.value = draft[key].slice(0, field.maxLength);
  });
  if (M.available(draft.flavor)) flavor.value = draft.flavor;
  name.value = M.cart.normalizeName(draft.name);
  qty.value = M.cart.quantity(draft.quantity);
  form.addEventListener("input", (event) => {
    if (event.target.matches("input,textarea,select")) {
      fieldError(event.target, "");
      saveDraft();
    }
  });
  flavor.addEventListener("change", () => {
    updatePreview();
    saveDraft();
  });
  name.addEventListener("input", updatePreview);
  qty.addEventListener("input", updatePreview);
  qty.addEventListener("change", () => {
    qty.value = M.cart.quantity(qty.value);
    updatePreview();
    saveDraft();
  });
  ["decrease", "increase"].forEach((id) =>
    $("#" + id).addEventListener("click", () => {
      qty.value = M.cart.quantity(
        M.cart.quantity(qty.value) + (id === "increase" ? 1 : -1),
      );
      updatePreview();
      saveDraft();
    }),
  );
  document.querySelectorAll("[data-flavor]").forEach((button) =>
    button.addEventListener("click", () => {
      flavor.value = button.dataset.flavor;
      updatePreview();
      saveDraft();
      if (!button.classList.contains("flavor-choice")) {
        scrollTo("order-form");
        name.focus({ preventScroll: true });
      }
    }),
  );
  $("#add-to-cart").addEventListener("click", () => {
    const result = M.cart.add(cart, {
      flavor: flavor.value,
      name: name.value,
      qty: qty.value,
    });
    if (result.error) {
      fieldError(name, result.error);
      name.focus();
      return;
    }
    cart = result.cart;
    name.value = "";
    qty.value = 1;
    fieldError(name, "");
    updatePreview();
    saveDraft();
    sync();
    const button = $("#add-to-cart");
    button.classList.add("is-added");
    button.querySelector("span").textContent = "✓";
    setTimeout(() => {
      button.classList.remove("is-added");
      button.querySelector("span").textContent = "+";
    }, 1200);
    toast("Bebida agregada. Puedes elegir otro sabor o revisar tu pedido.");
  });
  $("#cart-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const id = Number(button.closest("[data-cart-id]").dataset.cartId);
    const item = cart.find((row) => row.id === id);
    if (!item) return;
    if (button.dataset.action === "remove") {
      const previous = cart.map((row) => ({ ...row }));
      cart = cart.filter((row) => row.id !== id);
      sync();
      toast("Bebida eliminada.", () => {
        // Reapply against the current cart; never overwrite edits made after removing.
        const result = M.cart.add(cart, item);
        if (result.error) {
          toast(result.error);
          return;
        }
        if (cart.length === 0 && previous.length === 1) cart = previous;
        else cart = result.cart;
        sync();
        toast("Bebida recuperada.");
      });
    } else if (button.dataset.action === "edit") {
      editingId = id;
      $("#edit-name").value = item.name;
      $("#edit-flavor").textContent = item.flavor;
      fieldError($("#edit-name"), "");
      editDialog.showModal();
      $("#edit-name").focus();
      $("#edit-name").select();
    } else {
      cart = M.cart.changeQuantity(
        cart,
        id,
        button.dataset.action === "more" ? 1 : -1,
      );
      sync();
    }
  });
  $("#edit-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = M.cart.edit(cart, editingId, $("#edit-name").value);
    if (result.error) {
      fieldError($("#edit-name"), result.error);
      return;
    }
    cart = result.cart;
    editDialog.close();
    sync();
    toast("Nombre actualizado.");
  });
  $("#cancel-edit").addEventListener("click", () => editDialog.close());
  const cartDialog = $("#cart-dialog");
  function openCart() {
    cartDialog.showModal();
    cartDialog.scrollTop = 0;
  }
  ["floating-order", "header-cart", "view-cart"].forEach((id) =>
    $("#" + id).addEventListener("click", openCart),
  );
  $("#close-cart").addEventListener("click", () => cartDialog.close());
  $("#continue-shopping").addEventListener("click", () => {
    cartDialog.close();
    scrollTo("order-form");
    flavor.focus({ preventScroll: true });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!cartDialog.open) {
      $("#add-to-cart").click();
      return;
    }
    if (cart.some(item => !M.available(item.flavor))) return toast(M.orderPrice(cart));
    if (!cart.length) {
      toast("Agrega una bebida antes de revisar el pedido.");
      name.focus();
      return;
    }
    const errors = M.checkout.validate(values());
    deliveryFields.forEach((key) =>
      fieldError(
        $("#delivery-" + key),
        errors.find((error) => error.key === key)?.message || "",
      ),
    );
    if (errors.length) {
      $("#delivery-" + errors[0].key).focus();
      return;
    }
    const message = M.checkout.message(cart, values());
    snapshot = JSON.stringify(cart);
    $("#order-message").value = message;
    $("#open-whatsapp").href = M.checkout.url(message);
    $("#copy-status").textContent = "";
    $("#confirm-sent").disabled = true;
    dialog.showModal();
  });
  $("#open-whatsapp").addEventListener("click", () => {
    $("#confirm-sent").disabled = false;
  });
  const close = () => dialog.close();
  ["close-dialog", "edit-order", "not-sent"].forEach((id) =>
    $("#" + id).addEventListener("click", close),
  );
  [dialog, editDialog, cartDialog].forEach((modal) =>
    modal.addEventListener("click", (event) => {
      const r = modal.getBoundingClientRect();
      if (
        event.target === modal &&
        (event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom)
      )
        modal.close();
    }),
  );
  $("#confirm-sent").addEventListener("click", () => {
    if (snapshot !== JSON.stringify(cart)) {
      close();
      toast("El pedido cambió. Revísalo otra vez antes de limpiar.");
      return;
    }
    cart = [];
    M.storage.clearCart();
    M.storage.clearDraft();
    form.reset();
    name.value = "";
    qty.value = 1;
    deliveryFields.forEach((key) => {
      $("#delivery-" + key).value = key === "municipality" ? "Jalapa" : "";
      fieldError($("#delivery-" + key), "");
    });
    $("#order-message").value = "";
    $("#open-whatsapp").href = "https://wa.me/" + M.config.whatsapp;
    updatePreview();
    updateSteps();
    renderCart(cart);
    close();
    cartDialog.close();
    toast("Pedido limpiado después de tu confirmación.");
  });
  $("#copy-order").addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText($("#order-message").value);
      copied = true;
    } catch {
      $("#order-message").focus();
      $("#order-message").select();
      try {
        copied = document.execCommand("copy");
      } catch {
        /* manual copy remains available */
      }
    }
    $("#copy-status").textContent = copied
      ? "Mensaje copiado. Pégalo y envíalo en WhatsApp."
      : "Selecciona el mensaje y cópialo manualmente.";
    if (copied) $("#confirm-sent").disabled = false;
  });
  // Another tab may add or remove items. Reflect that saved state before the next edit.
  window.addEventListener("storage", (event) => {
    if (event.key !== M.config.cartKey) return;
    cart = M.storage.loadCart();
    renderCart(cart);
    if (dialog.open) close();
    if (editDialog.open) editDialog.close();
    toast("Tu pedido se actualizó desde otra pestaña.");
  });
  updatePreview();
  updateSteps();
  renderCart(cart);
  document.documentElement.dataset.ready = "true";
})();
