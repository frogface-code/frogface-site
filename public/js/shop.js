// Cart + checkout. Cart lives in localStorage; product data comes from #shop-data on each page.
(() => {
  const dataEl = document.getElementById('shop-data');
  if (!dataEl) return;
  const D = JSON.parse(dataEl.textContent);
  const KEY = 'ff-cart-v1';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => D.symbol + (Math.round(n * 100) / 100);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  cart = cart.filter(l => D.products[l.id] && l.qty > 0);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} render(); };
  const count = () => cart.reduce((n, l) => n + l.qty, 0);
  const subtotal = () => cart.reduce((n, l) => n + D.products[l.id].price * l.qty, 0);
  const shipping = () => { const s = D.shipping; return !cart.length ? 0 : (s.freeOver && subtotal() >= s.freeOver ? 0 : s.price); };
  const total = () => subtotal() + shipping();
  const variant = l => [l.color, l.size].filter(Boolean).join(' / ');

  const drawer = $('#cart');
  let lastFocus = null;
  function open() { lastFocus = document.activeElement; drawer.hidden = false; document.documentElement.classList.add('cart-open'); $('.cart-x', drawer).focus(); }
  function close() { drawer.hidden = true; document.documentElement.classList.remove('cart-open'); lastFocus?.focus?.(); }
  $$('[data-cart-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  $$('[data-cart-close]', drawer).forEach(b => b.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) close(); });

  function render() {
    $$('[data-cart-count]').forEach(el => el.textContent = count());
    $$('.cart-top, .cart-li').forEach(el => el.hidden = !count());
    const list = $('.cart-items', drawer);
    list.innerHTML = cart.map((l, i) => {
      const p = D.products[l.id];
      return `<li class="line">
        <a href="${p.url}"><img src="${p.img}" alt=""></a>
        <div class="line-i"><a href="${p.url}">${esc(p.name)}</a><span>${esc(variant(l))}</span>
          <span class="qty"><button data-q="${i}" data-d="-1" aria-label="One less">−</button><b>${l.qty}</b><button data-q="${i}" data-d="1" aria-label="One more">+</button></span></div>
        <span class="line-p">${money(p.price * l.qty)}</span>
      </li>`;
    }).join('');
    $('.cart-empty', drawer).hidden = !!cart.length;
    $('.cart-foot', drawer).hidden = !cart.length;
    const s = shipping();
    $('.cart-sum', drawer).innerHTML = `<div><dt>SUBTOTAL</dt><dd>${money(subtotal())}</dd></div>
      <div><dt>${esc(D.shipping.label)}</dt><dd>${s ? money(s) : 'FREE'}</dd></div>
      <div class="tot"><dt>TOTAL</dt><dd>${money(total())}</dd></div>`;
    renderPay();
  }
  $('.cart-items', drawer).addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const l = cart[+b.dataset.q]; l.qty += +b.dataset.d;
    if (l.qty <= 0) cart.splice(+b.dataset.q, 1);
    save();
  });

  // Add to cart (product pages)
  $$('form[data-add]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(f), id = f.dataset.add;
    const size = fd.get('size'), color = fd.get('color') || '';
    const msg = $('.add-msg', f);
    if (!size) { msg.textContent = 'PICK A SIZE'; return; }
    const hit = cart.find(l => l.id === id && l.size === size && l.color === color);
    hit ? hit.qty++ : cart.push({ id, size, color, qty: 1 });
    save(); msg.textContent = ''; open();
  }));
  // Colour swatch switches the main image
  $$('form[data-add] input[name=color]').forEach(r => r.addEventListener('change', () => {
    const imgs = $$('.pdp-media img'); const i = $$('input[name=color]').indexOf(r);
    const fig = imgs[i]?.closest('figure'), m = fig?.parentElement; if (!fig) return;
    if (m.scrollWidth > m.clientWidth) m.scrollTo({ left: fig.offsetLeft - m.offsetLeft - 20, behavior: 'smooth' }); else fig.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));

  // Checkout
  let paypalLoading = null;
  function renderPay() {
    const box = $('.cart-pay', drawer);
    if (!cart.length) { box.innerHTML = ''; return; }
    const c = D.checkout || {};
    if (c.provider === 'paypal' && c.paypalClientId) {
      if (box.dataset.mode === 'paypal') return;
      box.dataset.mode = 'paypal'; box.innerHTML = '<div id="pp"></div>';
      paypalLoading ??= new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(c.paypalClientId)}&currency=${D.currency}&intent=capture`;
        s.onload = ok; s.onerror = no; document.head.appendChild(s);
      });
      paypalLoading.then(() => window.paypal.Buttons({
        style: { color: 'white', shape: 'rect', label: 'pay', layout: 'vertical' },
        createOrder: (d, actions) => actions.order.create({ purchase_units: [{
          amount: { currency_code: D.currency, value: total().toFixed(2), breakdown: {
            item_total: { currency_code: D.currency, value: subtotal().toFixed(2) },
            shipping: { currency_code: D.currency, value: shipping().toFixed(2) } } },
          items: cart.map(l => ({ name: D.products[l.id].name.slice(0, 120), sku: `${l.id}-${l.color}-${l.size}`.slice(0, 127),
            description: variant(l), quantity: String(l.qty), unit_amount: { currency_code: D.currency, value: D.products[l.id].price.toFixed(2) } })) }] }),
        onApprove: (d, actions) => actions.order.capture().then(o => {
          cart = []; save();
          box.dataset.mode = ''; $('.cart-empty', drawer).textContent = `THANK YOU${o.payer?.name?.given_name ? ', ' + o.payer.name.given_name.toUpperCase() : ''}. ORDER RECEIVED — WE'LL EMAIL YOU WHEN IT SHIPS.`;
        }),
      }).render('#pp')).catch(() => { box.innerHTML = '<p class="pay-note">CHECKOUT DIDN’T LOAD. REFRESH AND TRY AGAIN.</p>'; });
      return;
    }
    box.dataset.mode = 'soon';
    box.innerHTML = '<button class="add" disabled>CHECKOUT OPENS SOON</button>';
  }

  render();
  if (location.hash === '#cart') open();
})();
