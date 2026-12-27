// 사진 보관함. 사진 그림은 넓은 자리(IndexedDB)에 두고, 기록에는 이름과 날짜와 번호만 적는다. 그래서 사진이 많아도 기록 저장이 막히지 않는다
// 넓은 자리를 못 쓰는 브라우저에서는 예전처럼 기록 안에 24장까지 둔다
const Shots = (() => {
  const MANY = 1000, FEW = 24, mem = new Map(), small = new Map(); let base = null, ok = typeof indexedDB !== 'undefined', busy = null;
  const open = () => base ||= new Promise((yes, no) => { const q = indexedDB.open('betta-photos', 1); q.onupgradeneeded = () => { q.result.createObjectStore('full'); q.result.createObjectStore('small'); }; q.onsuccess = () => { const d = q.result; d.onversionchange = () => { d.close(); base = null; }; d.onclose = () => { base = null; }; yes(d); }; q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); }).catch(e => { base = null; throw e; });
  const tx = async (how, fn) => { const d = await open(); return new Promise((yes, no) => { const t = d.transaction(['full', 'small'], how); let r; t.oncomplete = () => yes(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('사진 자리')); r = fn(t.objectStore('full'), t.objectStore('small')); }); };
  const blobOf = src => { const [h, b] = src.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: h.slice(5, h.indexOf(';')) }); };
  const textOf = b => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
  const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), S = () => Core.S;
  async function thumb(src) { const i = new Image(); i.src = src; await i.decode(); const w = 220, h = Math.round(w * i.height / i.width), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); const t = c.toDataURL('image/webp', .8); return t.startsWith('data:image/webp') ? t : c.toDataURL('image/jpeg', .8); }
  // 넣고 나서 다시 읽어 크기까지 맞아야 넣은 것으로 친다
  async function store(id, src) {
    const b = blobOf(src); let t = src; try { t = await thumb(src); } catch (e) {} await tx('readwrite', (f, s) => { f.put(b, id); return s.put(t, id); });
    const back = await tx('readonly', f => f.get(id)); if (!back || back.size !== b.size) throw new Error('사진 확인'); small.set(id, t);
  }
  const loose = () => S().photos.filter(x => x.src).length, room = () => ok ? S().photos.length < MANY : loose() < FEW;
  // 새 사진. 바로 보이고, 자리에 다 들어간 다음 기록에 적는다. 넓은 자리가 안 되면 기록 안에 둔다
  function add(src, name) {
    const s = S(); if (!room()) return null; const x = ok ? { id: newId(), name, day: s.day } : { src, name, day: s.day }; s.photos.unshift(x);
    const out = () => { s.photos = s.photos.filter(y => y !== x); toast('저장 공간이 부족해서 사진을 넣지 못했어요'); };
    const inside = () => { delete x.id; x.src = src; if (loose() > FEW) return out(); Core.save(); if (Core.failed) { out(); Core.save(); } };
    if (!ok) { inside(); return s.photos.includes(x) ? x : null; }
    mem.set(x.id, src); const id = x.id; store(id, src).then(() => { if (S() === s) Core.save(); setTimeout(() => mem.delete(id), 60000); }, () => { mem.delete(id); if (S() === s) inside(); }); return x;
  }
  async function full(x) { if (x.src) return x.src; if (mem.has(x.id)) return mem.get(x.id); try { const b = await tx('readonly', f => f.get(x.id)); return b ? await textOf(b) : null; } catch (e) { return null; } }
  async function mini(x) { if (x.src) return x.src; if (small.has(x.id)) return small.get(x.id); if (mem.has(x.id)) return mem.get(x.id); try { const t = await tx('readonly', (f, s) => s.get(x.id)); if (t) small.set(x.id, t); return t || null; } catch (e) { return null; } }
  // 예전에 기록 안에 넣어 둔 사진을 옮긴다. 옮긴 것을 확인한 사진만 기록에서 그림을 뺀다. 하나라도 안 되면 그 사진은 있던 자리에 그대로 둔다
  function adopt() {
    return busy ||= (async () => {
      const s = S(); if (!s || !ok) return 0; let n = 0;
      for (const x of s.photos.filter(x => x.src)) { if (S() !== s) break; const id = newId(), src = x.src; try { await store(id, src); } catch (e) { break; } if (S() !== s) break; if (!s.photos.includes(x)) continue; x.id = id; delete x.src; n++; await new Promise(r => setTimeout(r, 30)); }
      if (n && S() === s && Core.mine) Core.save(); return n;
    })().finally(() => { busy = null; });
  }
  // 어느 칸의 기록과 보관본에도 없는 사진만 치운다. 찍은 지 이틀이 안 된 것은 두고, 기록을 하나라도 못 읽으면 아무것도 치우지 않는다
  async function sweep() {
    if (!ok || !Core.mine) return 0; let all = JSON.stringify(S().photos); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('betta-save-')) all += localStorage.getItem(k); } } catch (e) { return 0; }
    const ids = await tx('readonly', f => f.getAllKeys()), gone = ids.filter(id => !all.includes(id) && Date.now() - parseInt(id.slice(1, -6), 36) > 1728e5); if (gone.length) await tx('readwrite', (f, s) => { let r; for (const id of gone) { f.delete(id); r = s.delete(id); } return r; }); return gone.length;
  }
  // 불러온 코드에는 사진 그림이 없다. 이 기기에 없는 사진은 목록에서 뺀다
  async function trim() { const s = S(); if (!ok) return 0; let ids; try { ids = new Set(await tx('readonly', f => f.getAllKeys())); } catch (e) { return 0; } if (S() !== s) return 0; const n = s.photos.length; s.photos = s.photos.filter(x => x.src || ids.has(x.id) || mem.has(x.id)); if (s.photos.length < n) Core.save(); return n - s.photos.length; }
  // 기록과 사진을 파일 하나로. 앱이나 다른 폰으로 옮길 때 쓴다
  async function pack() { const s = S(), part = ['{"betta":1,"save":', JSON.stringify(s), ',"shots":{']; let first = true; for (const x of s.photos) if (x.id) { const src = await full(x); if (src) { part.push((first ? '' : ',') + JSON.stringify(x.id) + ':' + JSON.stringify(src)); first = false; } } part.push('}}'); return new Blob(part, { type: 'text/plain' }); }
  async function unpack(file) {
    let o; try { o = JSON.parse(await file.text()); } catch (e) { return -1; } if (!o || !o.save || !Array.isArray(o.save.fish) || !Array.isArray(o.save.photos)) return -1; let miss = 0;
    const src = o.shots || {}; for (const x of o.save.photos) if (x.id && !x.src) { const v = src[x.id]; if (typeof v !== 'string' || !/^data:image\/(webp|jpeg|png);base64,/.test(v)) continue; const id = newId(); try { await store(id, v); x.id = id; } catch (e) { miss++; } }
    return Core.importText(JSON.stringify(o.save)) ? miss : -1;
  }
  async function wake() { try { await open(); } catch (e) { ok = false; return; } await adopt(); try { await sweep(); } catch (e) {} }
  return { add, full, mini, adopt, sweep, trim, pack, unpack, wake, room, get wide() { return ok; }, get most() { return ok ? MANY : FEW; } };
})();
