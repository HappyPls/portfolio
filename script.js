// Hero showcase: repeat each row's images until they cover the screen, then loop by one set's width.
// Only the visible layout (desktop strip or the three phone strips) is built; hidden tracks are skipped.
function imageReady(img) {
  if (img.dataset.src && !img.getAttribute('src')) img.src = img.dataset.src;
  if (img.complete && img.naturalWidth) return Promise.resolve();
  return new Promise(resolve => {
    img.addEventListener('load', resolve, { once: true });
    img.addEventListener('error', resolve, { once: true });
  });
}

async function buildShowcase() {
  const tracks = Array.from(document.querySelectorAll('.showcase-track'))
    .filter(track => track.getClientRects().length > 0);
  for (const track of tracks) {
    track.querySelectorAll('[data-clone]').forEach(el => el.remove());
    const originals = Array.from(track.children);
    await Promise.all(originals.map(imageReady));
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const setWidth = track.scrollWidth + gap;
    if (!setWidth) continue;
    const copies = Math.ceil(window.innerWidth / setWidth) + 1;
    for (let c = 0; c < copies; c++) {
      originals.forEach(img => {
        const clone = img.cloneNode();
        clone.dataset.clone = '';
        track.appendChild(clone);
      });
    }
    track.style.setProperty('--shift', `-${setWidth}px`);
    track.style.animationDuration = `${setWidth / (Number(track.dataset.speed) || 40)}s`;
  }
}

let showcaseResize;
buildShowcase();
window.addEventListener('resize', () => {
  clearTimeout(showcaseResize);
  showcaseResize = setTimeout(buildShowcase, 250);
});

const tiles = Array.from(document.querySelectorAll('.tile'));
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCaption = document.getElementById('lb-caption');
const lbClose = document.getElementById('lb-close');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');

let current = 0;

function openLightbox(index) {
  current = index;
  const tile = tiles[current];
  const img = tile.querySelector('.tile-img');
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  const projectTitle = tile.closest('.project')?.querySelector('.project-header h3')?.textContent;
  const caption = tile.querySelector('.tile-caption').textContent;
  lbCaption.textContent = projectTitle ? `${projectTitle} — ${caption}` : caption;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

function showRelative(offset) {
  current = (current + offset + tiles.length) % tiles.length;
  openLightbox(current);
}

tiles.forEach((tile, i) => {
  tile.addEventListener('click', () => openLightbox(i));
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => showRelative(-1));
lbNext.addEventListener('click', () => showRelative(1));

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showRelative(-1);
  if (e.key === 'ArrowRight') showRelative(1);
});

// Fade the right edge of a project strip while there is more to scroll.
document.querySelectorAll('.filmstrip, .quotes').forEach(strip => {
  const update = () => strip.classList.toggle('can-scroll', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 4);
  strip.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  strip.querySelectorAll('img').forEach(img => img.addEventListener('load', update));
  update();
});

// Testimonial arrows: move one card at a time, and disable at either end.
(function () {
  const strip = document.getElementById('quotes');
  const prev = document.getElementById('q-prev');
  const next = document.getElementById('q-next');
  if (!strip || !prev || !next) return;
  const step = () => (strip.querySelector('.quote')?.offsetWidth || 300) + 24;
  const sync = () => {
    prev.disabled = strip.scrollLeft <= 4;
    next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
  };
  prev.addEventListener('click', () => strip.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => strip.scrollBy({ left: step(), behavior: 'smooth' }));
  strip.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
})();
