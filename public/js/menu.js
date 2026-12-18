const btn = document.querySelector('.menu-btn');
const side = document.getElementById('sidebar');
if (btn && side) btn.addEventListener('click', () => {
  const open = side.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? 'CLOSE' : 'MENU';
});

// Play looping videos only while on screen (saves data, like the Figma site's autoplay)
const vids = document.querySelectorAll('video[data-autoplay]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (vids.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); }
    else v.pause();
  }), { rootMargin: '200px' });
  vids.forEach(v => io.observe(v));
}


// Project list: folded on desktop until PROJECTS is clicked (always open in the phone menu)
const pt = document.querySelector('.proj-toggle');
const pl = document.getElementById('proj-list');
if (pt && pl) {
  const desk = matchMedia('(min-width: 761px)');
  const sync = () => pt.setAttribute('aria-expanded', desk.matches ? !pl.classList.contains('folded') : true);
  pt.addEventListener('click', () => { if (desk.matches) { pl.classList.toggle('folded'); sync(); } });
  desk.addEventListener?.('change', sync); sync();
}
