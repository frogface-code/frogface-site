// Zero-dependency static site builder: node build.mjs -> writes HTML into public/
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { site, home, nav, extraNav, projects } from './src/projects.mjs';
import { shop } from './src/shop.mjs';

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const href = (slug, root) => `${root}${slug}/`;

function sidebar(current, root) {
  const fold = current.startsWith('shop') || extraNav.some(n => n.slug === current);
  const rows = nav.map(n => `
        <li><a href="${href(n.slug, root)}"${n.slug === current ? ' aria-current="page"' : ''}><span class="n">${esc(n.title)}</span><span class="t">${esc(n.tag)}</span></a></li>`).join('');
  const extra = extraNav.map(n => `
        <li><a href="${href(n.slug, root)}"${n.slug === current ? ' aria-current="page"' : ''}><span class="n">${esc(n.title)}</span></a></li>`).join('');
  const mail = `mailto:${site.email}?subject=${encodeURIComponent('Project Inquiry')}`;
  return `
  <header class="topbar">
    <a class="wordmark" href="${root || './'}">${site.name}</a>
    <a class="logo" href="${root || './'}"><img src="${root}assets/ui/logo.png" alt="${site.name} home" width="72" height="52"></a>
    <div class="tb-r">${shop.open ? `<a href="#cart" class="cart-top" data-cart-open hidden>` : '<!--'}CART (<span data-cart-count>0</span>)${shop.open ? '</a>' : '-->'}
    <button class="menu-btn" aria-expanded="false" aria-controls="sidebar">MENU</button></div>
  </header>
  <aside class="sidebar" id="sidebar">
    <a class="logo side-logo" href="${root || './'}"><img src="${root}assets/ui/logo.png" alt="${site.name} home" width="72" height="52"></a>
    <nav aria-label="Projects">
      <h2 class="as-row"><button class="proj-toggle" aria-expanded="${!fold}" aria-controls="proj-list">PROJECTS</button></h2>
      <ul class="projects" id="proj-list"${fold ? ' hidden' : ''}>${rows}
      </ul>
      <ul class="extra">${extra}
        ${shop.open ? `<li><a href="${href('shop', root)}"${current.startsWith('shop') ? ' aria-current="page"' : ''}><span class="n">SHOP</span></a></li>
        <li class="cart-li" hidden><a href="#cart" class="cart-link" data-cart-open><span class="n">CART (<span data-cart-count>0</span>)</span></a></li>`
        : `<li><span class="soon" aria-disabled="true"><span class="n">SHOP</span><span class="t">SOON</span></span></li>`}
      </ul>
    </nav>
    <ul class="contact">
      <li><a href="${site.instagram.url}" target="_blank" rel="noopener"><img src="${root}assets/ui/insta.svg" alt="" width="31" height="31">${esc(site.instagram.handle)}</a></li>
      <li><a href="${site.inquiryUrl}" target="_blank" rel="noopener"><img src="${root}assets/ui/mail.svg" alt="" width="31" height="22">${esc(site.email.toUpperCase())}</a></li>
    </ul>
  </aside>`;
}

function block(b, root, i = 9) {
  const st = [b.width && `--w:${b.width}px`, b.ratio && `--r:${b.ratio}`].filter(Boolean).join(';');
  const w = st ? ` style="${st}"` : '';
  const img = (i, extra='') => `<img src="${root}${i.src}" alt="${esc(i.alt)}" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${extra}>`;
  switch (b.type) {
    case 'text': return `<p class="b-text">${esc(b.text)}</p>`;
    case 'label': return `<h2 class="b-label">${esc(b.text)}</h2>`;
    case 'img': return `<figure class="b-img"${w}>${img(b)}</figure>`;
    case 'svg': return `<figure class="b-img b-svg"${w}>${img(b)}</figure>`;
    case 'grid': {
      const cols = b.cols.map(c => `${c}fr`).join(' ');
      const cell = it => it.type === 'video'
        ? `<figure class="b-video" style="--r:${it.ratio}"><video src="${root}${it.src}" poster="${root}${it.poster}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(it.alt)}"></video></figure>`
        : `<figure>${img(it)}</figure>`;
      return `<div class="b-grid${b.stackMobile ? ' stack-m' : ''}" style="grid-template-columns:${cols}">${b.items.map(cell).join('')}</div>`;
    }
    case 'pair': return `<div class="b-grid two">${b.items.map(i => `<figure>${img(i)}</figure>`).join('')}</div>`;
    case 'triple': return `<div class="b-grid three">${b.items.map(i => `<figure>${img(i)}</figure>`).join('')}</div>`;
    case 'video': return b.src
      ? `<figure class="b-img b-video"${w}><video src="${root}${b.src}" poster="${root}${b.poster}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(b.alt)}"></video></figure>`
      : `<figure class="b-img b-video"${w}>${img({ src: b.poster, alt: b.alt })}</figure>`;
  }
  throw new Error('unknown block ' + b.type);
}

const money = n => `${shop.symbol}${n}`;
const catalog = root => JSON.stringify({ symbol: shop.symbol, currency: shop.currency, shipping: shop.shipping, checkout: shop.checkout,
  products: Object.fromEntries(shop.products.map(p => [p.id, { name: p.name, price: p.price, img: root + p.images[0], url: `${root}shop/${p.id}/` }])) }).replace(/</g, '\\u003c');

function cartDrawer(root) {
  return `<div class="cart" id="cart" hidden>
    <div class="cart-scrim" data-cart-close></div>
    <section class="cart-panel" role="dialog" aria-modal="true" aria-label="Cart">
      <header class="cart-head"><h2>CART</h2><button class="cart-x" data-cart-close aria-label="Close cart">CLOSE</button></header>
      <ul class="cart-items"></ul>
      <p class="cart-empty">YOUR CART IS EMPTY.</p>
      <footer class="cart-foot">
        <dl class="cart-sum"></dl>
        <div class="cart-pay"></div>
      </footer>
    </section>
  </div>
  <script type="application/json" id="shop-data">${catalog(root)}</script>`;
}

function shopBody(root) {
  const card = p => `<li><a class="card" href="${root}shop/${p.id}/">
        <span class="card-img"><img src="${root}${p.images[0]}" alt="${esc(p.name)}" loading="lazy" decoding="async"></span>
        <span class="card-n">${esc(p.name)}</span>
        <span class="card-p">${p.compareAt ? `<s>${money(p.compareAt)}</s> ` : ''}${money(p.price)}</span>
      </a></li>`;
  return `<main class="content shop">
    <header class="p-head">
      <h1>SHOP</h1>
      <span class="year">‘26</span>
      <ul class="meta-l"><li>CLOTHING</li><li>SMALL RUNS</li></ul>
      <ul class="meta-r"><li>SHIPS IN ISRAEL</li></ul>
    </header>
    <p class="b-text">${esc(shop.intro)}</p>
    <ul class="cards">${shop.products.map(card).join('')}
    </ul>
    ${shopInfo()}
  </main>`;
}

const shopInfo = () => `<dl class="shop-info">${shop.info.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;

function productBody(p, root) {
  const opts = (name, vals) => `<fieldset class="opt"><legend>${name}</legend>${vals.map((v, i) =>
    `<label><input type="radio" name="${name.toLowerCase()}" value="${esc(v)}"${i === 0 && name !== 'SIZE' ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('')}</fieldset>`;
  return `<main class="content product">
    <a class="back" href="${root}shop/">← SHOP</a>
    <div class="pdp">
      <div class="pdp-media">${p.images.map((src, i) => `<figure><img src="${root}${src}" alt="${esc(p.name)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></figure>`).join('')}</div>
      <form class="pdp-info" data-add="${p.id}">
        <h1>${esc(p.name)}</h1>
        <p class="pdp-price">${p.compareAt ? `<s>${money(p.compareAt)}</s> ` : ''}${money(p.price)}</p>
        <p class="pdp-desc">${esc(p.desc)}</p>
        ${p.colors ? opts('COLOR', p.colors.map(c => c.name)) : ''}
        ${opts('SIZE', p.sizes)}
        <button class="add" type="submit">ADD TO CART</button>
        <p class="add-msg" role="status"></p>
        ${shopInfo()}
      </form>
    </div>
  </main>`;
}

function page(slug, p, root, body) {
  const title = p.pageTitle || `${p.title} — ${site.name}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(p.description || '')}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(p.description || '')}">
  <link rel="icon" href="${root}assets/ui/favicon.png">
  <link rel="preload" href="${root}assets/fonts/inter-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}css/style.css">
</head>
<body class="pg-${slug.replace(/\//g, "-")}">
  ${sidebar(slug, root)}
  ${body || `<main class="content">
    <header class="p-head">
      <h1>${esc(p.title)}</h1>
      <span class="year">${esc(p.year)}</span>
      <ul class="meta-l">${p.metaLeft.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
      <ul class="meta-r">${p.metaRight.map(m => Array.isArray(m) ? `<li><span class="long">${esc(m[0])}</span><span class="short">${esc(m[1])}</span></li>` : `<li>${esc(m)}</li>`).join('')}</ul>
    </header>
    ${p.blocks.map((b, i) => block(b, root, i)).join('\n    ')}
  </main>`}
  <footer class="overlay">
    <span>© <span class="nm">${esc(site.name)} </span>${site.year}</span>
    <a class="ofw" href="${esc(site.inquiryUrl)}" target="_blank" rel="noopener" data-iq-open>${esc(site.ticker)}</a>
    <a href="${site.overlayInstagram.url}" target="_blank" rel="noopener">${esc(site.overlayInstagram.handle)}</a>
  </footer>
  ${shop.open ? cartDrawer(root) : ''}
  ${inquiryModal(root)}
  <script src="${root}js/menu.js" defer></script>
  <script src="${root}js/inquiry.js" defer></script>${shop.open ? `
  <script src="${root}js/shop.js" defer></script>` : ''}
</body>
</html>
`;
}

function inquiryModal(root) {
  const chips = home.services.map(s => `<label><input type="checkbox" name="services" value="${esc(s)}"><span>${esc(s)}</span></label>`).join('');
  return `<div class="iq-wrap" id="inquiry" hidden>
    <div class="iq-scrim" data-iq-close></div>
    <section class="iq-panel" role="dialog" aria-modal="true" aria-labelledby="iq-title">
      <header class="iq-head"><h2 id="iq-title">PROJECT INQUIRY</h2><button class="iq-x" type="button" data-iq-close aria-label="Close">CLOSE</button></header>
      <form class="iq" id="iq" novalidate data-key="${esc(site.form.accessKey)}" data-email="${esc(site.email)}">
        <div class="iq-row">
          <label class="fld"><span>NAME *</span><input name="name" autocomplete="name" required maxlength="120"></label>
          <label class="fld"><span>EMAIL *</span><input name="email" type="email" autocomplete="email" required maxlength="200"></label>
        </div>
        <fieldset class="opt"><legend>WHAT DO YOU NEED</legend>${chips}</fieldset>
        <label class="fld"><span>MESSAGE *</span><textarea name="message" rows="6" required maxlength="5000" placeholder="Tell me about the project, timeline and budget."></textarea></label>
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="add" type="submit">SEND →</button>
        <p class="iq-msg" role="status" aria-live="polite"></p>
      </form>
    </section>
  </div>`;
}

function homeBody(h, root) {
  const mail = `mailto:${site.email}?subject=${encodeURIComponent('Project Inquiry')}`;
  return `<main class="content home">
    <h1 class="sr-only">${esc(site.name)}</h1>
    <header class="p-head home-head">
      <ul class="meta-l">${h.services.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="meta-r">
        <p>${esc(h.status)}</p>
        <a class="cta" href="${esc(site.inquiryUrl)}" target="_blank" rel="noopener" data-iq-open>${esc(h.cta)} →</a>
      </div>
    </header>
    <div class="hero">
      <video class="type" src="${root}${h.typeVideo}" poster="${root}${h.typePoster}" muted loop playsinline autoplay data-autoplay aria-label="FROGFACE ARCHIVE"></video>
      <figure class="frog-stage" id="frog">
        <video src="${root}${h.video}" muted loop playsinline preload="none" aria-label="${esc(h.alt)}"></video>
      </figure>
    </div>
    <a class="latest" href="${href(h.latest.slug, root)}">LATEST — ${esc(h.latest.title)} →</a>
  </main>
  <script type="importmap">{"imports":{"three":"${root || './'}vendor/three/three.module.min.js","three/addons/":"${root || './'}vendor/three/addons/"}}</script>
  <link rel="modulepreload" href="${root || './'}vendor/three/three.module.min.js">
  <link rel="modulepreload" href="${root || './'}js/frog.js">
  <link rel="modulepreload" href="${root || './'}${h.model}">
  <script type="module">
    import { mountFrog } from '${root || './'}js/frog.js';
    const host = document.getElementById('frog');
    // The looping video is only a backup: it shows if the live 3D frog can't start.
    const fallback = () => { if (host.classList.contains('live') || host.classList.contains('fallback')) return;
      host.classList.add('fallback'); host.querySelector('video')?.play().catch(() => {}); };
    if (host) { if (mountFrog(host, '${root || './'}${h.model}', fallback) === false) fallback(); setTimeout(fallback, 12000); }
  </script>`;
}

writeFileSync('public/index.html', page('home', { pageTitle: home.pageTitle, description: home.description, metaLeft: [], metaRight: [], blocks: [] }, '', homeBody(home, '')));
for (const [slug, p] of Object.entries(projects)) {
  mkdirSync(`public/${slug}`, { recursive: true });
  writeFileSync(`public/${slug}/index.html`, page(slug, p, '../'));
}
if (shop.open) {
mkdirSync('public/shop', { recursive: true });
writeFileSync('public/shop/index.html', page('shop', { title: 'SHOP', description: 'FROGFACE clothing shop.' }, '../', shopBody('../')));
for (const p of shop.products) {
  mkdirSync(`public/shop/${p.id}`, { recursive: true });
  writeFileSync(`public/shop/${p.id}/index.html`, page('shop/' + p.id, { title: p.name, description: p.desc }, '../../', productBody(p, '../../')));
}
} else rmSync('public/shop', { recursive: true, force: true });
console.log('built', Object.keys(projects).length, 'pages');
