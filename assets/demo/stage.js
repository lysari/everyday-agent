const SETTLED = 0.002;
const CENTRE = { x: 960, y: 540, width: 0, height: 0, radius: 0 };

const backdrop = document.getElementById('backdrop');

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

function mix(from, to, progress) {
  return from + (to - from) * progress;
}

function spring(t, start, response = 0.5, damping = 0.72) {
  const elapsed = Math.max(0, t - start);
  const frequency = (2 * Math.PI) / response;
  const decay = damping * frequency;
  const remaining = Math.exp(-decay * elapsed);
  if (remaining < SETTLED) return 1;
  const swing = frequency * Math.sqrt(1 - damping ** 2);
  return 1 - remaining * (Math.cos(swing * elapsed) + (decay / swing) * Math.sin(swing * elapsed));
}

function glide(t, start, duration = 0.35) {
  const travelled = (8 * Math.max(0, t - start)) / duration;
  const remaining = (1 + travelled) * Math.exp(-travelled);
  return remaining < SETTLED ? 1 : 1 - remaining;
}

function pose(node, { x = 0, y = 0, rotate = 0, scale = 1, scaleX = scale, scaleY = scale, origin = [0, 0], opacity = 1 }) {
  const [originX, originY] = origin;
  node.setAttribute(
    'transform',
    `translate(${x + originX} ${y + originY}) rotate(${rotate}) scale(${scaleX} ${scaleY}) translate(${-originX} ${-originY})`,
  );
  node.style.opacity = clamp(opacity, 0, 1);
}

function mixBox(from, to, progress) {
  return {
    x: mix(from.x, to.x, progress),
    y: mix(from.y, to.y, progress),
    width: Math.max(0, mix(from.width, to.width, progress)),
    height: Math.max(0, mix(from.height, to.height, progress)),
    radius: Math.max(0, mix(from.radius, to.radius, progress)),
  };
}

function setBox(rect, box) {
  rect.setAttribute('x', box.x);
  rect.setAttribute('y', box.y);
  rect.setAttribute('width', box.width);
  rect.setAttribute('height', box.height);
  rect.setAttribute('rx', Math.min(box.radius, box.width / 2, box.height / 2));
}

function readColour(name) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixColours(t, stops, duration = 0.6) {
  const [first, ...later] = stops;
  let colour = first.colour;
  for (const stop of later) {
    const progress = glide(t, stop.at, duration);
    colour = colour.map((channel, index) => mix(channel, stop.colour[index], progress));
  }
  return `rgb(${colour.map(Math.round).join(' ')})`;
}

function drawCaption(caption, t, enterAt, leaveAt) {
  const entered = glide(t, enterAt, 0.5);
  pose(caption, { y: mix(36, 0, entered), opacity: entered - glide(t, leaveAt, 0.25) });
}

function showScene(scene, isShown) {
  scene.style.display = isShown ? '' : 'none';
  return isShown;
}

function readPieces(container) {
  return [...container.querySelectorAll('[data-from]')].map((node) => ({
    node,
    from: node.dataset.from,
    bounds: node.getBBox(),
    stem: node.dataset.stem?.split(' ').map(Number),
  }));
}

function assemblePiece({ node, from, bounds, stem }, t, startAt) {
  const shown = spring(t, startAt, 0.5, 0.62);
  const centreX = bounds.x + bounds.width / 2;
  const centreY = bounds.y + bounds.height / 2;
  if (from === 'top') pose(node, { scaleY: shown, origin: [centreX, bounds.y] });
  if (from === 'left') pose(node, { scaleX: shown, origin: [bounds.x, centreY] });
  if (from === 'stem') pose(node, { scale: shown, rotate: mix(-14, 0, shown), origin: stem });
  if (from === 'bottom') pose(node, { scaleY: shown, origin: [centreX, bounds.y + bounds.height] });
  if (from === 'centre') pose(node, { scale: shown, origin: [centreX, centreY] });
  if (from === 'line') pose(node, { y: mix(40, 0, shown), opacity: glide(t, startAt, 0.2) });
}

for (const copy of document.querySelectorAll('[data-parts-of]')) {
  const original = document.getElementById(copy.dataset.partsOf).cloneNode(true);
  copy.append(...original.childNodes);
}
