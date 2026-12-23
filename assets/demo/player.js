function playFilm() {
  drawFilm((performance.now() / 1000) % DURATION);
  requestAnimationFrame(playFilm);
}

const heldTime = new URLSearchParams(location.search).get('t');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (heldTime !== null || prefersStill) drawFilm(Number(heldTime));
else playFilm();
