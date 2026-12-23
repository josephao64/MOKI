/* Runs only inside this test fixture and its isolated browser profile; never contacts WhatsApp. */
(async () => {
  const iframe = document.querySelector("#app"),
    results = document.querySelector("#results");
  const failures = [];
  let count = 0;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function ready() {
    for (let i = 0; i < 150; i++) {
      if (iframe.contentDocument?.documentElement?.dataset.ready === "true")
        return;
      await wait(50);
    }
    throw Error("La aplicación no inició");
  }
  let d, w;
  async function reload() {
    const loaded = new Promise(resolve => iframe.addEventListener("load", resolve, { once: true }));
    iframe.contentWindow.location.reload();
    await loaded;
    await ready();
    w = iframe.contentWindow;
    d = iframe.contentDocument;
  }
  const $ = (selector) => d.querySelector(selector);
  function check(label, condition) {
    count++;
    const li = document.createElement("li");
    li.textContent = (condition ? "PASS · " : "FAIL · ") + label;
    if (!condition) {
      li.className = "fail";
      failures.push(label);
    }
    results.append(li);
  }
  function input(selector, value) {
    const el = $(selector);
    el.value = value;
    el.dispatchEvent(new w.Event("input", { bubbles: true }));
  }
  function add(flavor, name, qty = "1") {
    $("#flavor").value = flavor;
    $("#flavor").dispatchEvent(new w.Event("change"));
    input("#client-name", name);
    input("#quantity", qty);
    $("#add-to-cart").click();
  }
  try {
    await ready();
    w = iframe.contentWindow;
    d = iframe.contentDocument;
    w.localStorage.setItem(
      "moki-cart-v1",
      JSON.stringify([{ flavor: "Café", name: "Anterior", qty: 2 }, null]),
    );
    w.sessionStorage.removeItem("moki-draft-v1");
    await reload();
    check(
      "Recupera carrito v1 con entradas nulas",
      $("#cart-total").textContent === "2",
    );
    $("#add-to-cart").click();
    check(
      "Nombre vacío: error visible y foco correcto",
      !$("#client-name-error").hidden && d.activeElement.id === "client-name",
    );
    add("Fresa", "Lucía", "2");
    check(
      "Agrega otro sabor con cantidad",
      $("#cart-total").textContent === "4" &&
        $("#cart-list").children.length === 2,
    );
    add("Fresa", "lucía", "1");
    check(
      "Agrupa sabor y nombre sin distinguir mayúsculas",
      $("#cart-total").textContent === "5" &&
        $("#cart-list").children.length === 2,
    );
    check("Carrito separado de la página", !$("#cart-dialog").open && !$("#cart-list").getClientRects().length);
    $("#view-cart").click();
    check("Abre el carrito con entrega", $("#cart-dialog").open && !$("#checkout-fields").hidden);
    let more = $('[data-cart-id="2"] [data-action="more"]');
    more.focus();
    more.click();
    check(
      "Aumentar conserva foco de teclado",
      d.activeElement.dataset.action === "more" &&
        $("#cart-total").textContent === "6",
    );
    $('[data-cart-id="2"] [data-action="edit"]').click();
    input("#edit-name", "María José");
    $("#edit-form").requestSubmit();
    check(
      "Edita nombre y cierra diálogo",
      !$("#edit-dialog").open &&
        $("#cart-list").textContent.includes("María José"),
    );
    $('[data-cart-id="2"] [data-action="remove"]').click();
    check("Elimina una bebida", $("#cart-list").children.length === 1);
    $("#toast button").click();
    check(
      "Deshace sin perder el pedido existente",
      $("#cart-list").children.length === 2 &&
        $("#cart-total").textContent === "6",
    );
    $("#order-form").requestSubmit();
    check(
      "Entrega incompleta: error asociado y foco",
      !$("#delivery-neighborhood-error").hidden &&
        d.activeElement.id === "delivery-neighborhood",
    );
    input("#delivery-neighborhood", "Centro");
    input("#delivery-address", "Dirección de prueba");
    input("#delivery-reference", "Referencia de prueba");
    $("#close-cart").click();
    $("#header-cart").click();
    check("Cerrar y volver conserva la dirección", $("#cart-dialog").open && $("#delivery-address").value === "Dirección de prueba");
    await reload();
    $("#header-cart").click();
    check(
      "Recargar conserva carrito y borrador de entrega",
      $("#cart-total").textContent === "6" &&
        $("#delivery-address").value === "Dirección de prueba",
    );
    $("#order-form").requestSubmit();
    check(
      "Revisión abre diálogo sin enviar ni borrar",
      $("#order-dialog").open && $("#cart-total").textContent === "6",
    );
    const url = new URL($("#open-whatsapp").href);
    check(
      "Enlace WhatsApp contiene pedido completo",
      url.hostname === "wa.me" &&
        url.searchParams.get("text").includes("Total de bebidas: 6") &&
        url.searchParams.get("text").includes("María José"),
    );
    check(
      "Limpiar requiere abrir o copiar el mensaje",
      $("#confirm-sent").disabled,
    );
    $("#not-sent").click();
    check(
      "Todavía no conserva dirección y carrito",
      !$("#order-dialog").open &&
        $("#cart-total").textContent === "6" &&
        $("#delivery-address").value === "Dirección de prueba",
    );
    $("#order-form").requestSubmit();
    const changedCart = JSON.parse(w.localStorage.getItem("moki-cart-v1"));
    changedCart.push({ flavor: "Matcha", name: "Otra pestaña", qty: 1 });
    w.localStorage.setItem("moki-cart-v1", JSON.stringify(changedCart));
    w.dispatchEvent(new w.StorageEvent("storage", { key: "moki-cart-v1" }));
    check(
      "Un cambio desde otra pestaña invalida la confirmación anterior",
      !$("#order-dialog").open && $("#cart-total").textContent === "7",
    );
    check(
      "El acceso al carrito anuncia la cantidad actual",
      $("#header-cart").getAttribute("aria-label").includes("7 bebidas"),
    );
    $("#order-form").requestSubmit();
    // Cancel navigation at the fixture boundary; the page's click handler still enables confirmation.
    $("#open-whatsapp").addEventListener(
      "click",
      (event) => event.preventDefault(),
      { once: true },
    );
    $("#open-whatsapp").click();
    $("#confirm-sent").click();
    check(
      "Confirmación limpia únicamente pedido y borrador",
      $("#cart-total").textContent === "0" &&
        $("#delivery-address").value === "" &&
        w.localStorage.getItem("moki-cart-v1") === null &&
        w.sessionStorage.getItem("moki-draft-v1") === null,
    );
    check("La confirmación cierra el carrito", !$("#cart-dialog").open);
    $("#header-cart").click();
    check("Carrito vacío oculta entrega", $("#cart-dialog").open && $("#checkout-fields").hidden);
    $("#continue-shopping").click();
    check("Volver a elegir deja el foco en sabor", !$("#cart-dialog").open && d.activeElement.id === "flavor");
    $('[data-filter="Tés"]').click();
    check(
      "Filtro muestra Chai y Matcha",
      Array.from(d.querySelectorAll(".product-card")).filter((el) => !el.hidden)
        .length === 2,
    );
    $(".menu-toggle").click();
    check(
      "Menú cambia estado accesible",
      $(".menu-toggle").getAttribute("aria-expanded") === "true" &&
        !$("#mobile-menu").hidden,
    );
    check(
      "No hay imágenes rotas",
      Array.from(d.images).every(
        (img) => !img.complete || img.naturalWidth > 0,
      ),
    );
    $(".menu-toggle").click();
    $("#flavor").value = "Chai";
    $("#flavor").dispatchEvent(new w.Event("change"));
    await $("#preview-product").decode();
    await wait(40);
    const reduced = w.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moving = $(".preview-photo").getAnimations().some(animation => animation.playState === "running");
    check("El cambio de sabor respeta la preferencia de movimiento", reduced ? !moving : moving);
    for (const nextFlavor of ["Fresa", "Matcha"]) {
      $("#flavor").value = nextFlavor;
      $("#flavor").dispatchEvent(new w.Event("change"));
    }
    await $("#preview-product").decode();
    await wait(40);
    check("Selecciones rápidas mantienen la última botella y su etiqueta",
      $("#preview-product").getAttribute("src") === "assets/images/matcha.webp" && $("#preview-flavor").textContent === "Matcha");
    for (const width of [1440, 1024, 820, 768, 390, 320]) {
      iframe.style.width = width + "px";
      await wait(80);
      check(
        "Sin desbordamiento horizontal a " + width + " px",
        d.documentElement.scrollWidth <= w.innerWidth + 1,
      );
    }
    iframe.style.width = "100%";
  } catch (error) {
    check("Error de ejecución: " + error.message, false);
  }
  document.querySelector("#status").textContent =
    `${count - failures.length}/${count} pruebas aprobadas${failures.length ? " · FALLOS" : " · SIN FALLOS"}`;
  document.documentElement.dataset.ready = "true";
})();
