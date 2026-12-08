# MOKI

Catálogo de seis bebidas, personalización de etiquetas y preparación de pedidos por WhatsApp. Sitio estático sin dependencias de producción ni base de datos.

## Iniciar

Con Node.js 20 o superior:

```sh
npm run dev
```

Abre http://127.0.0.1:4173. No hace falta `npm install` para usar, probar o compilar el proyecto.

También puedes abrir `index.html` o `MOKI_Web_Carrito_Limpieza_Confirmada.html` con doble clic. El carrito y el formulario usan scripts clásicos compatibles con archivos locales; las animaciones de Taste que usan módulos necesitan HTTP. Las fuentes de Google requieren conexión y tienen fuentes de respaldo.

## Estructura

```text
index.html                 Estructura semántica y contenido
assets/css/
  tokens.css               Colores, tipografía y controles compartidos
  layout.css               Portada, navegación, historia y pie
  catalog.css              Catálogo y filtros
  order.css                Personalización, carrito y diálogos
  responsive.css           Adaptación a tablet y móvil
  motion.css               Animaciones de interacción y estados
assets/js/
  catalog.js               Sabores, imágenes, configuración y límites
  motion.js                Animaciones breves, cancelables y accesibles
  cart.js                  Operaciones puras sobre el carrito
  storage.js               Persistencia y recuperación tolerante a errores
  checkout.js              Validación de entrega y mensaje de WhatsApp
  ui.js                    Renderizado, navegación, filtros y avisos
  app.js                   Eventos y coordinación de los módulos
assets/images/             Imágenes originales extraídas, sin base64 duplicado
assets/vendor/taste/       Animación de entrada y fotografía de Taste Skill
scripts/                   Servidor, comprobación y compilación
tests/                     Pruebas del dominio y fixture de integración
backup/                    Copia exacta del HTML recibido
dist/                      Versión generada para un servidor estático
```

Los scripts usan un único espacio de nombres `Moki` y se cargan con `defer` en orden. Esto permite módulos separados sin un empaquetador y conserva la apertura mediante doble clic. Las imágenes, precios no publicados, teléfono y nombres de sabores se basan en el archivo recibido.

## Comprobar y preparar

```sh
npm test
npm run check
npm run build
```

`build` copia la versión actual a `dist/` y actualiza la entrada con el nombre original. No altera `backup/`. Para distribuir la versión segmentada, comparte `dist/` completa, incluyendo `assets/`; el HTML ya no incorpora las imágenes y los estilos dentro del mismo archivo.

Los scripts `extract-original.py` y `modernize-markup.py` documentan la migración inicial. No se ejecutan en el desarrollo cotidiano: regeneran `index.html` desde el respaldo y reemplazarían ediciones posteriores.

## Publicar en Netlify

Conecta el repositorio `josephao64/MOKI` y selecciona la rama `main`. El archivo `netlify.toml` configura Node.js 22, el comando `npm run build` y la carpeta de publicación `dist`. El resultado incluye `index.html`, la entrada con el nombre original y todos los recursos de `assets/`.

Para una carga manual, ejecuta `npm run build` y sube la carpeta `dist` completa. Los archivos fuente, pruebas y respaldo están en Git; las dependencias, perfiles de navegador y cachés locales se excluyen.

## Datos y pedidos

- Se conserva la clave `moki-cart-v1` y su formato `{flavor, name, qty}` en `localStorage`.
- La dirección y la personalización en curso se guardan en `sessionStorage`, bajo `moki-draft-v1`, durante la sesión de la pestaña.
- El cliente revisa el resumen antes de abrir WhatsApp. Abrirlo, cerrarlo o regresar al sitio no borra nada.
- Solo «Sí, ya lo envié · Limpiar pedido» limpia el carrito y los campos de entrega. WhatsApp no informa al sitio si el mensaje se envió o se recibió.
- Se conservan los límites originales de 20 combinaciones y 20 bebidas por combinación.
- El carrito refleja cambios recibidos desde otras pestañas del mismo origen. No es un sistema transaccional para edición simultánea: prevalece la última escritura.
- Los datos del navegador pertenecen a su origen. Cambiar de un archivo local a un servidor o cambiar de dominio/puerto no migra automáticamente el carrito. La entrada con el nombre original se conserva para facilitar continuidad.
- Si el navegador bloquea el almacenamiento, se puede continuar con el pedido en memoria; la interfaz avisa que no podrá recuperarlo tras cerrar.

El proyecto no administra inventario, pagos ni recepción de pedidos en un servidor. Los precios, disponibilidad y cobertura se confirman directamente con MOKI, igual que en la versión recibida.

## Diseño

El rediseño actual aplica la skill oficial [frontend-design de Anthropic](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design/skills/frontend-design), instalada localmente en Codex. La portada usa el rosa de la etiqueta de Fresa, tipografía Bricolage con más presencia y botellas de diferentes escalas. El catálogo móvil muestra dos sabores por fila; los controles, identificadores y almacenamiento del pedido conservan su comportamiento.

Se instaló `Leonxlnx/taste-skill` como `design-taste-frontend` en `.agents/skills/`. Se utilizaron sus pautas de composición, la combinación Bricolage Grotesque/Figtree, sus scripts de evaluación y módulos de animación originales. La paleta mantiene los colores de MOKI. El teléfono, el flujo de pedidos y los datos originales prevalecen sobre las convenciones genéricas de la skill para sitios de demostración.

El informe de comprobaciones está en `VALIDACION.md`; las capturas en `shots/` se conservan localmente. No se ha enviado un pedido real durante las pruebas.
