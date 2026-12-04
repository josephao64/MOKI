GATE: OPEN 69 (rounds used up)

# Validación de MOKI

El verificador estricto de Taste no aprobó todas sus convenciones de diseño. Su última ejecución terminó tras tres rondas con 69 hallazgos abiertos, listados abajo sin ocultarlos ni modificar el kit. Esta ejecución corresponde al rediseño previo a la ampliación de animaciones solicitada después por el usuario. Las animaciones finales se comprobaron por separado con pruebas de integración normales y de movimiento reducido. No se declara aprobación global de Taste.

## Funcionalidad y datos

- 10/10 pruebas de dominio: recuperación del formato v1, entradas corruptas, agrupación, cantidades, edición de nombres, persistencia y mensaje de WhatsApp.
- 28/28 comprobaciones de integración en navegador con animaciones normales, verificadas en `shots/integration-animation.png`.
- 28/28 comprobaciones de integración con movimiento reducido, verificadas en `shots/integration-reduced.png`.
- Se probó la recarga del borrador, eliminación y deshacer, recuperación de datos antiguos, validación de entrega, edición, enlaces de WhatsApp, sincronización de otra pestaña, invalidación de una revisión anterior y limpieza por confirmación.
- Cambios rápidos de sabor conservan la última selección. Las animaciones de interacción se cancelan al activar movimiento reducido.
- Sin desbordamiento horizontal a 320, 390, 768, 820, 1024 y 1440 px en el fixture.
- Comprobación estática: 73 IDs únicos, anclas y archivos existentes, sintaxis JavaScript válida.
- Build generado en `dist/`; la entrada con el nombre original contiene la versión modular. El original permanece en `backup/`.
- Las pruebas usan datos sintéticos y perfiles de navegador aislados. No se enviaron mensajes ni pedidos reales. El enlace de WhatsApp se interceptó en el fixture.

## Diseño y animación

Tipo: producto. Paleta de marca: crema, café y rosa coral; mantiene la identidad aportada. Tipografía: Bricolage Grotesque/Figtree y Pacifico para la etiqueta. Hero product con tres botellas. Fondos planos. Momento de la skill: `picture-develops` en la sección del concepto. Sin WebGL ni escenas técnicas.

Voz: trato cercano del original, etiquetas concretas y explicación directa del pedido. Se conserva una advertencia de copy-lint por siete etiquetas de sección, útiles para orientar el catálogo y el formulario. Copy-lint: 0 FAIL, 1 WARN. El verificador del momento pasó con advertencias por ausencia de `modulepreload` y de la clase preventiva `mo-js`; el contenido siempre queda visible sin esperar a los módulos.

Animaciones añadidas a petición del usuario: entrada de portada mediante el módulo de Taste; hover de las botellas; cambio de sabor y fondo; aparición de bebidas nuevas; actualización de contadores; confirmación visual al agregar; filtrado del catálogo; apertura de menú, preguntas frecuentes y diálogos. Son breves, por interacción y sin bucles continuos. Los módulos de Taste copiados se mantuvieron intactos; la lógica propia vive en `assets/js/motion.js` y `assets/css/motion.css`.

Capturas de la composición: `shots/1440.png`, `shots/1024.png`, `shots/820.png`, `shots/768.png`, `shots/390.png` y `shots/390-reduced.png`. Se inspeccionaron escritorio, móvil y una comparación de tamaños intermedios en `shots/responsive-review.png`.

Todas las imágenes proceden del HTML recibido. La fachada es el concepto gráfico aportado, no evidencia verificada de un establecimiento físico. No se agregaron fotografías de stock, precios, horarios, testimonios ni datos comerciales inventados. No hubo waivers. Se mantiene el teléfono real suministrado por el proyecto y el flujo de WhatsApp; por ello no se sustituye por un contacto ficticio aunque el verificador genérico lo marque.

## Rendimiento

Comprobación final en `shots/performance-final.json`:

- Transferencia aproximada: 1.019 KiB en escritorio y 894 KiB en móvil, dentro del presupuesto de la herramienta.
- 0 solicitudes rotas, 0 contextos WebGL, 0 imágenes sin ancho y alto declarados.
- Desplazamiento de diseño (CLS): 0,021 en escritorio y 0,000 en móvil.
- Queda 1 FAIL: seis imágenes originales se sirven a más de 2,2 veces su tamaño visual en móvil. Se conservaron los originales; faltan variantes adaptadas por resolución.
- Advertencias: tres imágenes bajo el primer pliegue sin carga diferida, dos imágenes sobredimensionadas en escritorio y CPU del equipo elevada (74–97%). Los tiempos de estas ejecuciones no representan mediciones de usuarios reales.

El tamaño total de los archivos de producción pasó de 2.156.856 bytes en el HTML inicial a aproximadamente 972.145 bytes con imágenes deduplicadas, estilos, lógica y animaciones separados. Esto mide archivos, no la transferencia comprimida del navegador.

## Límites

El sitio continúa siendo estático: prepara pedidos, pero no registra ventas ni administra inventario o pagos en un servidor. Disponibilidad, precio y entrega se confirman con MOKI. No se verificó el envío real en dispositivos de clientes ni se publicó en producción. El dominio canónico y la imagen social con URL absoluta se definen al publicar. Cambiar de origen o de archivo local a HTTP no migra automáticamente los datos del navegador.

El gate presupone una plantilla concreta: secciones de exactamente una o dos pantallas, una única fotografía por vista, posiciones de columnas predefinidas y menor repetición de tarjetas. Esas convenciones no se cumplen plenamente en este catálogo y formulario de altura variable. Algunos hallazgos necesitan revisión contextual: la portada sí muestra Jalapa y las botellas se ven en las capturas, aunque el detector indique que faltan. No se considera que estas explicaciones conviertan el resultado automático en PASS.

## Hallazgos abiertos del último gate

1. **empty-visual** — main#contenido > section.hero.shell > div.hero-stage > img:nth-of-type(1) "cafe.webp"

   the picture shows nothing here: 100% of it is one colour (#fffcf7)

2. **empty-visual** — main#contenido > section.hero.shell > div.hero-stage > img:nth-of-type(3) "matcha.webp"

   the picture shows nothing here: with it hidden the screen looks the same (the picture is there but invisible: faded out, clipped or covered), so the visitor sees only the ground behind it

3. **no-visual** — section#personaliza "Crea tu pedido."

   pictures, effects and mocks cover 3% of this section; a feature section needs a visual (about 25% or more)

4. **no-visual** — section#jalapa "Tu MOKI, en Jalapa."

   no picture, effect or mock in this section; a feature section needs a visual

5. **text-only** — main#contenido > section.section.faq "Preguntas frecuentes."

   the closing section is only text: no picture, icon, mock or effect in it

6. **card-layout** — section#sabores > div.flavor-grid "CLÁSICOS · FRÍO Café Elegir +"

   6 of 6 cards drawn one way (one panel, ground, placement and fragment): copies of one card

7. **cta** — main#contenido > section.section.faq "Preguntas frecuentes."

   the last section before the footer ends with no button

8. **copy-fact** — h1#hero-title "Bebidas frías. Con tu nombre."

   the first screen holds no number, price, date, place, platform or genre

9. **copy-headings** — h2#flavors-heading "Encuentra tu favorito."

   "Encuentra tu favorito." names no product, part, place or section (4 headings like it; at most one brand line per page) (and 3 more like it: "Una botella para hacerla", "Crea tu pedido.", "Preguntas frecuentes.")

10. **photo-repeat** — div.flavor-grid > article.product-card:nth-of-type(1) > div.product-media > img "cafe.webp"

   the photograph cafe.webp is shown 2 times on the page: a picture the visitor has already seen

11. **photo-repeat** — div.flavor-grid > article.product-card:nth-of-type(4) > div.product-media > img "fresa.webp"

   the photograph fresa.webp is shown 2 times on the page: a picture the visitor has already seen

12. **photo-repeat** — div.flavor-grid > article.product-card:nth-of-type(6) > div.product-media > img "matcha.webp"

   the photograph matcha.webp is shown 2 times on the page: a picture the visitor has already seen

13. **product-shown** — main#contenido > section.hero.shell > div.hero-stage > img:nth-of-type(3) "img: MOKI Matcha"

   the hero's product is drawn 134 x 377px, 11% of the 1267px content width at 1440px (its img is 220px wide): a product page shows the product at 80% of the content width or more (under 60% FAILs)

14. **phone-number** — form#order-form > div.order-summary-box > strong "+502 5230-4656"

   a phone number in international format: "+502 5230-4656"; a visitor can dial it and reach a stranger (and 2 more like it: section.section.faq > div.faq-list > details:nth-of-type(4) > p, a#open-whatsapp)

15. **hero-screen** — main#contenido > section.hero.shell > div.hero-bottom > a.text-link "Encuentra tu sabor"

   "Encuentra tu sabor" ends at 877px, below the hero's content line at 876px (the 900px screen less 24px) (SR-1)

16. **section-height** — footer.footer.closing "Tu bebida, tu estilo. InicioSaboresPerso"

   the section is 367px tall (0.4 screens), 533px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)

17. **section-height** — section#jalapa "Pedidos a domicilio Tu MOKI,en Jalapa. U"

   the section is 475px tall (0.5 screens), 425px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)

18. **section-height** — main#contenido > section.section.faq "Antes de pedir Preguntas frecuentes. ¿Pu"

   the section is 491px tall (0.5 screens), 409px short of one screen (900px): every section after the hero is one screen or two, 2px either way (and 3 more like it: "Seis sabores MOKI Encuen", "Tu combinación Crea tu p", "Nuestra idea Una botella") (SR-2)

19. **section-height** — section#concepto "Nuestra idea Una botella parahacerla tuy"

   the section starts at 2147px, 347px below the screen grid (2 x 900px): sections start on whole screens (SR-2)

20. **section-height** — section#personaliza "Tu combinación Crea tu pedido. Escoge ca"

   the section starts at 2966px, 266px below the screen grid (3 x 900px): sections start on whole screens (and 3 more like it: "Tu bebida, tu estilo. In", "Antes de pedir Preguntas", "MOKI · Jalapa, Guatemala") (SR-2)

21. **section-air** — section#personaliza > ol.order-steps "1 Personaliza 2 Revisa tus bebidas 3 Com"

   a bottom border across 100% of the container, between the section's content: sections and their parts are told apart by air and ground, not lines (SR-3)

22. **one-section** — h2#faq-heading "Preguntas frecuentes."

   the screen at scroll 5103px (the top of section 5) shows 425px of section 6 and the heading of section 6 whole and the content of 2 sections, over 24px each beside section 5: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)

23. **one-section** — footer.footer.closing "Tu bebida, tu estilo. InicioSaboresPerso"

   the screen at scroll 5536px (the top of section 6) shows 367px of section 7 and the content of 2 sections, over 24px each beside section 6: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)

24. **one-section** — section#sabores "Seis sabores MOKI Encuentra tu favorito."

   the screen at scroll 1800px (stride 2) shows 347px of section 2 and the content of 2 sections, over 24px each beside section 3: a screen shows one section (another may peek 8px, 24px WARN) (and 5 more like it: scroll 4500px, scroll 5400px, scroll 117px) (SR-4)

25. **one-heading** — h2#flavors-heading "Encuentra tu favorito."

   headings of two sections show whole on one screen at 10 of 111 scroll positions (9%; at scroll 200, 250, 300, 350px), here with "MOKI": at most 3% on a desktop (SR-5)

26. **container-edges** — a.skip-link "Saltar al contenido"

   a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)

27. **container-edges** — div.announcement "Bebidas frías con tu nombre · Jalapa, Gu"

   a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)

28. **container-edges** — main#contenido > section.hero.shell "MOKI · Jalapa, Guatemala Bebidas frías.C"

   the section needs exactly one in-flow child .wrap (it has 3 in-flow children, 0 .wrap) (and 4 more like it: "Seis sabores MOKI Encuen", "Tu combinación Crea tu p", "Antes de pedir Preguntas") (SR-6)

29. **container-edges** — form#order-form > div.input-wrap.select-wrap > span.select-arrow "⌄"

   1 text block starts on a left line at x 1313, 1217px from the container's left: text starts on the container's left, or on one split line (x 626, 732, 838) (SR-6)

30. **container-edges** — section#jalapa > div.shell.wrap > div.jalapa-art > span.jalapa-art-small "CON AMOR,"

   1 text block starts on a left line at x 1012, 916px from the container's left: text starts on the container's left, or on one split line (x 626, 732, 838) (SR-6)

31. **container-edges** — section#jalapa > div.shell.wrap > div.jalapa-art > span.jalapa-art-script "para Jalapa."

   1 text block starts on a left line at x 984, 888px from the container's left: text starts on the container's left, or on one split line (x 626, 732, 838) (and 6 more like it: x 934, x 883, x 760) (SR-6)

32. **container-edges** — main#contenido > section.section.faq > div.faq-list "¿Puedo personalizar mi botella con cualq"

   a box over half the container wide runs 672-1344px, not on the container's lines at 96-1344px (SR-6)

33. **row-lines** — main#contenido > section.hero.shell > div.hero-stage "MOKI"

   a row of 3 items: its first item starts at 304px, the container's left line at 96px; its last item ends at 1136px, the container's right line at 1344px (2px either way) (SR-7)

34. **split-pair** — main#contenido > section.hero.shell > div.hero-head "MOKI · Jalapa, Guatemala Bebidas frías.C"

   the two columns of the split start 33px apart at the top (centred on each other): a split's columns are top-aligned, 8px either way (SR-8)

35. **split-pair** — section#jalapa > div.shell.wrap "Pedidos a domicilio Tu MOKI,en Jalapa. U"

   the two columns of the split start 28px apart at the top (centred on each other): a split's columns are top-aligned, 8px either way (SR-8)

36. **split-pair** — section#concepto > div.shell.wrap "Nuestra idea Una botella parahacerla tuy"

   the split's left column starts with a picture or a box, not text: text left, the visual right, on every split (SR-8)

37. **no-visual** — main#contenido > section.hero.shell "Bebidas frías. Con tu nombre."

   no picture, effect or mock in this section; a feature section needs a visual

38. **edge-left** — section.hero.shell p.hero-description "Elige entre seis sabores, person"

   starts at x 934; the lines are 96 and the column starts

39. **edge-left** — #sabores p "Elige tu favorito. Nosotros pone"

   starts at x 1014; the lines are 96 and the column starts

40. **edge-left** — #sabores h3 "Café"

   starts at x 121; the lines are 96 and the column starts

41. **edge-left** — #sabores h3 "Chai"

   starts at x 545; the lines are 96 and the column starts

42. **edge-left** — #sabores h3 "Oreo"

   starts at x 969; the lines are 96 and the column starts

43. **edge-left** — #sabores h3 "Fresa"

   starts at x 121; the lines are 96 and the column starts

44. **edge-left** — #sabores h3 "Caramelo"

   starts at x 545; the lines are 96 and the column starts

45. **edge-left** — #sabores h3 "Matcha"

   starts at x 969; the lines are 96 and the column starts

46. **edge-right** — #concepto div.statement-photo.mo-pd

   ends at x 680; the right line is 1344

47. **edge-left** — #concepto div.statement-content "Nuestra idea Una botella parahac"

   starts at x 760; the lines are 96 and the column starts

48. **edge-left** — #concepto h2 "Una botella parahacerla tuya."

   starts at x 760; the lines are 96 and the column starts

49. **edge-left** — #concepto p "En MOKI creemos que los pequeños"

   starts at x 760; the lines are 96 and the column starts

50. **edge-left** — #personaliza p "Escoge cada sabor, escribe el no"

   starts at x 1014; the lines are 96 and the column starts

51. **edge-left** — #personaliza h3 "Primero, tu bebida."

   starts at x 722.4; the lines are 96 and the column starts

52. **edge-left** — #personaliza p.cart-helper "¿Quieres varios sabores o nombre"

   starts at x 722.4; the lines are 96 and the column starts

53. **edge-left** — #personaliza h3 "Tu pedido 0"

   starts at x 722.4; the lines are 96 and the column starts

54. **edge-left** — #personaliza p.cart-empty "Todavía no has agregado bebidas."

   starts at x 722.4; the lines are 96 and the column starts

55. **edge-left** — #personaliza p.order-status "Agrega tu primera bebida"

   starts at x 722.4; the lines are 96 and the column starts

56. **edge-left** — #personaliza p.delivery-note "Tu dirección se conserva en esta"

   starts at x 722.4; the lines are 96 and the column starts

57. **edge-left** — #personaliza p.form-disclaimer "Revisa tus bebidas y la direcció"

   starts at x 722.4; the lines are 96 and the column starts

58. **edge-left** — #jalapa div.jalapa-art "CON AMOR,MOKIpara Jalapa.♡"

   starts at x 760; the lines are 96 and the column starts

59. **edge-right** — footer.footer.closing div "Tu bebida, tu estilo."

   ends at x 234.3; the right line is 1344

60. **edge-left** — footer.footer.closing div.footer-links "InicioSaboresPersonalizaJalapa"

   starts at x 1143.3; the lines are 96 and the column starts

61. **edge-left** — footer.footer.closing span "Jalapa, Guatemala · Hecho para t"

   starts at x 1071; the lines are 96 and the column starts

62. **screen-short** — section.hero.shell section.hero.shell "MOKI · Jalapa, Guatemala Bebidas"

   784px tall; one screen under the nav is 815px

63. **screen-height** — #sabores section.section.flavors "Seis sabores MOKI Encuentra tu f"

   1246px, 1.53 screens; a section is exactly one or two (--h)

64. **neighbour** — #jalapa section.jalapa "Pedidos a domicilio Tu MOKI,en J"

   framed, 124px of section.section.faq section.section.faq "Antes de pedir Preguntas frecuen" shows

65. **screen-short** — section.section.faq section.section.faq "Antes de pedir Preguntas frecuen"

   491px tall; one screen under the nav is 815px

66. **screen-height** — section.section.faq section.section.faq "Antes de pedir Preguntas frecuen"

   491px, 0.60 screens; a section is exactly one or two (--h)

67. **neighbour** — section.section.faq section.section.faq "Antes de pedir Preguntas frecuen"

   framed, 324px of the footer shows

68. **hero-fold** — section.hero.shell section.hero.shell "MOKI · Jalapa, Guatemala Bebidas"

   starts at y 117, not under the nav

69. **neighbour** — #concepto section.section.statement "Nuestra idea Una botella parahac"

   framed, 77px of #personaliza section.section.personalize "Tu combinación Crea tu pedido. E" shows
