import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

function app(storage = new Map()) {
  const localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  };
  const context = vm.createContext({
    localStorage,
    sessionStorage: localStorage,
  });
  for (const file of ["catalog", "cart", "storage", "checkout"])
    vm.runInContext(readFileSync(`assets/js/${file}.js`, "utf8"), context);
  return { M: context.Moki, context, storage };
}
test("recupera el formato v1 y tolera entradas nulas o sabores desconocidos", () => {
  const { M } = app();
  const cart = M.cart.hydrate([
    null,
    { flavor: "Café", name: "  María   José ", qty: 2 },
    { flavor: "Otro", name: "Ana", qty: 3 },
    { flavor: "Chai", name: "", qty: 4 },
  ]);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].name, "María José");
  assert.equal(cart[0].qty, 2);
});
test("agrega y agrupa por sabor y nombre sin alterar el carrito de entrada", () => {
  const { M } = app();
  const original = [{ id: 1, flavor: "Café", name: "Ana", qty: 2 }];
  const result = M.cart.add(original, {
    flavor: "Café",
    name: " ana ",
    qty: 3,
  });
  assert.equal(result.cart.length, 1);
  assert.equal(result.cart[0].qty, 5);
  assert.equal(original[0].qty, 2);
});
test("rechaza nombres vacíos y combinaciones por encima del límite", () => {
  const { M } = app();
  assert.ok(M.cart.add([], { flavor: "Café", name: " ", qty: 2 }).error);
  assert.ok(
    M.cart.add([{ id: 1, flavor: "Café", name: "Ana", qty: 20 }], {
      flavor: "Café",
      name: "Ana",
      qty: 1,
    }).error,
  );
  const full = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    flavor: "Café",
    name: "Nombre " + i,
    qty: 1,
  }));
  assert.ok(M.cart.add(full, { flavor: "Chai", name: "Nueva", qty: 1 }).error);
});
test("editar un nombre agrupa duplicados y protege contra exceso de unidades", () => {
  const { M } = app();
  const cart = [
    { id: 1, flavor: "Café", name: "Ana", qty: 8 },
    { id: 2, flavor: "Café", name: "Luis", qty: 7 },
  ];
  const result = M.cart.edit(cart, 2, "ANA");
  assert.equal(result.cart.length, 1);
  assert.equal(result.cart[0].qty, 15);
  cart[1].qty = 20;
  assert.ok(M.cart.edit(cart, 2, "Ana").error);
});
test("las cantidades respetan los límites y no borran una línea al disminuir a uno", () => {
  const { M } = app();
  const cart = [{ id: 1, flavor: "Chai", name: "Ana", qty: 1 }];
  assert.equal(M.cart.changeQuantity(cart, 1, -1)[0].qty, 1);
  assert.equal(M.cart.quantity("3.9"), 3);
  assert.equal(M.cart.quantity("NaN"), 1);
  assert.equal(M.cart.quantity(200), 20);
});
test("mensaje de WhatsApp incluye todas las bebidas y dirección normalizada", () => {
  const { M } = app();
  const cart = [
    { id: 1, flavor: "Café", name: "Ana & José", qty: 2 },
    { id: 2, flavor: "Matcha", name: "Luz", qty: 1 },
  ];
  const message = M.checkout.message(cart, {
    municipality: " Jalapa ",
    neighborhood: " Centro ",
    address: " Calle  3 ",
    reference: "Portón azul",
  });
  assert.match(message, /Total de bebidas: 3/);
  assert.match(message, /Ana & José/);
  assert.match(message, /Dirección: Calle 3/);
  assert.doesNotMatch(message, /Jalapa, Jalapa/);
  const url = new URL(M.checkout.url(message));
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/50252304656");
  assert.equal(url.searchParams.get("text"), message);
});
test("impide preparar pedidos vacíos o direcciones de espacios", () => {
  const { M } = app();
  assert.equal(
    M.checkout.validate({ municipality: " ", neighborhood: "", address: "" })
      .length,
    3,
  );
  assert.throws(() => M.checkout.message([], {}));
});
test("persistencia compatible y limpieza aislada de otras claves", () => {
  const { M, storage } = app(new Map([["otra-app", "conservar"]]));
  M.storage.saveCart([{ id: 99, flavor: "Oreo", name: "Ana", qty: 2 }]);
  const raw = JSON.parse(storage.get("moki-cart-v1"));
  assert.equal(raw[0].id, undefined);
  assert.equal(M.storage.loadCart()[0].qty, 2);
  M.storage.clearCart();
  assert.equal(storage.get("otra-app"), "conservar");
  assert.equal(M.storage.loadCart().length, 0);
});
test("datos corruptos o acceso denegado no bloquean el pedido", () => {
  const { M, context } = app(new Map([["moki-cart-v1", "{invalido"]]));
  assert.equal(M.storage.loadCart().length, 0);
  context.localStorage = {
    getItem() {
      throw Error("denied");
    },
    setItem() {
      throw Error("denied");
    },
    removeItem() {
      throw Error("denied");
    },
  };
  assert.equal(M.storage.loadCart().length, 0);
  assert.equal(M.storage.saveCart([]), false);
  assert.equal(M.storage.clearCart(), false);
});
test("borrador de sesión soporta valores inesperados sin escribir información en localStorage", () => {
  const { M, context } = app();
  const session = new Map();
  context.sessionStorage = {
    getItem: (k) => session.get(k) || null,
    setItem: (k, v) => session.set(k, v),
    removeItem: (k) => session.delete(k),
  };
  M.storage.saveDraft({ address: "Dirección de prueba" });
  assert.equal(M.storage.loadDraft().address, "Dirección de prueba");
  assert.equal(context.localStorage.getItem("moki-draft-v1"), null);
  M.storage.clearDraft();
  assert.equal(session.size, 0);
});
