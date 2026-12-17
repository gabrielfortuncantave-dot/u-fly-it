(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = n => '$' + n.toLocaleString('en-US');

  // menu
  const burger = $('.burger');
  burger && burger.addEventListener('click', () => { const o = document.body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o); });
  $$('.nav>div>button').forEach(b => b.addEventListener('click', () => { const d = b.parentElement, was = d.classList.contains('open'); $$('.nav>div.open').forEach(x => x.classList.remove('open')); d.classList.toggle('open', !was); b.setAttribute('aria-expanded', !was); }));
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) $$('.nav>div.open').forEach(x => x.classList.remove('open')); });

  // reveal
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.rv').forEach((el, i) => { if (!io) return el.classList.add('in'); el.style.transitionDelay = (Number(el.dataset.d) || 0) * 80 + 'ms'; io.observe(el); });

  // lightbox
  const lbs = $$('a.lb');
  if (lbs.length) {
    const box = document.createElement('div'); box.className = 'lbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Photo viewer');
    box.innerHTML = '<button class="x" aria-label="Close">&times;</button><button class="pv" aria-label="Previous photo">&#8592;</button><button class="nx" aria-label="Next photo">&#8594;</button><img alt=""><p></p><div class="ct"></div>';
    document.body.appendChild(box);
    let i = 0; const im = $('img', box), cap = $('p', box), ct = $('.ct', box);
    const show = n => { i = (n + lbs.length) % lbs.length; const a = lbs[i]; im.src = a.href; cap.textContent = a.dataset.cap || ''; ct.textContent = (i + 1) + ' / ' + lbs.length; };
    const close = () => { box.classList.remove('on'); im.removeAttribute('src'); };
    lbs.forEach((a, n) => a.addEventListener('click', e => { e.preventDefault(); show(n); box.classList.add('on'); }));
    $('.x', box).onclick = close; $('.pv', box).onclick = () => show(i - 1); $('.nx', box).onclick = () => show(i + 1);
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => { if (!box.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }

  // videos: click to play
  $$('.vid[data-yt]').forEach(v => v.addEventListener('click', () => { if ($('iframe', v)) return; const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.yt + '?autoplay=1&rel=0'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = v.textContent.trim(); v.appendChild(f); }));

  // store search on product pages
  const prods = $$('.prose .product');
  if (prods.length >= 5) {
    const bar = document.createElement('div'); bar.className = 'shopbar';
    bar.innerHTML = '<input type="search" placeholder="Search ' + prods.length + ' items on this page" aria-label="Search items on this page"><span></span>';
    prods[0].parentNode.insertBefore(bar, prods[0]);
    const inp = $('input', bar), out = $('span', bar);
    inp.addEventListener('input', () => { const q = inp.value.trim().toLowerCase(); let n = 0; prods.forEach(p => { const ok = !q || p.textContent.toLowerCase().includes(q); p.style.display = ok ? '' : 'none'; n += ok; }); out.textContent = q ? n + ' of ' + prods.length + ' items' : ''; });
  }
  // long listing pages: search rows
  const rows = $$('.prose .row.r-tag, .prose .row.r-media');
  if (!prods.length && rows.length >= 25) {
    const bar = document.createElement('div'); bar.className = 'shopbar';
    bar.innerHTML = '<input type="search" placeholder="Search ' + rows.length + ' listings, for example Challenger or Rotax 582" aria-label="Search listings"><span></span>';
    rows[0].parentNode.insertBefore(bar, rows[0]);
    const inp = $('input', bar), out = $('span', bar);
    inp.addEventListener('input', () => { const q = inp.value.trim().toLowerCase(); let n = 0; rows.forEach(p => { const ok = !q || p.textContent.toLowerCase().includes(q); p.style.display = ok ? '' : 'none'; n += ok; }); out.textContent = q ? n + ' of ' + rows.length : ''; });
  }
  // store hub filter
  const hubIn = $('#hub-search');
  if (hubIn) hubIn.addEventListener('input', () => { const q = hubIn.value.trim().toLowerCase(); let n = 0; $$('[data-cat]').forEach(c => { const ok = !q || c.dataset.cat.includes(q); c.style.display = ok ? '' : 'none'; n += ok; }); $('#hub-count').textContent = q ? n + ' matching categories' : ''; });

  // mailto forms
  $$('form[data-mail]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const d = new FormData(f); const lines = [];
    for (const [k, v] of d.entries()) if (v && k !== 'subject') lines.push(k + ': ' + v);
    location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent(d.get('subject') || f.dataset.subject || 'Website enquiry') + '&body=' + encodeURIComponent(lines.join('\n'));
    const ok = $('.sent', f); if (ok) ok.hidden = false;
  }));

  // Aerolite configurator
  const cfgEl = $('#cfg'), dataEl = $('#cfg-data');
  if (cfgEl && dataEl) {
    const D = JSON.parse(dataEl.textContent); const form = $('form', cfgEl), list = $('#sum-list'), tot = $('#sum-total'), warn = $('#sum-warn');
    const all = [...D.engines, ...D.layouts, ...D.assembly, ...D.instruments, ...D.gear, ...D.options, ...D.props];
    const byId = Object.fromEntries(all.map(o => [o.id, o]));
    const calc = () => {
      const picked = $$('input:checked', form).map(i => byId[i.value]).filter(Boolean);
      const eng = picked.find(p => D.engines.includes(p));
      // prop restrictions
      $$('[data-not]', form).forEach(l => { const off = eng && l.dataset.not.split(',').includes(eng.id); l.classList.toggle('off', !!off); const inp = $('input', l); if (off && inp.checked) { inp.checked = false; const first = form.querySelector('input[name="' + inp.name + '"]'); if (first) first.checked = true; } });
      const pk = $$('input:checked', form).map(i => byId[i.value]).filter(Boolean);
      let sum = D.base.price; let html = '<li><span>' + D.base.name + '</span><span>' + money(D.base.price) + '</span></li>';
      pk.forEach(p => { sum += p.price || 0; html += '<li><span>' + p.name + '</span><span>' + (p.quote ? 'Quote' : p.price ? money(p.price) : 'Included') + '</span></li>'; });
      list.innerHTML = html; tot.textContent = money(sum);
      const heavy = pk.some(p => p.heavy); warn.style.display = heavy || pk.some(p => p.quote) ? 'block' : 'none';
      warn.textContent = pk.some(p => p.quote) ? 'Electric propulsion is priced on request, so it is not in this total.' : 'Some engines and options can take the empty weight above the Part 103 limit. Ask the factory about your exact build.';
      const body = ['Hello, I would like a quote for this Aerolite 103 build:', '', D.base.name + ': ' + money(D.base.price), ...pk.map(p => p.name + ': ' + (p.quote ? 'quote please' : p.price ? money(p.price) : 'included')), '', 'Estimated total from the published price list: ' + money(sum), '', 'Sail colors I am thinking of: ', 'My name: ', 'My phone: ', 'Where I am located: '];
      $('#sum-mail').href = 'mailto:aerolite@uflyit.com?subject=' + encodeURIComponent('Aerolite 103 build quote') + '&body=' + encodeURIComponent(body.join('\n'));
    };
    form.addEventListener('change', calc); calc();
    $('#sum-print') && $('#sum-print').addEventListener('click', () => window.print());
  }

  // ---------- tabs instead of long scrolling
  const OFF = 'pg-off', mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const revealers = [];
  const offTop = () => { const h = $('.hdr'), sn = $('.subnav:not(.sectabs)'); return (h ? h.offsetHeight + 5 : 0) + (sn ? sn.offsetHeight : 0); };
  const settle = bar => { const top = bar.getBoundingClientRect().top, lim = offTop(); if (top < lim - 2 || top > innerHeight * .55) scrollTo({ top: Math.max(0, top + scrollY - lim - 12), behavior: 'instant' }); };
  const short = (t, n = 30) => { t = t.replace(/\s+/g, ' ').trim().replace(/[:.]+$/, ''); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };

  // configurator: one step per tab
  if (cfgEl) {
    const form = $('form', cfgEl), sets = $$('fieldset', form);
    if (sets.length > 2) {
      const names = sets.map(f => $('legend', f).lastChild.textContent.trim());
      const bar = mk('div', 'tabs steps'); bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Build steps');
      const nav = mk('div', 'pgnav'); nav.innerHTML = '<button type="button" class="pv"></button><span class="ct"></span><button type="button" class="nx"></button>';
      let cur = 0;
      const go = (i, scroll) => { cur = i; sets.forEach((f, n) => f.classList.toggle(OFF, n !== i)); btns.forEach((b, n) => b.setAttribute('aria-selected', n === i)); const pv = $('.pv', nav), nx = $('.nx', nav); pv.style.visibility = i ? '' : 'hidden'; pv.textContent = i ? '← ' + names[i - 1] : ''; nx.style.visibility = i < sets.length - 1 ? '' : 'hidden'; nx.textContent = i < sets.length - 1 ? 'Next: ' + names[i + 1] + ' →' : ''; $('.ct', nav).textContent = 'Step ' + (i + 1) + ' of ' + sets.length; if (scroll) settle(bar); };
      const btns = names.map((n, i) => { const b = mk('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.innerHTML = '<i>' + (i + 1) + '</i>' + n; b.onclick = () => go(i, false); bar.appendChild(b); return b; });
      form.insertBefore(bar, sets[0]); form.appendChild(nav);
      $('.pv', nav).onclick = () => go(cur - 1, true); $('.nx', nav).onclick = () => go(cur + 1, true);
      go(0, false);
    }
  }

  // long content: split into pages shown as tabs
  const NOEXP = '.smap,.product,.card,.vid,.cfg,.split,.quote,.award,.tabs,.pgnav,.form,.dealer,.row.r-tag,.row.r-media,form,table,figure,blockquote,a,p,label';
  const hasText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 1);
  function paginate(root) {
    let rootW = 1, T = Math.min(1300, Math.max(760, innerHeight * 1.1)) * (root.parentElement.matches('.sec') ? 1.6 : 1);
    const area = el => { const r = el.getBoundingClientRect(); return r.height * Math.min(1, r.width / rootW); };
    const blockish = c => c.children.length >= 1 && [...c.children].every(x => x.tagName === 'BR' || !x.getBoundingClientRect().height || !getComputedStyle(x).display.startsWith('inline'));
    const wrapText = c => [...c.childNodes].forEach(n => { if (n.nodeType === 3 && n.nodeValue.trim().length > 1) { const sp = mk('span', 'tx'); n.replaceWith(sp); sp.appendChild(n); } });
    const units = [], conts = [];
    const canExpand = c => { if (!/^(DIV|SECTION|ARTICLE|UL|OL|CENTER)$/.test(c.tagName) || c.matches(NOEXP) || hasText(c)) return false; const k = [...c.children].filter(x => x.getBoundingClientRect().height > 0); if (!k.length) return false; return new Set(k.map(x => Math.round(x.getBoundingClientRect().top))).size >= Math.min(3, k.length); };
    const isSec = root.parentElement.matches('.sec'), head = isSec && root.firstElementChild && root.firstElementChild.querySelector('h2') && root.firstElementChild.getBoundingClientRect().height < 420 ? root.firstElementChild : (isSec && root.firstElementChild && root.firstElementChild.matches('.eyebrow') ? root.firstElementChild : null);
    const walk = el => { for (const c of [...el.children]) {
      if (c === head || (head && head.matches('.eyebrow') && el === root && /^H2$/.test(c.tagName)) || (isSec && el === root && c.matches('.intro'))) continue;
      if (c.matches('script,style,.tabs,.pgnav,.shopbar,.note')) continue;
      if (c.getBoundingClientRect().height > T * .7) {
        if (/^(DIV|SECTION|ARTICLE|CENTER)$/.test(c.tagName) && !c.matches(NOEXP) && hasText(c) && blockish(c)) wrapText(c);
        const tb = c.matches('.tblwrap') ? $('table', c) : null;
        if (tb && tb.rows.length >= 8) { conts.push(c); [...tb.rows].slice(1).forEach(r => units.push(r)); continue; }
        if (canExpand(c)) { conts.push(c); walk(c); continue; }
      }
      units.push(c);
    } };
    walk(root);
    rootW = Math.max(1, ...units.map(u => u.getBoundingClientRect().width));
    const total = units.reduce((a, u) => a + area(u), 0);
    if (units.length < 2 || total < T * 1.3) return;
    T = Math.max(T, total / 40);
    const headOf = u => { if (u.matches('.cfg')) return 'Build and price'; if (/^H[2-5]$/.test(u.tagName)) return short(u.textContent); const t = u.textContent.replace(/\s+/g, ' ').trim(); if (u.tagName !== 'TR' && t.length > 2 && t.length <= 44 && !u.querySelector('img,form,a.lb')) { const b = u.querySelector('strong,b'); if (b && b.textContent.replace(/\s+/g, ' ').trim() === t) return short(t); } return ''; };
    const linkOnly = u => { const a = u.querySelector('a[href^="#"]'); const t = u.textContent.replace(/\s+/g, ' ').trim(); return !!a && t.length <= 140 && a.textContent.replace(/\s+/g, ' ').trim().length >= t.length - 2; };
    const sized = units.filter(u => area(u)); const stick = new Set(sized.filter((u, i) => linkOnly(u) || (headOf(u) && !/^H[2-5]$/.test(u.tagName) && sized[i + 1] && linkOnly(sized[i + 1]) && i > 0 && linkOnly(sized[i - 1]))));
    const pages = [[]]; let acc = 0, pend = [], last = null;
    for (const u of units) {
      const a = area(u); if (!a) { pend.push(u); continue; }
      const h = headOf(u), r = u.getBoundingClientRect(), sameLine = last && Math.abs(r.top - last.top) < 3 && r.left > last.left;
      if (acc > 0 && !sameLine && !(stick.has(u) && acc < T * 2.2) && (acc + a > T * 1.12 || (h && acc > T * (/^H[2-5]$/.test(u.tagName) ? .45 : .8)))) { pages.push([]); acc = 0; }
      pages[pages.length - 1].push(...pend, u); pend = []; acc += a; last = r;
    }
    pages[pages.length - 1].push(...pend);
    for (let i = 0; i < pages.length - 1; i++) while (pages[i].length > 1 && headOf(pages[i][pages[i].length - 1])) pages[i + 1].unshift(pages[i].pop());
    const size = p => p.reduce((a, u) => a + area(u), 0);
    if (pages.length > 1 && size(pages[pages.length - 1]) < T * .25) pages[pages.length - 2].push(...pages.pop());
    if (pages.length < 2) return;
    // labels
    const realHead = u => { if (u.matches('.cfg')) return 'Build and price'; if (!/^H[2-5]$/.test(u.tagName) || u.querySelector('a')) return ''; const t = short(u.textContent); return /^click|^\W*[\d(]/i.test(t) || t.length < 3 ? '' : t; };
    let labs = pages.map(p => { for (const u of p.filter(x => area(x)).slice(0, 2)) { const h = realHead(u); if (h) return h; } return ''; });
    const own = labs.filter(Boolean).length; let named = own >= 2 && own >= pages.length / 3 && pages.length <= 9;
    if (named) { let last = '', n = 1; labs = labs.map((l, i) => { if (l) { last = l; n = 1; return l; } if (!last) { last = document.body.dataset.page === 'store' ? 'Categories' : 'Overview'; return last; } n++; return last + ' (' + n + ')'; }); }
    const contPages = new Map(conts.map(c => [c, new Set()]));
    pages.forEach((p, i) => p.forEach(u => { for (let e = u.parentElement; e && e !== root; e = e.parentElement) if (contPages.has(e)) contPages.get(e).add(i); }));
    const topOf = u => { let e = u; while (e.parentElement !== root) e = e.parentElement; return e; };
    const bar = mk('div', 'tabs' + (named ? '' : ' nums')); bar.setAttribute('role', 'tablist');
    const nav = mk('div', 'pgnav'); nav.innerHTML = '<button type="button" class="pv">← Previous</button><span class="ct"></span><button type="button" class="nx">Next →</button>';
    let cur = 0, btns = [], sel = null;
    const show = (i, scroll) => {
      const all = i === -1; if (!all) cur = i;
      pages.forEach((p, n) => p.forEach(u => u.classList.toggle(OFF, !all && n !== i)));
      contPages.forEach((set, c) => c.classList.toggle(OFF, !all && !set.has(i)));
      btns.forEach((b, n) => b.setAttribute('aria-selected', all ? n === pages.length : n === i));
      if (sel) sel.value = all ? 'all' : String(i);
      nav.classList.toggle(OFF, all);
      const pv = $('.pv', nav), nx = $('.nx', nav);
      if (!all) { pv.style.visibility = i ? '' : 'hidden'; nx.style.visibility = i < pages.length - 1 ? '' : 'hidden'; if (named) { pv.textContent = i ? '← ' + labs[i - 1] : ''; nx.textContent = i < pages.length - 1 ? 'Next: ' + labs[i + 1] + ' →' : ''; } $('.ct', nav).textContent = (named ? 'Tab ' : 'Page ') + (i + 1) + ' of ' + pages.length; }
      if (scroll) settle(bar);
    };
    if (!named) { const tl = mk('span', 'tl'); tl.textContent = 'Page'; bar.appendChild(tl); }
    if (pages.length > 12) {
      sel = mk('select'); sel.setAttribute('aria-label', 'Choose a page');
      sel.innerHTML = pages.map((p, i) => '<option value="' + i + '">' + (i + 1) + ' of ' + pages.length + '</option>').join('') + '<option value="all">Show everything</option>';
      sel.onchange = () => show(sel.value === 'all' ? -1 : Number(sel.value), false); bar.appendChild(sel);
      const b1 = mk('button'), b2 = mk('button'); b1.type = b2.type = 'button'; b1.textContent = '←'; b2.textContent = '→'; b1.setAttribute('aria-label', 'Previous page'); b2.setAttribute('aria-label', 'Next page');
      b1.onclick = () => show(Math.max(0, cur - 1), false); b2.onclick = () => show(Math.min(pages.length - 1, cur + 1), false); bar.appendChild(b1); bar.appendChild(b2);
    } else {
      btns = [...labs.map((l, i) => named ? l : String(i + 1)), 'All'].map((l, i) => { const b = mk('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = l; if (i === pages.length) { b.className = 'all'; b.title = 'Show everything on one page'; } b.onclick = () => show(i === pages.length ? -1 : i, false); bar.appendChild(b); return b; });
    }
    const first = topOf(pages[0][0]); root.insertBefore(bar, first);
    const lastU = pages[pages.length - 1]; topOf(lastU[lastU.length - 1]).after(nav);
    $('.pv', nav).onclick = () => show(cur - 1, true); $('.nx', nav).onclick = () => show(cur + 1, true);
    root.addEventListener('input', e => { if (e.target.matches('input[type=search]')) show(e.target.value.trim() ? -1 : cur, false); });
    revealers.push(el => { const n = pages.findIndex(p => p.some(u => u.contains(el))); if (n < 0) return; const hidden = pages[n].some(u => u.classList.contains(OFF)); if (hidden) show(n, false); });
    show(0, false);
  }
  // runs of photo-only blocks become a grid
  const photoOnly = el => el.nodeType === 1 && !el.matches('.row,.product,.gal,table,form') && !!el.querySelector('a.lb') && !el.querySelector('form,table,.row') && el.textContent.replace(/\s+/g, ' ').trim().length <= 70;
  $$('.prose, .prose div').filter(c => !c.closest('.row,.product,table')).forEach(c => { let run = []; const flush = () => { if (run.length >= 3) { const g = mk('div', 'gal'); run[0].before(g); run.forEach(x => g.appendChild(x)); } run = []; }; [...c.children].forEach(x => photoOnly(x) ? run.push(x) : flush()); flush(); });
  $$('main > .article > .wrap, main > .sec > .wrap').forEach(paginate);

  // pages made of big sections: one section per tab
  const SHORT = { 'Awards for excellence': 'Awards', 'In their words': 'Reviews', 'Watch': 'Videos', 'Visit the hangar': 'Visit us', 'The Aerolite 103': 'Aerolite 103', 'Parts store': 'Store', 'Why pilots choose it': 'Why choose it', 'Standard equipment': 'Equipment', 'Do I need a license?': 'License', 'Everything about the Aerolite': 'Go deeper', 'Who we work with': 'Partners', 'How builder assistance works': 'How it works', 'Challenger library': 'Library', 'Quicksilver library': 'Library', 'Talk to us': 'Contact', 'Getting here': 'Directions', 'Grand Champion LSA, Sun-N-Fun 2007': 'Our award', 'Best Type, Ultralight Kit, Sun-N-Fun 2007': 'Our award' };
  const main = $('main'), secs = $$('main > section.sec'), hero = $('main > .hero');
  if (secs.length + (hero ? 1 : 0) >= 2) {
    const panels = secs.map(s => [s]); const labs = secs.map(s => { const e = $('.eyebrow', s), h = $(':scope > .wrap > h2, :scope > .wrap > div > h2', s), h1 = $('h1'); const t = s.dataset.tab || (e && e.textContent.trim()) || (h && h.textContent.trim()) || (h1 && h1.textContent.trim()) || 'More'; return SHORT[t] || short(t, 24); });
    if (hero) { panels.unshift([hero, ...$$('main > .facts')]); labs.unshift('Home'); }
    const slugs = labs.map(l => 'tab-' + l.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
    document.body.classList.add('tabbed');
    const bar = mk('div', hero ? 'subnav sectabs' : 'tabsrow'); const inner = mk('div', hero ? 'wrap' : 'wrap'); const tl = mk('div', hero ? '' : 'tabs sect'); tl.setAttribute('role', 'tablist'); tl.setAttribute('aria-label', 'Sections of this page');
    if (hero) { bar.appendChild(tl); tl.className = 'wrap'; } else { inner.appendChild(tl); bar.appendChild(inner); }
    const nav = mk('div', 'tabsrow bottom'); nav.innerHTML = '<div class="wrap"><div class="pgnav"><button type="button" class="pv"></button><span class="ct"></span><button type="button" class="nx"></button></div></div>';
    let cur = 0;
    const show = (i, scroll, push) => {
      cur = i; panels.forEach((p, n) => p.forEach(el => el.classList.toggle(OFF, n !== i)));
      btns.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.classList.toggle('on', n === i); });
      const pv = $('.pv', nav), nx = $('.nx', nav); pv.style.visibility = i ? '' : 'hidden'; pv.textContent = i ? '← ' + labs[i - 1] : ''; nx.style.visibility = i < panels.length - 1 ? '' : 'hidden'; nx.textContent = i < panels.length - 1 ? 'Next: ' + labs[i + 1] + ' →' : ''; $('.ct', nav).textContent = (i + 1) + ' / ' + panels.length;
      const b = btns[i], sc = b.parentElement; if (sc.scrollWidth > sc.clientWidth) sc.scrollTo({ left: b.offsetLeft - sc.clientWidth / 2 + b.offsetWidth / 2, behavior: 'instant' });
      if (push) history.replaceState(null, '', i ? '#' + slugs[i] : location.pathname + location.search);
      if (scroll) { if (hero) scrollTo({ top: 0, behavior: 'instant' }); else settle(bar); }
    };
    const btns = labs.map((l, i) => { const b = mk('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = l; b.onclick = () => show(i, !!hero || false, true); tl.appendChild(b); return b; });
    if (hero) main.insertBefore(bar, main.firstChild); else main.insertBefore(bar, secs[0]);
    secs[secs.length - 1].after(nav);
    $('.pv', nav).onclick = () => show(cur - 1, true, true); $('.nx', nav).onclick = () => show(cur + 1, true, true);
    revealers.push(el => { const n = panels.findIndex(p => p.some(x => x.contains(el))); if (n >= 0 && n !== cur) show(n, false, false); });
    const start = slugs.indexOf(location.hash.slice(1)); show(start > 0 ? start : 0, false, false);
    addEventListener('hashchange', () => { const n = slugs.indexOf(location.hash.slice(1)); if (n >= 0 && n !== cur) show(n, true, false); });
  }
  // links to a spot inside a hidden tab
  const toHash = () => { let id = location.hash.slice(1); if (!id || id.startsWith('tab-')) return; try { id = decodeURIComponent(id); } catch (e) {} const el = document.getElementById(id) || document.getElementsByName(id)[0]; if (!el) return; revealers.forEach(f => f(el)); el.scrollIntoView({ block: 'start' }); };
  addEventListener('hashchange', toHash); if (location.hash) setTimeout(toHash, 60);
  document.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (a && a.pathname === location.pathname && a.hash) setTimeout(toHash, 30); });

  // header shadow
  const hdr = $('.hdr'); if (hdr) addEventListener('scroll', () => hdr.style.boxShadow = scrollY > 10 ? '0 8px 30px rgba(0,0,0,.35)' : '', { passive: true });
})();
