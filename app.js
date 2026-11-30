(() => {
'use strict';
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const LS = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Paket adı / URL güvenlik denetimi: updater'a gelen aday veri shell'e sızmasın
const SAFE_PKG = /^[A-Za-z0-9][A-Za-z0-9+._:\/@ -]*$/, SAFE_URL = /^https:\/\/[^\s'"`$\\]+$/;

const S = { db: null, status: null, plat: LS.get('sg-plat', 'win'), cat: 'all', q: '', sel: new Set(), limit: 60, mgr: 'winget' };

/* ---------- Tema ---------- */
let tt;
function setTheme(t, animate) {
  const h = document.documentElement;
  if (animate && !reduced()) { h.classList.add('theme-anim'); void h.offsetWidth; clearTimeout(tt); tt = setTimeout(() => h.classList.remove('theme-anim'), 420); }
  h.setAttribute('data-theme', t); LS.set('sg-theme', t);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'light' ? '#eceef2' : '#17191c';
}
const toggleTheme = () => setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);

/* ---------- Veri ---------- */
const P = () => S.db.platforms[S.plat];
const entry = a => a.platforms[S.plat];
const usable = a => a.status !== 'inactive' && entry(a) && entry(a).supported && entry(a).status !== 'inactive';
const byPlat = () => S.db.apps.filter(usable);
function matches(a) { if (!S.q) return true; const c = (a._hq ||= {}); return (c[S.plat] ??= (a.name + ' ' + a.description + ' ' + (entry(a)?.package_name || '')).toLowerCase()).includes(S.q); }
const visibleList = () => byPlat().filter(a => matches(a) && (S.cat === 'all' || a.category === S.cat));

function cmdOf(a) {
  const e = entry(a); if (!e) return null;
  if (S.plat === 'win' && S.mgr === 'choco') { const alt = (e.alternatives || []).find(x => x.package_manager === 'choco'); if (alt) return alt.silent_install; }
  if (e.package_name && !SAFE_PKG.test(e.package_name)) return null;
  if (e.package_manager === 'appimage' && !SAFE_URL.test(e.download_url || '')) return null;
  return e.silent_install || null;
}
const linkBad = a => S.status?.apps?.[a.id]?.[S.plat]?.link_ok === false;

/* ---------- Platform / kategori çubukları ---------- */
function drawPlats() {
  const box = $('#plats'); box.textContent = '';
  const counts = {}; S.db.apps.forEach(a => { if (a.status === 'inactive') return; for (const k in a.platforms) if (a.platforms[k].supported) counts[k] = (counts[k] || 0) + 1; });
  [['os', 'İşletim sistemleri'], ['format', 'Formatlar']].forEach(([kind, label]) => {
    box.append(el('div', 'grp', label));
    Object.entries(S.db.platforms).filter(([, v]) => v.kind === kind).forEach(([k, v]) => {
      const b = el('button', 'chip' + (k === S.plat ? ' on' : '')); b.dataset.p = k; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === S.plat);
      const dot = el('i'); dot.style.background = v.color; b.append(dot, v.name, el('small', '', counts[k] || 0)); box.append(b);
    });
  });
}
function drawCats() {
  const box = $('#cats'); box.textContent = '';
  const base = byPlat().filter(matches), c = {}; base.forEach(a => c[a.category] = (c[a.category] || 0) + 1);
  const mk = (k, name, n, color) => { const b = el('button', 'chip' + (S.cat === k ? ' on' : '')); b.dataset.c = k; if (color) { const d = el('i'); d.style.background = color; b.append(d); } b.append(name, el('small', '', n)); if (!n && k !== 'all') b.disabled = true; box.append(b); };
  mk('all', 'Tümü', base.length);
  Object.entries(S.db.categories).forEach(([k, v]) => { if (c[k] || S.cat === k) mk(k, v.name, c[k] || 0, v.color); });
  if (S.cat !== 'all' && !c[S.cat]) S.cat = 'all';
}

/* ---------- Kartlar ---------- */
function card(a) {
  const e = entry(a), d = el('div', 'app' + (S.sel.has(a.id) ? ' on' : '')); d.dataset.id = a.id; d.tabIndex = 0; d.setAttribute('role', 'checkbox'); d.setAttribute('aria-checked', S.sel.has(a.id));
  const ic = el('div', 'ic', a.name[0].toUpperCase()); ic.style.background = a.color || '#64748b';
  const bd = el('div', 'bd'), nm = el('div', 'nm', a.name);
  if (e.verified === false) { const t = el('span', 'tag', 'doğrulanmadı'); t.title = 'Paket adı henüz updater tarafından doğrulanmadı'; nm.append(t); }
  if (linkBad(a)) { const t = el('span', 'tag bad', 'bağlantı?'); t.title = 'Son kontrolde indirme bağlantısı yanıt vermedi'; nm.append(t); }
  if (a.status === 'needs_review') nm.append(el('span', 'tag', 'inceleniyor'));
  bd.append(nm, el('div', 'ds', a.description || ''), el('div', 'pk', e.package_name || e.package_manager || ''));
  const go = el('a', 'go', '↗'); go.href = SAFE_URL.test(e.download_url || '') ? e.download_url : a.homepage; go.target = '_blank'; go.rel = 'noopener noreferrer'; go.title = 'İndirme sayfası';
  d.append(ic, bd, go); return d;
}
function render() {
  drawCats();
  const main = $('#main'); main.textContent = '';
  const list = visibleList();
  if (!list.length) { main.append(el('div', 'empty', 'Bu platformda eşleşen uygulama yok.')); paint(); return; }
  const frag = document.createDocumentFragment();
  if (S.cat === 'all' && !S.q) {            // kategori bölümleri: ilk 8 + "tümü"
    Object.entries(S.db.categories).forEach(([k, v]) => {
      const items = list.filter(a => a.category === k); if (!items.length) return;
      const sec = el('div', 'sec'), h = el('h2'); const i = el('i'); i.style.background = v.color; h.append(i, v.name + ' · ' + items.length); sec.append(h);
      if (items.length > 8) { const m = el('button', 'more', 'Tümü →'); m.dataset.c = k; sec.append(m); }
      const g = el('div', 'grid'); items.slice(0, 8).forEach(a => g.append(card(a))); frag.append(sec, g);
    });
  } else {                                   // düz liste + sayfalama
    const g = el('div', 'grid'); list.slice(0, S.limit).forEach(a => g.append(card(a))); frag.append(g);
    if (list.length > S.limit) { const m = el('button', 'btn', `Daha fazla göster (${list.length - S.limit})`); m.id = 'loadmore'; m.style.margin = '14px auto'; m.style.display = 'block'; frag.append(m); }
  }
  main.append(frag); paint();
}

/* ---------- Seçim paneli ---------- */
function toggle(id) { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); paint(); }
function selApps() { const m = new Map(S.db.apps.map(a => [a.id, a])); return [...S.sel].map(i => m.get(i)).filter(a => a && usable(a)); }
function paint() {
  document.querySelectorAll('#main .app').forEach(d => { const on = S.sel.has(d.dataset.id); d.classList.toggle('on', on); d.setAttribute('aria-checked', on); });
  const apps = selApps(), ul = $('#sel'); ul.textContent = ''; $('#cnt').textContent = apps.length;
  apps.forEach(a => { const li = el('li'), b = el('button', '', '×'); b.dataset.rm = a.id; b.setAttribute('aria-label', a.name + ' kaldır'); li.append(el('span', '', a.name), b); ul.append(li); });
  const p = P(); $('#ptitle').textContent = p.name + ' · komut'; $('#pnote').textContent = p.note || '';
  const lines = apps.map(cmdOf).filter(Boolean); $('#cmd').textContent = lines.length ? lines.join('\n') : '# Soldan / kartlardan uygulama seç';
  const m = $('#mgr'), win = S.plat === 'win'; m.hidden = !win; if (win && !m.firstChild) ['winget', 'choco'].forEach(k => { const b = el('button', 'btn' + (k === S.mgr ? ' on' : ''), k === 'winget' ? 'Winget' : 'Chocolatey'); b.dataset.m = k; m.append(b); });
  m.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === S.mgr));
}
function scriptText(apps) {
  const win = S.plat === 'win', L = apps.map(cmdOf).filter(Boolean);
  return win ? ['@echo off', 'chcp 65001 >nul', 'echo SaltyGet: ' + L.length + ' uygulama kurulacak', ...L, 'pause', ''].join('\r\n')
             : ['#!/bin/sh', '# SaltyGet - ' + P().name, 'set +e', ...L, ''].join('\n');
}
function download(name, text) { const u = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })), a = el('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
async function copy() { const t = $('#cmd').textContent; try { await navigator.clipboard.writeText(t); } catch { const r = document.createRange(); r.selectNodeContents($('#cmd')); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); } const b = $('#copy'); b.textContent = 'Kopyalandı ✓'; setTimeout(() => b.textContent = 'Komutu kopyala', 1400); }

/* ---------- Platform değişimi: uyumsuz uygulamalar listeden kalkar ---------- */
function setPlat(k) {
  if (!S.db.platforms[k]) k = 'win'; S.plat = k; LS.set('sg-plat', k); S.limit = 60;
  S.sel.forEach(id => { const a = S.db.apps.find(x => x.id === id); if (!a || !usable(a)) S.sel.delete(id); });  // yeni platformda desteklenmeyenleri seçimden düş
  drawPlats(); render();
}

/* ---------- Olaylar ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('.go')) return;
  const c = t.closest('.app'); if (c) return toggle(c.dataset.id);
  const p = t.closest('#plats .chip'); if (p) return setPlat(p.dataset.p);
  const k = t.closest('#cats .chip, .more'); if (k) { S.cat = k.dataset.c; S.limit = 60; scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); return render(); }
  const r = t.closest('[data-rm]'); if (r) return toggle(r.dataset.rm);
  const m = t.closest('#mgr button'); if (m) { S.mgr = m.dataset.m; return paint(); }
  if (t.closest('#loadmore')) { S.limit += 60; return render(); }
});
$('#copy').onclick = copy;
$('#clear').onclick = () => { S.sel.clear(); paint(); };
$('#all').onclick = () => { visibleList().forEach(a => S.sel.add(a.id)); paint(); };
$('#script').onclick = () => { const a = selApps(); if (a.length) download(S.plat === 'win' ? 'saltyget-kur.bat' : `saltyget-${S.plat}.sh`, scriptText(a)); };
$('#sites').onclick = () => selApps().slice(0, 15).forEach(a => { const u = entry(a).download_url; if (SAFE_URL.test(u || '')) window.open(u, '_blank', 'noopener'); });
$('#theme').onclick = toggleTheme;
$('#logo').onclick = () => { S.cat = 'all'; $('#q').value = ''; S.q = ''; render(); scrollTo(0, 0); };
let qt; $('#q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim().toLowerCase(); S.limit = 60; render(); }, 120); };
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === '/' && !typing) { e.preventDefault(); $('#q').focus(); }
  else if ((e.key === 't' || e.key === 'T') && !typing && !e.ctrlKey && !e.metaKey) toggleTheme();
  else if ((e.key === ' ' || e.key === 'Enter') && document.activeElement.classList?.contains('app')) { e.preventDefault(); toggle(document.activeElement.dataset.id); }
});
$('#chg').onclick = async () => {
  const dlg = $('#dlg'), c = $('#dc'); $('#dt').textContent = 'Değişiklik günlüğü'; c.textContent = 'Yükleniyor…'; dlg.showModal();
  try { const j = await (await fetch('/data/changelog.json', { cache: 'no-cache' })).json(); const ul = el('ul'); (j.entries || []).slice(-40).reverse().forEach(x => ul.append(el('li', '', `${(x.at || '').slice(0, 10)} · ${x.text}`))); c.textContent = ''; c.append(ul.children.length ? ul : el('p', 'mu', 'Henüz kayıt yok.')); }
  catch { c.textContent = 'Günlük okunamadı.'; }
};
$('#dx').onclick = () => $('#dlg').close();

/* ---------- Başlangıç ---------- */
(async function init() {
  try {
    const [db, st] = await Promise.all([fetch('/data/apps.json', { cache: 'no-cache' }).then(r => r.json()), fetch('/data/status.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => null)]);
    S.db = db; S.status = st;
    if (st?.last_run) { const s = st.summary || {}; $('#stat').textContent = `Son kontrol: ${new Date(st.last_run).toLocaleString('tr-TR')}` + (s.broken ? ` · ${s.broken} bağlantı sorunlu` : ''); }
    if (!db.platforms[S.plat]) S.plat = 'win';
    drawPlats(); render();
  } catch (err) { $('#main').append(el('div', 'empty', 'Veri yüklenemedi: ' + err.message)); }
})();
})();
