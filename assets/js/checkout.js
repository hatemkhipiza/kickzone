/* KickZone checkout (front-end demo: nothing is sent anywhere). */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = 'assets/img/';
const fmt = n => n.toLocaleString('en-US') + ' جنيه';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = id => window.KZ_PRODUCTS.find(p => p.id === id);
const SHIP_FREE = 1500, SHIP = {std:60, exp:120};
const CODES = {KICK10:.10, WELCOME5:.05};

const store = {
  get(k, d){ try{ return JSON.parse(localStorage.getItem('kz_'+k)) ?? d }catch(e){ return d } },
  set(k, v){ try{ localStorage.setItem('kz_'+k, JSON.stringify(v)) }catch(e){} }
};
let cart = store.get('cart', []).filter(i => byId(i.id));
let code = '';

const sub = () => cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
const disc = () => code ? Math.round(sub() * CODES[code]) : 0;
const shipMethod = () => $('input[name=ship]:checked').value;
const shipCost = () => {
  if(shipMethod() === 'exp') return SHIP.exp;
  return sub() >= SHIP_FREE ? 0 : SHIP.std;
};
const total = () => sub() - disc() + shipCost();

const render = () => {
  if(!cart.length){ $('#coGrid').hidden = true; $('#coEmpty').hidden = false; return; }
  const n = cart.reduce((s, i) => s + i.qty, 0);
  $('#coCount').textContent = `(${n})`;
  $('#coItems').innerHTML = cart.map(it => {
    const p = byId(it.id);
    return `<div class="co-item">
      <div class="co-item-img"><img src="${IMG}${p.img}.webp" alt=""><span class="kz-num">${it.qty}</span></div>
      <div><b>${esc(p.name)}</b><small>المقاس: <span class="kz-num">${it.size}</span></small></div>
      <b class="kz-num">${fmt(p.price * it.qty)}</b>
    </div>`;
  }).join('');
  $('[data-ship=std]').textContent = sub() >= SHIP_FREE ? 'مجاني' : fmt(SHIP.std);
  $('[data-ship=exp]').textContent = fmt(SHIP.exp);
  $('#coSub').textContent = fmt(sub());
  $('#coDiscRow').hidden = !code;
  $('#coDiscCode').textContent = code ? `(${code})` : '';
  $('#coDisc').textContent = '- ' + fmt(disc());
  $('#coShip').textContent = shipCost() ? fmt(shipCost()) : 'مجاني';
  $('#coTotal').textContent = fmt(total());
  $('#coBtnTotal').textContent = fmt(total());
};

/* options: highlight + show sub-panels */
const syncOpts = () => {
  $$('.co-opt').forEach(o => o.classList.toggle('is-on', $('input', o).checked));
  const pay = $('input[name=pay]:checked').value;
  $$('.co-sub').forEach(s => s.hidden = s.dataset.for !== pay);
  $('#coSubmit').disabled = pay !== 'cod';
  render();
};
$$('.co-opt input').forEach(i => i.addEventListener('change', syncOpts));

/* coupon */
$('#coCoupon').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#coCode').value.trim().toUpperCase(), m = $('#coCmsg');
  if(CODES[v]){ code = v; m.className = 'co-cmsg is-ok'; m.textContent = `تم تطبيق خصم ${CODES[v] * 100}%`; }
  else { code = ''; m.className = 'co-cmsg is-err'; m.textContent = v ? 'كود الخصم غير صحيح' : 'اكتب كود الخصم'; }
  render();
});

/* validation */
const rules = {
  fName: v => v.trim().length >= 3 || 'اكتب الاسم بالكامل',
  fPhone: v => /^01[0125]\d{8}$/.test(v.replace(/\D/g, '')) || 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01',
  fEmail: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'البريد الإلكتروني غير صحيح',
  fGov: v => !!v || 'اختر المحافظة',
  fCity: v => v.trim().length >= 2 || 'اكتب المدينة أو المنطقة',
  fAddr: v => v.trim().length >= 6 || 'اكتب العنوان بالتفصيل',
};
const check = id => {
  const el = $('#' + id), r = rules[id](el.value), f = el.closest('.co-f');
  f.classList.toggle('is-err', r !== true);
  let m = $('.co-ferr', f);
  if(r !== true){ if(!m){ m = document.createElement('small'); m.className = 'co-ferr'; f.append(m); } m.textContent = r; }
  else if(m) m.remove();
  return r === true;
};
Object.keys(rules).forEach(id => $('#' + id).addEventListener('blur', () => check(id)));

$('#coForm').addEventListener('submit', e => {
  e.preventDefault();
  const bad = Object.keys(rules).filter(id => !check(id));
  if(bad.length){
    $('#coErr').textContent = 'من فضلك راجع البيانات المطلوبة';
    $('#' + bad[0]).focus(); return;
  }
  $('#coErr').textContent = '';
  const btn = $('#coSubmit'); btn.disabled = true; btn.classList.add('is-load');
  setTimeout(() => done(), 900);
});

const done = () => {
  const no = 'KZ-' + String(Date.now()).slice(-6);
  const name = $('#fName').value.trim().split(/\s+/)[0];
  $('#coOrderNo').textContent = '#' + no;
  $('#coDoneMsg').innerHTML = `شكراً يا ${esc(name)}! هنتواصل معاك على <b class="kz-num">${esc($('#fPhone').value.trim())}</b> لتأكيد الطلب، والتوصيل ${shipMethod() === 'exp' ? 'خلال 24 ساعة' : 'خلال 2 إلى 4 أيام عمل'}.`;
  $('#coDoneSum').innerHTML = cart.map(it => {
    const p = byId(it.id);
    return `<div class="co-line"><span>${esc(p.name)} <small>× ${it.qty} · مقاس ${it.size}</small></span><b class="kz-num">${fmt(p.price * it.qty)}</b></div>`;
  }).join('') + `<div class="co-line co-total"><span>الإجمالي (الدفع عند الاستلام)</span><b class="kz-num">${fmt(total())}</b></div>`;
  cart = []; store.set('cart', []);
  $('#coGrid').hidden = true; $('#coDone').hidden = false;
  $('#coStepDone').classList.add('is-on');
  scrollTo({top:0, behavior:'smooth'});
};

syncOpts();
}
