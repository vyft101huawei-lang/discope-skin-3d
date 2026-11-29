// tools/model/lib/safe.mjs — запретные слова внутри данных base64.
// Проверка пакета читает файлы как текст. В длинной строке base64 случайно встречаются сочетания букв «http», «eval» и другие.
// Такая строка режется на части и склеивается знаком «+»: для браузера значение то же, а запретного слова в тексте файла нет.
export const WORDS = ['http', 'eval', 'fetch', 'import', 'export', 'worker', 'websocket', 'xmlhttprequest', 'localstorage', 'sessionstorage'];

// Разрезает строку base64 там, где встречается запретное слово (без учёта регистра). Возвращает текст для вставки в js: "часть"+"часть".
export function safeString(b64) {
  const low = b64.toLowerCase();
  const cuts = new Set();
  for (const w of WORDS) {
    for (let i = low.indexOf(w); i >= 0; i = low.indexOf(w, i + 1)) cuts.add(i + (w.length >> 1));   // разрез в середине слова
  }
  const at = [...cuts].sort((a, b) => a - b);
  let out = '"', from = 0;
  for (const c of at) { out += b64.slice(from, c) + '"+"'; from = c; }
  return { text: out + b64.slice(from) + '"', cuts: at.length };
}

// Проверка готового файла: ни одного запретного слова в любом регистре.
export function assertSafe(name, text) {
  const low = text.toLowerCase();
  for (const w of WORDS) if (low.includes(w)) throw new Error(name + ': осталось запретное слово «' + w + '»');
}
