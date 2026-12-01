/* KickZone storefront behaviour. Plain JS, no dependencies. */
{
document.documentElement.classList.add('kz-js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = 'assets/img/';
const fmt = n => n.toLocaleString('en-US') + ' جنيه';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHIP_FREE = 1500;

/* ---------- catalogue (sample data: replace with WooCommerce products) ---------- */
const P = [
  {id:'aj12', name:'Air Jordan 12 Retro',     brand:'Jordan',      cat:'رجالي', price:7800, old:0,    img:'p-aj12',  tag:'الأكثر طلباً', rate:4.9, sizes:[40,41,42,43,44,45], out:[45]},
  {id:'af1',  name:"Nike Air Force 1 '07",    brand:'Nike',        cat:'رجالي', price:4800, old:5600, img:'p-af1',   tag:'', rate:4.9, sizes:[40,41,42,43,44,45,46], out:[]},
  {id:'nb574',name:'New Balance 574',         brand:'New Balance', cat:'نسائي', price:4200, old:0,    img:'p-nb574', tag:'', rate:4.7, sizes:[36,37,38,39,40,41], out:[36]},
  {id:'rsx',  name:'Puma RS-X³',              brand:'Puma',        cat:'نسائي', price:3900, old:4900, img:'p-rsx',   tag:'', rate:4.6, sizes:[36,37,38,39,40,41], out:[]},
  {id:'dunk', name:'Nike Dunk High',          brand:'Nike',        cat:'رجالي', price:5400, old:0,    img:'p-dunk',  tag:'جديد', rate:4.8, sizes:[40,41,42,43,44,45], out:[40]},
  {id:'am1',  name:'Nike Air Max 1',          brand:'Nike',        cat:'نسائي', price:5900, old:6800, img:'p-am1',   tag:'جديد', rate:4.8, sizes:[36,37,38,39,40,41,42], out:[]},
  {id:'nbx90',name:'New Balance X-90',        brand:'New Balance', cat:'نسائي', price:3600, old:0,    img:'p-nbx90', tag:'جديد', rate:4.5, sizes:[36,37,38,39,40], out:[]},
  {id:'vans', name:'Vans Old Skool',          brand:'Vans',        cat:'رجالي', price:2900, old:0,    img:'p-vans',  tag:'جديد', rate:4.7, sizes:[39,40,41,42,43,44], out:[44]},
  {id:'chuck',name:'Converse Chuck 70 Hi',    brand:'Converse',    cat:'رجالي', price:3200, old:3800, img:'p-chuck', tag:'جديد', rate:4.8, sizes:[38,39,40,41,42,43,44], out:[]},
  {id:'af1p', name:'Nike Air Force 1 Shadow', brand:'Nike',        cat:'نسائي', price:5200, old:0,    img:'p-af1p',  tag:'جديد', rate:4.9, sizes:[36,37,38,39,40,41], out:[39]},
  {id:'smash',name:'Puma Smash v2',           brand:'Puma',        cat:'رجالي', price:2600, old:0,    img:'p-smash', tag:'', rate:4.4, sizes:[40,41,42,43,44,45], out:[]},
  {id:'srgo', name:'Nike SuperRep Go',        brand:'Nike',        cat:'رجالي', price:3700, old:4400, img:'p-srgo',  tag:'', rate:4.6, sizes:[40,41,42,43,44,45], out:[]},
];
const BEST = ['aj12','af1','nb574','rsx'];
const NEW = ['dunk','am1','nbx90','vans','chuck','af1p'];
const CATS = [
  ['أحذية رجالية','cat-1',124],['أحذية نسائية','cat-2',96],['أحذية جري','cat-3',58],
  ['أحذية سلة','cat-4',31],['أحذية كلاسيكية','cat-5',57],['لايف ستايل','cat-6',142]
];
const BRANDS = ['NIKE','adidas','New Balance','PUMA','JORDAN','CONVERSE','VANS','ASICS','REEBOK','SKECHERS'];
const byId = id => P.find(p => p.id === id);

/* ---------- persisted state (convenience only) ---------- */
const store = {
  get(k, d){ try{ return JSON.parse(localStorage.getItem('kz_'+k)) ?? d }catch(e){ return d } },
  set(k, v){ try{ localStorage.setItem('kz_'+k, JSON.stringify(v)) }catch(e){} }
};
let cart = store.get('cart', []);     // [{id,size,qty}]
let favs = new Set(store.get('favs', []));

/* ---------- render: categories, brands ---------- */
$('#kzCats').innerHTML = CATS.map(([n, img, c]) =>
  `<a href="#best" class="kz-cat"><div class="kz-cat-img"><img src="${IMG}${img}.webp" alt="" loading="lazy"></div>${n}<small>${c} منتج</small></a>`).join('');
const bl = BRANDS.map(b => `<a href="#">${b}</a>`).join('');
$('#kzBrands').innerHTML = bl + bl.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');

/* ---------- render: product cards ---------- */
const card = p => {
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  return `<article class="kz-card" data-id="${p.id}">
    <div class="kz-card-media">
      ${off ? `<span class="kz-chip kz-chip--sale">-${off}%</span>` : p.tag ? `<span class="kz-chip">${esc(p.tag)}</span>` : ''}
      <button class="kz-fav${favs.has(p.id) ? ' is-on' : ''}" data-fav="${p.id}" aria-label="أضف للمفضلة" aria-pressed="${favs.has(p.id)}"><svg class="kz-ic"><use href="#i-heart"/></svg></button>
      <img src="${IMG}${p.img}.webp" alt="${esc(p.name)}" loading="lazy">
      <button class="kz-qv" data-qv="${p.id}"><svg class="kz-ic"><use href="#i-eye"/></svg>عرض سريع</button>
    </div>
    <div class="kz-card-body">
      <div class="kz-card-cat"><span>${p.brand} · أحذية ${p.cat === 'رجالي' ? 'رجالية' : 'نسائية'}</span><span class="kz-rate"><svg class="kz-ic"><use href="#i-star"/></svg>${p.rate}</span></div>
      <h3>${esc(p.name)}</h3>
      <div class="kz-price"><b class="kz-num">${fmt(p.price)}</b>${p.old ? `<s class="kz-num">${fmt(p.old)}</s>` : ''}</div>
      <button class="kz-add" data-qv="${p.id}"><svg class="kz-ic"><use href="#i-cart"/></svg>أضف إلى السلة</button>
    </div>
  </article>`;
};
let filter = 'all';
const renderBest = () => {
  let list = filter === 'all' ? BEST.map(byId)
    : filter === 'sale' ? P.filter(p => p.old)
    : P.filter(p => p.cat === filter);
  $('#kzBest').innerHTML = list.slice(0, 4).map(card).join('');
};
renderBest();
$('#kzNew').innerHTML = NEW.map(byId).map(card).join('');

$('#kzTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  setFilter(b.dataset.f);
});
const setFilter = f => {
  filter = f;
  $$('#kzTabs button').forEach(x => { x.classList.toggle('is-on', x.dataset.f === f); x.setAttribute('aria-selected', x.dataset.f === f) });
  renderBest();
};
$$('[data-filter]').forEach(a => a.addEventListener('click', () => setFilter(a.dataset.filter)));

/* ---------- new arrivals rail ---------- */
const rail = $('#kzNew');
$$('[data-rail]').forEach(b => b.addEventListener('click', () => {
  // RTL: scrolling "forward" means toward negative scrollLeft
  rail.scrollBy({left: Number(b.dataset.rail) * rail.clientWidth * .75, behavior:'smooth'});
}));
rail.addEventListener('keydown', e => {
  if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
    e.preventDefault(); rail.scrollBy({left: (e.key === 'ArrowLeft' ? -1 : 1) * rail.clientWidth * .5, behavior:'smooth'});
  }
});

/* ---------- hero slider ---------- */
const slides = $$('.kz-slide'), track = $('#kzSlides'), hero = $('#kzHero'), prog = $('#kzProg');
let cur = 0, timer = 0, heroVisible = true;
$('#kzDots').innerHTML = slides.map((_, i) => `<button aria-label="الشريحة ${i + 1}"></button>`).join('');
const dots = $$('#kzDots button');
const paint = i => {
  cur = i;
  $('#kzCur').textContent = String(i + 1).padStart(2, '0');
  dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
  hero.classList.toggle('is-darkslide', slides[i].classList.contains('kz-slide--dark'));
  prog.classList.remove('is-run'); void prog.offsetWidth; prog.classList.add('is-run');
};
const go = i => {
  i = (i + slides.length) % slides.length;
  // RTL scroll positions are negative in modern browsers
  const rtl = getComputedStyle(track).direction === 'rtl';
  track.scrollTo({left: (rtl ? -1 : 1) * i * track.clientWidth, behavior:'smooth'});
  paint(i); restart();
};
const restart = () => {
  clearInterval(timer);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setInterval(() => { if(heroVisible && !document.hidden) go(cur + 1) }, 6000);
};
dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
$('#kzNext').addEventListener('click', () => go(cur + 1));
$('#kzPrev').addEventListener('click', () => go(cur - 1));
let st;
track.addEventListener('scroll', () => {
  clearTimeout(st);
  st = setTimeout(() => {
    const i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    if(i !== cur){ paint(i); restart(); }
  }, 120);
}, {passive:true});
hero.addEventListener('keydown', e => {
  if(e.key === 'ArrowLeft') go(cur + 1);
  if(e.key === 'ArrowRight') go(cur - 1);
});
const heroObs = new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting }, {threshold:.4});
heroObs.observe(hero);
paint(0); restart();

/* ---------- favourites ---------- */
const favBadge = () => {
  const b = $('#kzFavN'); b.textContent = favs.size; b.hidden = !favs.size;
};
document.addEventListener('click', e => {
  const f = e.target.closest('[data-fav]'); if(!f) return;
  const id = f.dataset.fav;
  favs.has(id) ? favs.delete(id) : favs.add(id);
  store.set('favs', [...favs]);
  $$(`[data-fav="${id}"]`).forEach(x => { x.classList.toggle('is-on', favs.has(id)); x.setAttribute('aria-pressed', favs.has(id)) });
  favBadge(); bump($('#kzFavN'));
  toast(favs.has(id) ? 'تمت الإضافة إلى المفضلة' : 'تمت الإزالة من المفضلة');
});
$('#kzFavBtn').addEventListener('click', () => {
  if(!favs.size){ toast('قائمة المفضلة فارغة'); return; }
  toast(`لديك ${favs.size} ${favs.size === 1 ? 'منتج' : 'منتجات'} في المفضلة`);
});
favBadge();

/* ---------- quick view / size picker ---------- */
const qv = $('#kzQV');
const openQV = id => {
  const p = byId(id); if(!p) return;
  qv.innerHTML = `<button class="kz-x" data-qvclose aria-label="إغلاق"><svg class="kz-ic"><use href="#i-x"/></svg></button>
  <div class="kz-qvw">
    <div class="kz-qvw-media"><img src="${IMG}${p.img}.webp" alt="${esc(p.name)}"></div>
    <div class="kz-qvw-body">
      <div class="kz-card-cat"><span>${p.brand}</span><span class="kz-rate"><svg class="kz-ic"><use href="#i-star"/></svg>${p.rate}</span></div>
      <h3>${esc(p.name)}</h3>
      <div class="kz-price"><b class="kz-num">${fmt(p.price)}</b>${p.old ? `<s class="kz-num">${fmt(p.old)}</s>` : ''}</div>
      <p>حذاء أصلي 100% بعلبته الأصلية، خامات عالية الجودة وراحة طوال اليوم.</p>
      <div class="kz-sizes-l"><span>اختر المقاس (EU)</span><a href="#">دليل المقاسات</a></div>
      <div class="kz-sizes">${p.sizes.map(s => `<button data-size="${s}" ${p.out.includes(s) ? 'disabled aria-label="'+s+' غير متوفر"' : ''}>${s}</button>`).join('')}</div>
      <div class="kz-size-err" id="kzSizeErr"></div>
      <div class="kz-qvw-acts">
        <button class="kz-btn kz-btn-red" id="kzQVAdd"><svg class="kz-ic"><use href="#i-cart"/></svg>أضف إلى السلة</button>
        <button class="kz-sq kz-fav${favs.has(p.id) ? ' is-on' : ''}" style="position:static;width:48px;height:48px;box-shadow:none" data-fav="${p.id}" aria-label="أضف للمفضلة"><svg class="kz-ic"><use href="#i-heart"/></svg></button>
      </div>
      <div class="kz-qvw-meta">
        <span><svg class="kz-ic"><use href="#i-truck"/></svg>توصيل خلال 2 إلى 4 أيام عمل</span>
        <span><svg class="kz-ic"><use href="#i-return"/></svg>إرجاع واستبدال مجاني خلال 14 يوم</span>
        <span><svg class="kz-ic"><use href="#i-card"/></svg>الدفع عند الاستلام متاح</span>
      </div>
    </div>
  </div>`;
  let size = 0;
  $$('[data-size]', qv).forEach(b => b.addEventListener('click', () => {
    size = +b.dataset.size;
    $$('[data-size]', qv).forEach(x => x.classList.toggle('is-on', x === b));
    $('#kzSizeErr').textContent = '';
  }));
  $('#kzQVAdd').addEventListener('click', () => {
    if(!size){ $('#kzSizeErr').textContent = 'من فضلك اختر المقاس أولاً'; return; }
    addToCart(p.id, size); qv.close(); openCart();
  });
  $('[data-qvclose]', qv).addEventListener('click', () => qv.close());
  if(qv.showModal) qv.showModal(); else qv.setAttribute('open', '');
};
qv.addEventListener('click', e => { if(e.target === qv) qv.close() });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qv]'); if(b) openQV(b.dataset.qv);
});

/* ---------- cart ---------- */
const cartQty = () => cart.reduce((s, i) => s + i.qty, 0);
const cartSum = () => cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
const addToCart = (id, size) => {
  const ex = cart.find(i => i.id === id && i.size === size);
  ex ? ex.qty++ : cart.push({id, size, qty:1});
  saveCart(); bump($('#kzCartN'));
  toast(`أُضيف ${byId(id).name} مقاس ${size} إلى السلة`);
};
const saveCart = () => { store.set('cart', cart); renderCart(); };
const renderCart = () => {
  const n = cartQty(), sum = cartSum();
  $('#kzCartN').textContent = n; $('#kzCartN').hidden = !n;
  $('#kzCartCnt').textContent = n ? `(${n})` : '';
  const left = SHIP_FREE - sum, pct = Math.min(100, sum / SHIP_FREE * 100);
  $('#kzShip').innerHTML = (left > 0
    ? `أضف <b class="kz-num">${fmt(left)}</b> للحصول على شحن مجاني`
    : `رائع! طلبك مؤهل <b style="color:var(--ok)">للشحن المجاني</b>`) +
    `<div class="kz-bar${left <= 0 ? ' is-full' : ''}"><i style="width:${pct}%"></i></div>`;
  $('#kzShip').hidden = !n;
  $('#kzDfoot').hidden = !n;
  $('#kzTotal').textContent = fmt(sum);
  $('#kzItems').innerHTML = n ? cart.map((it, k) => {
    const p = byId(it.id);
    return `<div class="kz-item">
      <img src="${IMG}${p.img}.webp" alt="">
      <div><b>${esc(p.name)}</b><small>المقاس: <span class="kz-num">${it.size}</span></small><br>
        <div class="kz-qty"><button data-q="${k}" data-d="1" aria-label="زيادة"><svg class="kz-ic"><use href="#i-plus"/></svg></button><span>${it.qty}</span><button data-q="${k}" data-d="-1" aria-label="إنقاص"><svg class="kz-ic"><use href="#i-minus"/></svg></button></div></div>
      <div class="kz-item-end"><b class="kz-num">${fmt(p.price * it.qty)}</b><button class="kz-rm" data-rm="${k}">إزالة</button></div>
    </div>`;
  }).join('') : `<div class="kz-empty"><svg class="kz-ic"><use href="#i-bag"/></svg><p>سلة التسوق فارغة</p><a href="#best" class="kz-btn kz-btn-sm" data-close>تسوق الآن</a></div>`;
};
$('#kzItems').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
  if(q){ const it = cart[+q.dataset.q]; it.qty += +q.dataset.d; if(it.qty < 1) cart.splice(+q.dataset.q, 1); saveCart(); }
  if(r){ cart.splice(+r.dataset.rm, 1); saveCart(); }
});
renderCart();

/* ---------- drawers ---------- */
const ovl = $('#kzOvl');
let openD = null;
const openDrawer = d => {
  openD = d; d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false'); ovl.classList.add('is-open');
  document.body.style.overflow = 'hidden'; setTimeout(() => $('.kz-x', d).focus(), 50);
};
const closeDrawer = () => {
  if(!openD) return;
  openD.classList.remove('is-open'); openD.setAttribute('aria-hidden', 'true'); ovl.classList.remove('is-open');
  document.body.style.overflow = ''; openD = null;
};
const openCart = () => openDrawer($('#kzCart'));
$('#kzCartBtn').addEventListener('click', openCart);
$('#kzBurger').addEventListener('click', () => openDrawer($('#kzMenu')));
ovl.addEventListener('click', closeDrawer);
document.addEventListener('click', e => {
  if(e.target.closest('[data-close]') || (openD && e.target.closest('.kz-mnav a'))) closeDrawer();
});
document.addEventListener('keydown', e => { if(e.key === 'Escape'){ closeDrawer(); hideSugg(); } });

/* ---------- search with suggestions ---------- */
const q = $('#kzQ'), sugg = $('#kzSugg'), sbox = $('#kzSearch');
let act = -1;
const hideSugg = () => { sugg.hidden = true; act = -1; };
const norm = s => s.toLowerCase().replace(/['’\s]+/g, ' ').trim();
q.addEventListener('input', () => {
  const v = norm(q.value);
  if(!v){ hideSugg(); return; }
  const hits = P.filter(p => norm(p.name + ' ' + p.brand + ' ' + p.cat).includes(v)).slice(0, 5);
  sugg.innerHTML = hits.length ? hits.map(p =>
    `<a href="#" data-qv="${p.id}"><img src="${IMG}${p.img}.webp" alt=""><span><b class="kz-en">${esc(p.name)}</b><small class="kz-num">${fmt(p.price)}</small></span></a>`).join('')
    : `<p>لا توجد نتائج لـ "${esc(q.value)}". جرّب Nike أو Jordan.</p>`;
  sugg.hidden = false; act = -1;
});
q.addEventListener('keydown', e => {
  const items = $$('a', sugg); if(sugg.hidden || !items.length) return;
  if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((a, i) => a.classList.toggle('is-act', i === act));
  }
  if(e.key === 'Enter'){ e.preventDefault(); (items[act] || items[0]).click(); }
});
sugg.addEventListener('click', e => { e.preventDefault(); hideSugg(); q.value = ''; sbox.classList.remove('is-open'); });
document.addEventListener('click', e => { if(!e.target.closest('#kzSearch') && !e.target.closest('#kzSearchBtn')) hideSugg() });
$('#kzSearchBtn').addEventListener('click', () => { sbox.classList.toggle('is-open'); if(sbox.classList.contains('is-open')) q.focus(); });

/* ---------- countdown (rolls over every 3 days so the demo never shows zero) ---------- */
const tEnd = (() => { const d = new Date(); d.setHours(23, 59, 59, 0); d.setDate(d.getDate() + (2 - (Math.floor(Date.now() / 864e5) % 3))); return d; })();
const tick = () => {
  let s = Math.max(0, Math.floor((tEnd - Date.now()) / 1000));
  const v = {d:Math.floor(s / 86400), h:Math.floor(s % 86400 / 3600), m:Math.floor(s % 3600 / 60), s:s % 60};
  $$('#kzTimer [data-t]').forEach(b => b.textContent = String(v[b.dataset.t]).padStart(2, '0'));
};
tick(); setInterval(tick, 1000);

/* ---------- newsletter ---------- */
$('#kzNews').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#kzEmail').value.trim(), m = $('#kzNmsg'), f = $('#kzNews');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  f.classList.toggle('is-err', !ok);
  m.className = 'kz-nmsg ' + (ok ? 'is-ok' : 'is-err');
  // Hook this up to your mailing list (Mailchimp / WordPress form) to actually subscribe.
  m.textContent = ok ? 'تم تسجيل بريدك. كود الخصم: KICK10' : 'من فضلك أدخل بريد إلكتروني صحيح';
  if(ok) $('#kzEmail').value = '';
});

/* ---------- toast, bump ---------- */
let tt;
function toast(msg){
  const t = $('#kzToast'); $('span', t).textContent = msg;
  t.classList.add('is-show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('is-show'), 2400);
}
function bump(el){ el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); }

/* ---------- header shadow, back to top, reveal ---------- */
const head = $('#kzHead'), top = $('#kzTop');
const onScroll = () => {
  head.classList.toggle('is-stuck', scrollY > 10);
  top.classList.toggle('is-show', scrollY > 900);
};
addEventListener('scroll', onScroll, {passive:true}); onScroll();
top.addEventListener('click', () => scrollTo({top:0, behavior:'smooth'}));
const rvObs = new IntersectionObserver(es => es.forEach(en => {
  if(en.isIntersecting){ en.target.classList.add('is-in'); rvObs.unobserve(en.target); }
}), {threshold:.12, rootMargin:'0px 0px -40px 0px'});
$$('.kz-rv').forEach(el => rvObs.observe(el));
$('#kzYear').textContent = new Date().getFullYear();
}
