const titleScene = document.getElementById('title');
const titleIcons = [...document.querySelectorAll('.title-icon')].map((node) => ({
  node,
  x: Number(node.dataset.x),
  y: Number(node.dataset.y),
  size: Number(node.dataset.size),
  turn: Number(node.dataset.turn),
}));
const titleWords = document.getElementById('title-words');
const titleLine = document.getElementById('title-line');
const titleFoot = document.getElementById('title-foot');

function poseTitleIcon(icon, shown, travel) {
  pose(icon.node, {
    x: mix(icon.x + (960 - icon.x) * travel, icon.x, shown) - 16,
    y: mix(icon.y + (540 - icon.y) * travel, icon.y, shown) - 16,
    origin: [16, 16],
    rotate: mix(-icon.turn * 6, icon.turn, shown),
    scale: Math.max(0, (icon.size / 32) * shown),
  });
}

function drawTitleArrival(t) {
  titleIcons.forEach((icon, index) => poseTitleIcon(icon, spring(t, index * 0.06, 0.7, 0.55), 0.25));
  pose(titleWords, { y: mix(90, 0, spring(t, 0.22, 0.6, 0.75)), opacity: glide(t, 0.22, 0.25) });
  pose(titleLine, { y: mix(60, 0, spring(t, 0.45, 0.6, 0.8)), opacity: glide(t, 0.45, 0.4) });
  pose(titleFoot, { y: mix(60, 0, spring(t, 0.7, 0.6, 0.8)), opacity: glide(t, 0.7, 0.4) });
}

function drawTitleExit(t) {
  titleIcons.forEach((icon, index) => poseTitleIcon(icon, 1 - glide(t, index * 0.025, 0.55), 1));
  pose(titleWords, { opacity: 1 - glide(t, 0.05, 0.25) });
  pose(titleLine, { opacity: 1 - glide(t, 0, 0.25) });
  pose(titleFoot, { opacity: 1 - glide(t, 0, 0.25) });
}

function drawTitle(t, { leaveAt, returnAt }) {
  if (!showScene(titleScene, t < leaveAt + 0.8 || t >= returnAt)) return;
  if (t < returnAt) drawTitleExit(t - leaveAt);
  else drawTitleArrival(t - returnAt);
}
