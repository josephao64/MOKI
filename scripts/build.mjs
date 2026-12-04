import { mkdir, copyFile, cp } from "node:fs/promises";
await mkdir("dist", { recursive: true });
await copyFile("index.html", "dist/index.html");
await copyFile("index.html", "dist/MOKI_Web_Carrito_Limpieza_Confirmada.html");
await cp("assets", "dist/assets", { recursive: true });
// Keep the original entry point and file:// storage context available to existing users.
await copyFile("index.html", "MOKI_Web_Carrito_Limpieza_Confirmada.html");
console.log(
  "Build listo en dist/. Entrada original actualizada; respaldo intacto en backup/.",
);
