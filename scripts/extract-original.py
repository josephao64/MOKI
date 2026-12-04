"""One-time extraction of the supplied standalone page; keeps a byte-for-byte backup."""
from pathlib import Path
import base64
import hashlib
import re

root = Path(__file__).resolve().parents[1]
source = root / 'MOKI_Web_Carrito_Limpieza_Confirmada.html'
backup = root / 'backup' / source.name
backup.parent.mkdir(exist_ok=True)
if not backup.exists():
    backup.write_bytes(source.read_bytes())
html = backup.read_text(encoding='utf-8')
images = root / 'assets' / 'images'
images.mkdir(parents=True, exist_ok=True)
names = ['logo', 'hero', 'cafe', 'chai', 'oreo', 'fresa', 'caramelo', 'matcha', 'concepto']
seen = {}
def extract(match):
    mime, data = match.groups()
    key = hashlib.sha256(data.encode()).hexdigest()
    if key not in seen:
        name = names[len(seen)]
        ext = 'jpg' if mime == 'jpeg' else mime
        path = images / f'{name}.{ext}'
        path.write_bytes(base64.b64decode(data))
        seen[key] = path.relative_to(root).as_posix()
        print(seen[key], path.stat().st_size)
    return seen[key]
html = re.sub(r'data:image/([^;]+);base64,([A-Za-z0-9+/=]+)', extract, html)
styles = re.search(r'<style>(.*?)</style>', html, re.S).group(1)
(root / 'assets' / 'css').mkdir(exist_ok=True)
(root / 'assets' / 'css' / 'original.css').write_text(styles, encoding='utf-8')
html = re.sub(r'<style>.*?</style>', '', html, flags=re.S)
html = re.sub(r'<script>.*?</script>', '', html, flags=re.S)
(root / 'index.html').write_text(html, encoding='utf-8')
