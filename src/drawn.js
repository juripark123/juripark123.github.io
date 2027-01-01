// 그려 둔 도감 그림을 폰에 남겨 두고, 다음에 켤 때 다시 그리지 않고 꺼내 쓴다. 베타 한 마리를 그리는 데 폰에서 0.2초쯤 걸려 켤 때마다 여러 번 멈췄다
// 남기는 것은 늘 같은 견본(형질, 카드, 야생 종)뿐. 내 베타는 날마다 모습이 달라질 수 있어 남기지 않는다
// 그리는 코드(FILES)가 한 글자라도 바뀌면 모두 버리고 새로 그린다. 그림 파일만 바꿨다면 ART를 하나 올린다
// 저장 기록(Core.S)과는 따로인 자리(IndexedDB betta-drawn)라 지워져도 다시 그리면 된다. 못 쓰는 곳에서는 예전처럼 그린다
const Drawn = (() => {
  const ART = 1, MOST = 700, FILES = ['lib/genes.js', 'lib/render.js', 'lib/paint.js', 'data/breeds.js', 'src/fishview.js', 'src/see.js', 'src/bookart.js', 'src/drawn.js'];
  let db = null, keys = new Set(), see = null, off = false; const todo = new Map(); let busy = 0;
  const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = r.onabort = () => no(r.error); }), box = (n, w) => db.transaction(n, w ? 'readwrite' : 'readonly').objectStore(n);
  // 묶은 파일에는 원래 파일마다 이름표(/* src/x.js */)가 있다. 그리는 데 쓰는 것만 골라 지문을 낸다
  async function stamp() {
    if (document.readyState === 'loading') await new Promise(ok => document.addEventListener('DOMContentLoaded', ok, { once: true }));   // 뒤에 오는 파일까지 다 적힌 다음에 찾는다
    const S = [...document.querySelectorAll('script[src]')].map(s => s.src).filter(u => u.startsWith(location.origin) && (/\/js\/(look|data|rule|fish|book)\.js/.test(u) || FILES.some(f => u.split('?')[0].endsWith('/' + f)))), part = {};
    await Promise.all(S.map(async u => { const r = await fetch(u, { cache: 'force-cache' }); if (!r.ok) throw new Error(u); const t = await r.text(), own = FILES.find(f => u.split('?')[0].endsWith('/' + f)); if (own) part[own] = t; else for (const x of ('\n;\n' + t).split(/\n;\n\/\* /)) { const i = x.indexOf(' */\n'), n = x.slice(0, i); if (i > 0 && FILES.includes(n)) part[n] = x.slice(i + 4); } }));
    if (!FILES.every(f => part[f])) throw new Error('그리는 파일을 다 찾지 못함'); const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(FILES.map(f => part[f].trim()).join('\n'))); return ART + ':' + [...new Uint8Array(d)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const ready = typeof indexedDB === 'undefined' || typeof createImageBitmap === 'undefined' ? Promise.resolve(off = true) : (async () => {
    const v = await stamp(), r = indexedDB.open('betta-drawn', 1); r.onupgradeneeded = () => { r.result.createObjectStore('pic'); r.result.createObjectStore('meta'); }; db = await ask(r); db.onversionchange = () => { db.close(); off = true; };
    const m = box('meta'), [was, s] = await Promise.all([ask(m.get('v')), ask(m.get('see'))]); if (was !== v) { await ask(box('pic', 1).clear()); const w = box('meta', 1); w.delete('see'); await ask(w.put(v, 'v')); } else { keys = new Set(await ask(box('pic').getAllKeys())); see = s || null; }
  })().catch(e => { off = true; console.warn('그린 그림을 남기지 않아요', e && e.message); });
  const tag = id => `${id}@${Math.min(2, window.devicePixelRatio || 1).toFixed(2)}`, has = id => !off && keys.has(tag(id));
  async function get(id) { try { const b = await ask(box('pic').get(tag(id))); return b ? await createImageBitmap(b) : null; } catch (e) { keys.delete(tag(id)); return null; } }
  // 쉬는 틈에 넷씩 적는다. c는 남이 고치지 않는 그림이어야 한다
  function put(id, c) { const k = tag(id); if (off || keys.has(k) || keys.size >= MOST) return; todo.set(k, c); if (!busy) { busy = 1; ready.then(() => rest(work)); } }
  const rest = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 400);
  async function work() {
    if (!todo.size || off) { busy = 0; todo.clear(); return; } const L = [...todo].slice(0, 4);
    for (const [k, c] of L) { todo.delete(k); try { const b = await new Promise(ok => c.toBlob(ok, 'image/webp', .95)); if (b && b.size > 200) { await ask(box('pic', 1).put(b, k)); keys.add(k); } } catch (e) { off = true; break; } } rest(work);
  }
  // 베타마다 잰 빛깔(see.js). 작은 표라 통째로 둔다
  let late = 0; function saveSee(all) { if (off || late) return; late = setTimeout(() => ready.then(() => { late = 0; if (!off && db) try { box('meta', 1).put(all(), 'see'); } catch (e) {} }), 3000); }
  return { ready, has, get, put, saveSee, get see() { return see; }, get size() { return keys.size; }, get off() { return off; } };
})();
