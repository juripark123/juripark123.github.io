// 앱 껍데기의 일꾼. files.json(판 번호와 파일마다의 지문)을 보고 바뀐 파일만 받는다.
// 새 판의 코드를 모두 받고 지문까지 맞은 다음에야 갈아탄다. 그래서 옛 코드와 새 코드가 섞이지 않고, 인터넷이 끊기면 앞 판이 그대로 열린다
const BASE = new URL('./', self.location).href, STORE = 'betta-files', MAP = BASE + '__map', CODE = /\.(js|css|html|webmanifest)$/;
let map = null, filling = null;
const key = h => BASE + '__f/' + h;
const store = () => caches.open(STORE);
const typeOf = p => ({ js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', json: 'application/json' })[p.split('.').pop()] || 'text/plain';
async function now() { if (map) return map; const r = await (await store()).match(MAP); return map = r ? await r.json() : null; }
async function latest(ms) {                                        // 지금 올라가 있는 판. 인터넷이 없거나 느리면 null
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(BASE + 'files.json?t=' + Date.now(), { cache: 'no-store', signal: c.signal }); const j = r.ok ? await r.json() : null; return j && j.v && j.files ? j : null; } catch (e) { return null; } finally { clearTimeout(t); }
}
async function pull(path, h) {                                     // 파일 하나를 받아 지문이 맞을 때만 둔다
  const c = await store(), old = await c.match(key(h)); if (old) return old;
  const r = await fetch(BASE + path + '?h=' + h, { cache: 'no-cache' }); if (!r.ok) throw new Error(path + ' ' + r.status);
  const b = await r.arrayBuffer(), d = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, h.length);
  if (d !== h) throw new Error(path + ' 지문이 다름');
  const res = new Response(b, { headers: { 'Content-Type': typeOf(path) + (CODE.test(path) ? '; charset=utf-8' : '') } });
  try { await c.put(key(h), res.clone()); } catch (e) {} return res;
}
async function many(list, n) { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const [p, h] = q.shift(); await pull(p, h); } })); }
async function take(next) {                                        // 새 판으로 갈아타기
  await many(Object.entries(next.files).filter(([p]) => CODE.test(p)), 8);
  const c = await store(), was = await now(); await c.put(MAP, new Response(JSON.stringify(next))); map = next;
  const live = new Set([...Object.values(next.files), ...(was ? Object.values(was.files) : [])].map(key)); live.add(MAP);
  for (const k of await c.keys()) if (!live.has(k.url)) await c.delete(k);
  return next;
}
async function open() {
  const was = await now(), next = await latest(was ? 2500 : 15000);
  if (next && (!was || next.v !== was.v)) { const go = take(next).catch(() => null); if (was) await Promise.race([go, new Promise(r => setTimeout(r, 9000))]); else await go; }
  const m = await now(); if (!m) return fetch(BASE + 'index.html', { cache: 'no-cache' }); return pull('index.html', m.files['index.html']);
}
async function fill() {                                            // 와이파이일 때 남은 그림과 글꼴을 뒤에서 천천히 받아 둔다
  const m = await now(); if (!m) return; const c = await store();
  for (const [p, h] of Object.entries(m.files)) { if (map !== m) return; if (/-wide-/.test(p)) continue;   // PC 넓은 창 그림(17MB)은 폰이 미리 받지 않게, 쓸 때만 받는다
    if (!await c.match(key(h))) { try { await pull(p, h); } catch (e) { return; } await new Promise(r => setTimeout(r, 60)); } }
}
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil((async () => { await self.clients.claim(); if (!await now()) { const n = await latest(15000); if (n) await take(n).catch(() => {}); } })()));
self.addEventListener('message', e => { if (e.data === 'fill' && !filling) e.waitUntil(filling = fill().finally(() => filling = null)); });
self.addEventListener('fetch', e => {
  const r = e.request, u = r.url.split(/[?#]/)[0]; if (r.method !== 'GET' || !u.startsWith(BASE)) return;
  const p = decodeURIComponent(u.slice(BASE.length)); if (p === 'files.json' || p === 'sw.js') return;
  if (r.mode === 'navigate') { if (p === '' || p === 'index.html') e.respondWith(open().catch(() => fetch(r))); return; }
  e.respondWith((async () => { const m = await now(), h = m && m.files[p]; if (!h) return fetch(r); try { return await pull(p, h); } catch (x) { return fetch(r); } })());
});
