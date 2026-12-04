"""Apply the initial source migration after extract-original.py (not part of the build)."""
from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parents[1]
p = root / 'index.html'
s = p.read_text(encoding='utf-8')
s = s.replace('<html lang="es-GT">', '<html lang="es-GT" data-type="product" data-radius="soft" data-buttons="solid">')
s = s.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <meta name="page-type" content="product" />\n  <meta name="site-kind" content="other" />\n  <meta property="og:image" content="assets/images/hero.webp" />\n  <meta name="twitter:card" content="summary_large_image" />')
s = re.sub(r'<link href="https://fonts.googleapis.com/css2\?[^>]+>', '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..700&amp;family=Figtree:wght@400;500;600;700&amp;family=Pacifico&amp;display=swap" rel="stylesheet" />', s)
s = re.sub(r'<title>.*?</title>', '<title>MOKI · Bebidas frías con tu nombre en Jalapa</title>', s)
s = s.replace('</head>', '\n'.join(f'  <link rel="stylesheet" href="assets/css/{name}.css" />' for name in ['tokens', 'layout', 'catalog', 'order', 'responsive']) + '\n  <link rel="stylesheet" href="assets/vendor/taste/motion/motion.css" />\n  <script>document.documentElement.classList.add("m-enter");setTimeout(()=>document.documentElement.classList.add("m-enter-done"),700)</script>\n</head>')
s = re.sub(r'\sdata-reveal', '', s)
s = re.sub(r'<span(?: class="arrow")? aria-hidden="true">↗</span>', '', s)
s = re.sub(r'\d\d / ', '', s)
s = re.sub(r'<span class="product-number">.*?</span>', '', s)
s = re.sub(r'<div class="announcement".*?</div>', '<div class="announcement">Bebidas frías con tu nombre <span aria-hidden="true">·</span> Jalapa, Guatemala</div>', s, flags=re.S)
s = s.replace('<a class="btn btn-dark header-cta" href="#personaliza">Crea tu MOKI </a>', '<a class="btn btn-dark header-cta" href="#personaliza">Crear mi pedido</a>\n      <button class="header-cart" id="header-cart" type="button" aria-label="Ver mi pedido">Pedido <span id="header-count">0</span></button>')
hero = '''<section class="hero shell" aria-labelledby="hero-title" data-enter>
      <div class="hero-head">
        <div><p class="eyebrow">MOKI · Jalapa, Guatemala</p><h1 id="hero-title">Bebidas frías.<br><span>Con tu nombre.</span></h1></div>
        <div class="hero-copy"><p class="hero-description">Elige entre seis sabores, personaliza tu etiqueta y llévate una botella para volver a usar.</p><div class="hero-actions"><a class="btn btn-dark" href="#personaliza">Crear mi pedido</a><a class="text-link" href="#sabores">Ver los sabores</a></div></div>
      </div>
      <div class="hero-stage" aria-label="Botellas MOKI de Café, Fresa y Matcha">
        <div class="hero-word" aria-hidden="true">MOKI</div>
        <img src="assets/images/cafe.webp" width="340" height="900" alt="MOKI Café" fetchpriority="high" />
        <img src="assets/images/fresa.webp" width="340" height="900" alt="MOKI Fresa" fetchpriority="high" />
        <img src="assets/images/matcha.webp" width="340" height="900" alt="MOKI Matcha" fetchpriority="high" />
      </div>
      <div class="hero-bottom"><span>Tu bebida, tu estilo.</span><a class="text-link" href="#sabores">Encuentra tu sabor</a></div>
    </section>'''
s = re.sub(r'<section class="hero shell".*?</section>', hero, s, count=1, flags=re.S)
s = s.replace('<div class="thin-divider shell" aria-hidden="true"></div>', '')
s = s.replace('Seis razones para <em>antojarte.</em>', 'Encuentra tu <em>favorito.</em>')
s = s.replace('<div class="flavor-grid">', '''<div class="catalog-toolbar"><div class="flavor-filters" role="group" aria-label="Filtrar sabores">''' + ''.join(f'<button type="button" data-filter="{family}" aria-pressed="{str(family=="Todos").lower()}">{family}</button>' for family in ['Todos','Clásicos','Dulces','Frutales','Tés']) + '''</div><span id="filter-status" role="status">6 sabores disponibles para explorar</span></div><div class="flavor-grid">''')
families = ['Clásicos','Tés','Dulces','Frutales','Dulces','Tés']
index = [0]
def card(match):
    i=index[0]; index[0]+=1
    return match.group(0).replace('class="product-card"', f'class="product-card" data-family="{families[i]}"')
s = re.sub(r'<article class="product-card"[^>]*>', card, s)
s = re.sub(r'(<button type="button" class="product-add"[^>]*>)↗', r'\1<span>Elegir</span><span aria-hidden="true">+</span>', s)
s = s.replace('Es tu bebida.<br>Es tu botella.<br><em>Es tu momento.</em>', 'Una botella para<br><em>hacerla tuya.</em>')
s = s.replace('<div class="statement-photo">', '<div class="statement-photo" data-moment="picture-develops" data-moment-opts=\'{"look":"film"}\'>')
s = s.replace('Hazla <em>muy tuya.</em>', 'Crea tu <em>pedido.</em>')
s = s.replace('<div class="customizer">', '<ol class="order-steps" aria-label="Pasos para pedir"><li class="is-complete"><span>1</span> Personaliza</li><li id="step-cart"><span>2</span> Revisa tus bebidas</li><li id="step-delivery"><span>3</span> Completa la entrega</li></ol>\n      <div class="customizer">')
preview = '''<div class="preview-area" id="preview-area">
          <div class="preview-title"><span>Tu MOKI</span><span>Hecha para ti</span></div>
          <div class="preview-heading"><h3 id="preview-flavor">Café</h3><p id="preview-note">El clásico de tus pausas.</p></div>
          <div class="preview-photo"><img id="preview-product" src="assets/images/cafe.webp" width="340" height="900" alt="Botella MOKI Café" /><span class="preview-name" id="preview-name" hidden></span></div>
          <div class="name-ticket"><span>Nombre en tu etiqueta</span><strong id="preview-label">Tu nombre va aquí</strong></div>
          <div class="flavor-choices" role="group" aria-label="Cambiar sabor de la vista previa">''' + ''.join(f'<button class="flavor-choice" type="button" data-flavor="{flavor}" aria-label="Ver {flavor}" aria-pressed="{str(i==0).lower()}" style="--swatch:{color}"><span></span><small>{flavor}</small></button>' for i,(flavor,color) in enumerate(zip(['Café','Chai','Oreo','Fresa','Caramelo','Matcha'], ['#9a542f','#c78b42','#746055','#d86f87','#b57b43','#849660']))) + '''</div>
        </div>'''
s = re.sub(r'<div class="preview-area">.*?</div>\s*<form', preview+'\n        <form', s, count=1, flags=re.S)
s = s.replace('id="order-form"', 'id="order-form" novalidate')
s = s.replace('<h3>¿Cómo quieres tu MOKI?</h3>', '<h3>Primero, tu bebida.</h3>')
s = s.replace('¿Cuántas de este sabor y nombre?', 'Cantidad de esta combinación')
s = s.replace('<div class="name-tip">Ejemplo: Sofía, Isaac, Valeria... el que tú elijas.</div>', '<div class="name-tip"><span>Hasta 24 caracteres. Un nombre por combinación.</span><span id="name-count">0/24</span></div><p class="field-error" id="client-name-error" hidden></p>')
s = s.replace('id="client-name"', 'id="client-name" aria-describedby="client-name-error"')
s = s.replace('Hecho a tu estilo ♡', 'A tu estilo')
s = s.replace('<div class="cart-list"', '<p id="order-status" class="order-status" role="status">Agrega tu primera bebida</p><div class="cart-list"')
s = s.replace('Tu dirección se incluirá únicamente en el mensaje que abras en WhatsApp.', 'Tu dirección se conserva en esta pestaña durante la sesión y se incluye en el mensaje de WhatsApp.')
for key in ['municipality','neighborhood','address','reference']:
    s = s.replace(f'id="delivery-{key}"', f'id="delivery-{key}" aria-describedby="delivery-{key}-error"')
    s = re.sub(r'(<div class="input-wrap">(?:<input[^>]*id="delivery-'+key+r'".*?/?>|<textarea[^>]*id="delivery-'+key+r'".*?</textarea>)</div>)', r'\1<p class="field-error" id="delivery-'+key+'-error" hidden></p>', s)
s = s.replace('Enviar pedido a WhatsApp', 'Revisar mi pedido')
s = s.replace('WhatsApp abrirá el mensaje preparado; debes presionar «Enviar» para mandarlo.', 'Podrás revisar el mensaje antes de abrir WhatsApp. Allí debes presionar «Enviar».')
s = s.replace('Se abrirá un mensaje para +502 5230-4656.', 'Revisa el resumen y abre WhatsApp para enviarlo a +502 5230-4656.')
s = s.replace('Tu pedido se abrirá en WhatsApp. Si no se abrió automáticamente, presiona «Abrir WhatsApp». Al volver, confirma si lo enviaste para limpiar los datos.', 'Revisa tus bebidas y la dirección. Después abre WhatsApp y presiona «Enviar». Tu pedido se conserva hasta que confirmes que lo enviaste.')
s = s.replace('<span>Realizar pedido</span>', '<span>Ver mi pedido</span>')
s = s.replace('id="confirm-sent"', 'id="confirm-sent" disabled')
s = s.replace('Ya estamos en Jalapa', 'Pedidos en Jalapa')
s = s.replace('Jalapa, <em>ya llegamos.</em>', 'Tu MOKI,<br><em>en Jalapa.</em>')
s = s.replace('Prepara tu pedido ', 'Crear mi pedido')
s = s.replace('Identidad de marca original.', 'Tu bebida, tu estilo.')
s = s.replace('</body>', '''<dialog class="order-dialog edit-dialog" id="edit-dialog" aria-labelledby="edit-title">
    <form id="edit-form" novalidate><p class="eyebrow" id="edit-flavor"></p><h2 id="edit-title">Edita tu etiqueta</h2><label for="edit-name">Nombre para la etiqueta</label><input id="edit-name" type="text" maxlength="24" aria-describedby="edit-name-error" autocomplete="off" /><p class="field-error" id="edit-name-error" hidden></p><div class="dialog-actions"><button class="btn btn-dark" type="submit">Guardar nombre</button><button class="btn btn-outline" id="cancel-edit" type="button">Cancelar</button></div></form>
  </dialog>
  <noscript><div class="noscript-note">Activa JavaScript para personalizar tu pedido. También puedes <a href="https://wa.me/50252304656">consultar a MOKI por WhatsApp</a>.</div></noscript>
''' + '\n'.join(f'  <script defer src="assets/js/{name}.js"></script>' for name in ['catalog','cart','storage','checkout','ui','app']) + '''
  <script type="module" src="assets/vendor/taste/motion/motion.js"></script>
  <script type="module" src="assets/vendor/taste/moments/moments.js"></script>
</body>''')
p.write_text(s, encoding='utf-8')
kit=root/'.agents/skills/design-taste-frontend/assets'
dest=root/'assets/vendor/taste'
for folder in ['motion','moments']:
    (dest/folder).mkdir(parents=True, exist_ok=True)
for file in ['motion/motion.css','motion/motion.js','moments/moments.js','moments/lib.js','moments/picture-develops/moment.js','moments/picture-develops/moment.css','moments/picture-develops/meta.json']:
    src=kit/file
    if src.exists():
        (dest/file).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src,dest/file)
print('Markup migrated; original preserved in backup/.')
