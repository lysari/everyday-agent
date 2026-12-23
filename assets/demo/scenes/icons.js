const ICON_SCALE = 264 / 32;
const ICONS_TYPE_AT = 0.45;
const ICONS_SEND_AT = 2.4;
const FOLDER_AT = 2.72;
const INVOICE_AT = 3.75;
const USER_AT = 4.9;
const ROW_AT = 5.85;
const BADGE_AT = 6.45;
const DIVE_AT = 7.05;
const SURFACE_AT = 8.35;
const ICON_SET_AT = 8;
const APPROVED_TILE_OFFSET = 870;
const ICONS_EXIT_AT = 9.7;

const iconsPrompt = readPrompt('icons-prompt', TWO_LINE_BAR);
const iconsCaption = document.getElementById('icons-caption');
const iconWorld = document.getElementById('icon-world');
const iconBuild = document.getElementById('icon-build');
const iconSet = document.getElementById('icon-set');
const [folderBuild, invoiceBuild, userBuild, badgeBuild] = document.querySelectorAll('.build');
const tiles = [...document.querySelectorAll('.tile')].map((node) => {
  const rect = node.querySelector('rect');
  const { x, y, width, height } = rect.getBBox();
  return { node, rect, art: node.querySelector('.tile-art'), home: { x, y, width, height, radius: 48 } };
});

const FOLDER_VIEW = { x: 307.5, y: 246, zoom: 3.2, screenY: 456 };
const INVOICE_VIEW = { x: 742.5, y: 246, zoom: 3.2, screenY: 460 };
const USER_VIEW = { x: 1177.5, y: 246, zoom: 3.2, screenY: 460 };
const ROW_VIEW = { x: 742.5, y: 246, zoom: 1.4, screenY: 460 };
const BADGE_VIEW = { x: 788, y: 312, zoom: 8.4, screenY: 540 };
const SET_VIEW = { x: 960, y: 540, zoom: 1, screenY: 540 };

function moveCamera(from, to, progress) {
  const zoom = Math.exp(mix(Math.log(from.zoom), Math.log(to.zoom), progress));
  const focus = from.zoom === to.zoom ? progress : (1 / from.zoom - 1 / zoom) / (1 / from.zoom - 1 / to.zoom);
  return {
    x: mix(from.x, to.x, focus),
    y: mix(from.y, to.y, focus),
    zoom,
    screenY: mix(from.screenY, to.screenY, progress),
  };
}

function aimIconCamera(t) {
  let camera = moveCamera(FOLDER_VIEW, INVOICE_VIEW, glide(t, INVOICE_AT, 0.8));
  camera = moveCamera(camera, USER_VIEW, glide(t, USER_AT - 0.1, 0.8));
  camera = moveCamera(camera, ROW_VIEW, glide(t, ROW_AT, 0.9));
  camera = moveCamera(camera, BADGE_VIEW, glide(t, DIVE_AT, 1));
  if (t < ICON_SET_AT) return camera;
  return moveCamera({ ...camera, x: camera.x + APPROVED_TILE_OFFSET }, SET_VIEW, glide(t, SURFACE_AT, 0.95));
}

function buildFolder(t) {
  const [back, paper, front, label] = folderBuild.firstElementChild.children;
  const backShown = spring(t, FOLDER_AT, 0.55, 0.62);
  pose(back, { y: mix(14, 0, backShown), scale: backShown, origin: [16, 27.5] });
  pose(paper, { y: mix(9, 0, spring(t, FOLDER_AT + 0.32, 0.5, 0.55)), scaleX: glide(t, FOLDER_AT + 0.3, 0.1), origin: [16, 18] });
  pose(front, { scaleX: mix(0.9, 1, spring(t, FOLDER_AT + 0.18, 0.5, 0.6)), scaleY: spring(t, FOLDER_AT + 0.18, 0.5, 0.55), origin: [16, 27.5] });
  pose(label, { scaleX: spring(t, FOLDER_AT + 0.5, 0.4, 0.6), origin: [7, 22.6] });
}

function buildInvoice(t) {
  const [page, fold, heading, firstItem, firstPrice, secondItem, secondPrice, total] = invoiceBuild.firstElementChild.children;
  pose(page, { scaleX: mix(0.7, 1, spring(t, INVOICE_AT, 0.55, 0.62)), scaleY: spring(t, INVOICE_AT, 0.55, 0.66), origin: [16, 2.5] });
  pose(fold, { scale: spring(t, INVOICE_AT + 0.3, 0.45, 0.5), origin: [26, 9.5] });
  pose(heading, { scaleX: spring(t, INVOICE_AT + 0.37, 0.4, 0.65), origin: [9.5, 8.3] });
  pose(firstItem, { scaleX: spring(t, INVOICE_AT + 0.45, 0.4, 0.65), origin: [9.5, 13.9] });
  pose(firstPrice, { scaleX: spring(t, INVOICE_AT + 0.51, 0.4, 0.65), origin: [22.5, 13.9] });
  pose(secondItem, { scaleX: spring(t, INVOICE_AT + 0.57, 0.4, 0.65), origin: [9.5, 17.9] });
  pose(secondPrice, { scaleX: spring(t, INVOICE_AT + 0.63, 0.4, 0.65), origin: [22.5, 17.9] });
  pose(total, { scale: spring(t, INVOICE_AT + 0.71, 0.45, 0.5), origin: [13.5, 24.5] });
}

function buildUser(t) {
  const [shoulders, collar, head] = userBuild.firstElementChild.children;
  const shouldersShown = spring(t, USER_AT, 0.55, 0.6);
  pose(shoulders, { scaleX: mix(0.6, 1, shouldersShown), scaleY: shouldersShown, origin: [16, 29.5] });
  pose(collar, { scaleY: spring(t, USER_AT + 0.4, 0.45, 0.5), origin: [16, 18.5] });
  const headShown = spring(t, USER_AT + 0.15, 0.6, 0.5);
  pose(head, { y: mix(8, 0, headShown), scale: headShown, origin: [16, 9.5] });
}

function placeIconBuilds(t) {
  const badgeShown = spring(t, BADGE_AT, 0.45, 0.45);
  pose(folderBuild, { x: 175.5, y: 114, scale: ICON_SCALE });
  pose(invoiceBuild, { x: 610.5, y: 114, scale: ICON_SCALE });
  pose(userBuild, { x: 1045.5, y: 114, scale: ICON_SCALE });
  pose(badgeBuild, { x: 610.5, y: 114, scale: ICON_SCALE });
  pose(badgeBuild.firstElementChild, { scale: badgeShown, rotate: mix(-50, 0, badgeShown), origin: [24.5, 24.5] });
}

function drawTile(tile, t) {
  const { home } = tile;
  const distance = Math.hypot(home.x - 1413, home.y - 72) / 435;
  const shown = distance === 0 ? 1 : spring(t, SURFACE_AT + 0.05 + distance * 0.07, 0.6, 0.7);
  const merged = spring(t, ICONS_EXIT_AT + 0.08, 0.5, 0.82);
  setBox(tile.rect, mixBox(home, ONE_LINE_BAR, merged));
  pose(tile.node, { scale: shown, origin: [home.x + home.width / 2, home.y + home.height / 2] });
  pose(tile.art, {
    scale: 1 - 0.5 * glide(t, ICONS_EXIT_AT, 0.25),
    opacity: 1 - glide(t, ICONS_EXIT_AT, 0.18),
    origin: [home.x + home.width / 2, home.y + home.height / 2],
  });
}

function drawIcons(t) {
  const camera = aimIconCamera(t);
  iconWorld.setAttribute('transform', `translate(960 ${camera.screenY}) scale(${camera.zoom}) translate(${-camera.x} ${-camera.y})`);
  iconBuild.style.display = t < ICON_SET_AT ? '' : 'none';
  iconSet.style.display = t < ICON_SET_AT ? 'none' : '';
  placeIconBuilds(t);
  buildFolder(t);
  buildInvoice(t);
  buildUser(t);
  for (const tile of tiles) drawTile(tile, t);
  drawPrompt(iconsPrompt, t, {
    typeAt: ICONS_TYPE_AT,
    sendAt: ICONS_SEND_AT,
    box: t < ICONS_SEND_AT
      ? mixBox({ x: 960, y: 540, width: 0, height: 0, radius: 0 }, TWO_LINE_BAR, spring(t, 0.08, 0.5, 0.75))
      : dockPrompt(iconsPrompt, t, ICONS_SEND_AT),
  });
  leaveDock(iconsPrompt, t, DIVE_AT);
  drawCaption(iconsCaption, t, FOLDER_AT + 0.28, DIVE_AT);
}
