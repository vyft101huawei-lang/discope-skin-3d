// tools/model/textures.mjs — текстуры исходной модели -> js/model-tex.js (картинки, вписанные в файл как data-адреса).
//
//   node textures.mjs [профиль] [куда]
//     профиль — файл из profiles/ (по умолчанию profiles/denza-z9gt.json)
//     куда    — файл результата (по умолчанию out/model-tex.js)
//
// Для каждой записи профиля textures: картинка ужимается до size×size и сохраняется как png или webp.
// Ключи (shadow, extPl, paintO…) — это имена, по которым scene3d.js берёт текстуры для материалов; их список — в docs/car-model.md.
// Если у новой модели нет какой-то текстуры, вместо file укажите "color": "#rrggbb" — получится одноцветная картинка 4×4.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { safeString, assertSafe } from './lib/safe.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROFILE = path.resolve(process.argv[2] || path.join(HERE, 'profiles/denza-z9gt.json'));
const prof = JSON.parse(fs.readFileSync(PROFILE, 'utf8'));
const SRC = path.resolve(path.dirname(PROFILE), prof.src);
const OUT = path.resolve(process.argv[3] || path.join(HERE, 'out/model-tex.js'));
const KEYS = ['shadow', 'extPl', 'extPlO', 'glass', 'extImg', 'paintO', 'wheel', 'intPl', 'intPlO', 'cloth', 'clothO', 'intImg', 'lea2', 'lea', 'leaO', 'ipaintO'];

const parts = []; let total = 0;
for (const key of KEYS) {
  const t = (prof.textures || {})[key];
  if (!t) throw new Error('в профиле нет текстуры «' + key + '»: скину нужны все ' + KEYS.length + ' ключей (можно одноцветную: {"color": "#808080"})');
  let img;
  if (t.color) img = sharp({ create: { width: 4, height: 4, channels: 4, background: t.color } });
  else img = sharp(path.join(SRC, t.file)).resize(t.size, t.size, { fit: 'fill', kernel: 'lanczos3' });
  const fmt = t.color ? 'png' : (t.format || 'webp');
  const buf = fmt === 'png'
    ? await img.png(t.colors ? { palette: true, colours: t.colors, compressionLevel: 9, effort: 10 } : { compressionLevel: 9 }).toBuffer()
    : await img.webp({ quality: t.quality || 80, effort: 6 }).toBuffer();
  const safe = safeString(buf.toString('base64'));
  // «data:image/…;base64,» остаётся цельной строкой, сами данные — разрезанной
  parts.push(JSON.stringify(key) + ':"data:image/' + fmt + ';base64,"+' + safe.text);
  total += buf.length;
  console.log(key.padEnd(8), fmt.padEnd(5), String(t.color ? 4 : t.size).padStart(5), (buf.length / 1024).toFixed(1).padStart(7) + ' КБ', safe.cuts ? 'разрезов: ' + safe.cuts : '');
}
const text = '/* ' + (prof.headerTextures || 'Текстуры 3D-модели машины') + ' */\nvar S3_TEX={' + parts.join(',') + '};\n';
assertSafe('model-tex.js', text.replace(/data:image\/webp/g, ''));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, text);
console.log('готово:', path.relative(process.cwd(), OUT), (fs.statSync(OUT).size / 1048576).toFixed(2) + ' МБ, картинок', KEYS.length, '· данных', (total / 1024).toFixed(0) + ' КБ');
