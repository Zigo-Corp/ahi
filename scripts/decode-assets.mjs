// Los binarios (iconos, póster, videoclip) viajan en el repo como texto
// base64 en assets-src/ porque la subida por API solo acepta texto UTF-8.
// Este paso los reconstruye en public/ antes de cada build (prebuild),
// así Cloudflare Pages despliega el sitio completo desde GitHub.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const srcDir = new URL('../assets-src/', import.meta.url).pathname;
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith('.b64')) continue;
  const target = name.slice(0, -4).replaceAll('__', '/');
  const b64 = readFileSync(join(srcDir, name), 'utf8').replace(/\s/g, '');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(b64, 'base64'));
  console.log('asset reconstruido:', target);
}
