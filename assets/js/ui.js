(() => {
  const M = globalThis.Moki;
  const $ = (selector, root = document) => root.querySelector(selector);
  let toastTimer;
  function toast(message, undo) {
    const host = $("#toast");
    ($("#cart-dialog").open ? $("#cart-notice") : document.body).append(host);
    host.replaceChildren(document.createTextNode(message));
    if (undo) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Deshacer";
      button.addEventListener("click", () => {
        undo();
        host.classList.remove("show");
      });
      host.append(button);
    }
    host.classList.add("show");
    clearTimeout(toastTimer);
    if (!undo)
      toastTimer = setTimeout(() => host.classList.remove("show"), 4500);
  }
  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }
  function fieldError(field, message) {
    const error = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
  }
  function button(text, action, label) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    el.dataset.action = action;
    el.setAttribute("aria-label", label);
    return el;
  }
  function renderCart(cart) {
    const list = $("#cart-list");
    const previousIds = new Set(
      Array.from(list.children, (row) => row.dataset.cartId),
    );
    const ready = document.documentElement.dataset.ready === "true";
    const focused = document.activeElement;
    const focusId = focused.closest?.("[data-cart-id]")?.dataset.cartId;
    const focusAction = focused.dataset?.action;
    list.replaceChildren();
    for (const item of cart) {
      const row = document.createElement("article");
      row.className = "cart-item";
      row.dataset.cartId = item.id;
      const image = document.createElement("img");
      image.className = "cart-thumb";
      image.src = M.imageFor(item.flavor);
      image.alt = "";
      image.width = 48;
      image.height = 72;
      const info = document.createElement("div");
      info.className = "cart-item-info";
      const title = document.createElement("strong");
      title.textContent = item.flavor + " · " + M.linePrice(item.flavor, item.qty);
      const name = document.createElement("span");
      name.textContent = "Para " + item.name;
      const edit = button(
        "Editar nombre",
        "edit",
        `Editar nombre de ${item.flavor} para ${item.name}`,
      );
      edit.className = "cart-edit";
      info.append(title, name, edit);
      const actions = document.createElement("div");
      actions.className = "cart-item-actions";
      const remove = button(
        "Eliminar",
        "remove",
        `Eliminar ${item.flavor} para ${item.name}`,
      );
      remove.className = "cart-remove";
      const controls = document.createElement("div");
      controls.className = "cart-qty";
      const less = button(
        "−",
        "less",
        `Disminuir ${item.flavor} para ${item.name}`,
      );
      const more = button(
        "+",
        "more",
        `Aumentar ${item.flavor} para ${item.name}`,
      );
      // Keep focusable at the boundary so keyboard focus never disappears.
      less.setAttribute("aria-disabled", String(item.qty === 1));
      more.setAttribute(
        "aria-disabled",
        String(item.qty === M.config.maxQuantity),
      );
      const count = document.createElement("span");
      count.textContent = item.qty;
      controls.append(less, count, more);
      actions.append(remove, controls);
      row.append(image, info, actions);
      list.append(row);
      if (ready && !previousIds.has(String(item.id))) M.motion.cartRow(row);
    }
    const total = M.cart.total(cart);
    $("#cart-price").textContent = total ? M.orderPrice(cart) : "";
    [
      "cart-total",
      "cart-inline-count",
      "floating-count",
      "header-count",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        const changed = el.textContent !== String(total);
        el.textContent = total;
        if (ready && changed) M.motion.count(el);
      }
    });
    $("#checkout-fields").hidden = !total;
    $("#order-status").hidden = !total;
    $("#continue-shopping").textContent = total ? "Agregar otra bebida" : "Elegir mi primera bebida";
    $("#cart-empty").hidden = cart.length > 0;
    $("#cart-summary").hidden = !cart.length;
    $("#floating-order").setAttribute(
      "aria-label",
      `Ver mi pedido, ${total} bebidas`,
    );
    $("#header-cart").setAttribute(
      "aria-label",
      `Ver mi pedido, ${total} bebidas`,
    );
    $("#floating-order").classList.toggle("cart-has-items", total > 0);
    $("#step-cart").classList.toggle("is-complete", total > 0);
    $("#order-status").textContent = total
      ? `${total} ${total === 1 ? "bebida lista" : "bebidas listas"} para revisar`
      : "Agrega tu primera bebida";
    M.ui.updateFloating?.();
    if (focusId && focusAction) {
      const target = list.querySelector(
        `[data-cart-id="${focusId}"] [data-action="${focusAction}"]`,
      );
      (target || list.querySelector("button") || $("#continue-shopping")).focus({
        preventScroll: true,
      });
    }
  }
  function initNavigation() {
    const toggle = $(".menu-toggle"),
      menu = $("#mobile-menu");
    const close = () => {
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", () => {
      const open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.style.overflow = open ? "hidden" : "";
    });
    menu
      .querySelectorAll("a")
      .forEach((link) => link.addEventListener("click", close));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        close();
        toggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".site-header")) close();
    });
    matchMedia("(min-width: 901px)").addEventListener("change", (event) => {
      if (event.matches) close();
    });
    $("#year").textContent = new Date().getFullYear();
    const floating = $("#floating-order");
    const hero = $(".hero");
    function updateFloating() {
      const heroVisible = hero.getBoundingClientRect().bottom > 110;
      const reviewing =
        $("#personaliza").getBoundingClientRect().top < innerHeight &&
        $("#order-form").getBoundingClientRect().bottom > 110;
      const footerVisible =
        $(".footer").getBoundingClientRect().top < innerHeight;
      const hasItems = Number($("#floating-count").textContent) > 0;
      // Header access remains available. A floating shortcut must not cover the form.
      floating.hidden = !hasItems || heroVisible || reviewing || footerVisible;
    }
    window.addEventListener("scroll", updateFloating, { passive: true });
    window.addEventListener("resize", updateFloating);
    M.ui.updateFloating = updateFloating;
    updateFloating();
    document.querySelectorAll("[data-filter]").forEach((control) =>
      control.addEventListener("click", () => {
        document
          .querySelectorAll("[data-filter]")
          .forEach((button) =>
            button.setAttribute("aria-pressed", String(button === control)),
          );
        let shown = 0;
        document.querySelectorAll(".product-card").forEach((card) => {
          card.hidden =
            control.dataset.filter !== "Todos" &&
            card.dataset.family !== control.dataset.filter;
          if (!card.hidden) shown++;
        });
        $("#filter-status").textContent =
          `${shown} sabores para explorar`;
        M.motion.filter(
          Array.from(document.querySelectorAll(".product-card:not([hidden])")),
        );
      }),
    );
  }
  M.ui = { $, toast, scrollTo, fieldError, renderCart, initNavigation };
})();
