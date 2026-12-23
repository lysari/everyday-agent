const CLONE_TYPE_AT = 0.4;
const CLONE_SEND_AT = 1.6;
const DIVIDER_AT = 1.95;
const THUMBNAIL_LANDED_AT = 3;
const ASSEMBLE_AT = 2.35;
const OVERLAY_AT = 4.75;
const WIPE_OUT_AT = 6.95;
const CHECK_AT = 7.35;
const CLONE_EXIT_AT = 9.2;
const GRID_COLUMNS = 6;
const GRID_ROWS = 7;
const SCREEN_SCALE = 0.92;
const SCREEN = { x: 610.4, y: 66, width: 760 * SCREEN_SCALE, height: 880 * SCREEN_SCALE, radius: 72 * SCREEN_SCALE };

const clonePrompt = readPrompt('clone-prompt', ONE_LINE_BAR);
const cloneThumbnail = document.getElementById('clone-thumbnail');
const sendArrow = document.getElementById('send-arrow');
const wipeArrow = document.getElementById('wipe-arrow');
const inputHalf = document.getElementById('input-half');
const outputHalf = document.getElementById('output-half');
const inputScreen = document.getElementById('input-screen');
const outputScreen = document.getElementById('output-screen');
const outputPieces = [...outputScreen.querySelectorAll('[data-from]')].map((node) => ({ node, from: node.dataset.from, bounds: node.getBBox() }));
const outputPaper = outputScreen.querySelector('.plant-paper');
const inputSide = document.querySelector('#input-side rect');
const outputSide = document.querySelector('#output-side rect');
const cloneOutputBackdrop = document.getElementById('clone-output-backdrop');
const dividerLine = document.getElementById('divider-line');
const checkGrid = document.getElementById('check-grid');
const cloneExit = document.getElementById('clone-exit');
const cloneBadge = document.getElementById('clone-badge');
const inputCaption = document.getElementById('input-caption');
const outputCaption = document.getElementById('output-caption');
const checkCaption = document.getElementById('check-caption');
const checkCells = createCheckCells();
const openingColour = readColour('backdrop-icon-set');
const outputColour = readColour('backdrop-output');

function createCheckCells() {
  const cell = document.getElementById('check-cell');
  cell.remove();
  const width = SCREEN.width / GRID_COLUMNS;
  const height = SCREEN.height / GRID_ROWS;
  return Array.from({ length: GRID_COLUMNS * GRID_ROWS }, (_, index) => {
    const column = index % GRID_COLUMNS;
    const row = Math.floor(index / GRID_COLUMNS);
    const node = cell.cloneNode(true);
    node.removeAttribute('id');
    checkGrid.append(node);
    return { node, column, row, x: SCREEN.x + (column + 0.5) * width, y: SCREEN.y + (row + 0.5) * height };
  });
}

function findDividerX(t) {
  let x = 960;
  x = mix(x, 665, glide(t, 5.25, 0.75));
  x = mix(x, 1265, glide(t, 6, 0.95));
  return mix(x, -80, glide(t, WIPE_OUT_AT, 0.9));
}

function drawScreens(t, dividerX) {
  const overlaid = spring(t, OVERLAY_AT, 0.65, 0.85);
  const arrived = spring(t, CLONE_SEND_AT + 0.1, 0.65, 0.78);
  const scale = mix(0.86, SCREEN_SCALE, overlaid);
  const centreY = mix(470, SCREEN.y + SCREEN.height / 2, overlaid);
  const thumbnailShown = spring(t, 0.08, 0.45, 0.6);
  const thumbnail = { x: 366, y: 540, scale: 0.17 * thumbnailShown };
  const input = { x: mix(480, 960, overlaid), y: centreY, scale };
  const flying = {
    x: mix(thumbnail.x, input.x, arrived),
    y: mix(thumbnail.y, input.y, arrived),
    scale: mix(thumbnail.scale, input.scale, arrived),
  };
  const placeScreen = ({ x, y, scale: size }) => `translate(${x} ${y}) scale(${size}) translate(-380 -440)`;
  cloneThumbnail.setAttribute('transform', placeScreen(flying));
  cloneThumbnail.style.display = t < THUMBNAIL_LANDED_AT ? '' : 'none';
  inputScreen.setAttribute('transform', placeScreen(input));
  inputHalf.style.display = t < THUMBNAIL_LANDED_AT ? 'none' : '';
  outputScreen.setAttribute('transform', placeScreen({ x: mix(1440, 960, overlaid), y: centreY, scale }));
  inputSide.setAttribute('width', Math.max(0, dividerX));
  outputSide.setAttribute('x', dividerX);
  cloneOutputBackdrop.setAttribute('x', dividerX);
  cloneOutputBackdrop.setAttribute('width', 1920 - dividerX);
}

function assemblePiece({ node, from, bounds }, t, index) {
  const shown = spring(t, ASSEMBLE_AT + 0.12 + index * 0.1, 0.5, 0.62);
  const centreX = bounds.x + bounds.width / 2;
  const centreY = bounds.y + bounds.height / 2;
  if (from === 'top') pose(node, { scaleY: shown, origin: [0, 0] });
  if (from === 'left') pose(node, { scaleX: shown, origin: [0, centreY] });
  if (from === 'stem') pose(node, { scale: shown, rotate: mix(-14, 0, shown), origin: [380, 340] });
  if (from === 'bottom') pose(node, { scaleY: shown, origin: [centreX, bounds.y + bounds.height] });
  if (from === 'centre') pose(node, { scale: shown, origin: [centreX, centreY] });
  if (from === 'line') pose(node, { y: mix(40, 0, shown), opacity: glide(t, ASSEMBLE_AT + 0.12 + index * 0.1, 0.2) });
}

function drawDivider(t, dividerX) {
  const drawn = glide(t, DIVIDER_AT, 0.6);
  setBox(dividerLine, { x: dividerX - 2, y: 984 * (1 - drawn), width: 4, height: 1080 * drawn, radius: 0 });
  const collapsed = spring(t, CLONE_SEND_AT + 0.1, 0.5, 0.85);
  const handle = { x: dividerX, y: 984, width: 0, height: 0, radius: 0 };
  drawPrompt(clonePrompt, t, { typeAt: CLONE_TYPE_AT, sendAt: CLONE_SEND_AT, box: mixBox(ONE_LINE_BAR, handle, collapsed) });
  clonePrompt.small.style.opacity = 0;
  const pressed = 0.12 * (glide(t, CLONE_SEND_AT - 0.12, 0.14) - glide(t, CLONE_SEND_AT, 0.2));
  pose(clonePrompt.send, {
    x: mix(ONE_LINE_BAR.x + ONE_LINE_BAR.width - 104, dividerX, collapsed),
    y: mix(ONE_LINE_BAR.y + ONE_LINE_BAR.height - 104, 984, collapsed),
    scale: mix(1 - pressed, 0.72, collapsed) * spring(t, 0.08, 0.4, 0.6),
  });
  const turned = spring(t, CLONE_SEND_AT + 0.15, 0.5, 0.7);
  const isWiping = glide(t, OVERLAY_AT + 0.1, 0.25);
  pose(sendArrow, { rotate: mix(0, 90, turned), opacity: 1 - isWiping });
  pose(wipeArrow, { scale: mix(0.5, 1, isWiping), opacity: isWiping });
}

function drawChecks(t) {
  for (const cell of checkCells) {
    const enterAt = CHECK_AT + (cell.column + cell.row) * 0.055;
    pose(cell.node, {
      x: cell.x,
      y: cell.y,
      scale: SCREEN_SCALE * Math.max(0, spring(t, enterAt, 0.35, 0.6) - glide(t, enterAt + 0.45, 0.25)),
    });
  }
  const badgeShown = spring(t, CHECK_AT + 1.05, 0.5, 0.48) - glide(t, CLONE_EXIT_AT, 0.25);
  pose(cloneBadge, { x: 1292, y: 858, scale: Math.max(0, badgeShown), rotate: mix(-50, 0, badgeShown) });
}

function drawClone(t) {
  const dividerX = findDividerX(t);
  drawScreens(t, dividerX);
  outputPaper.style.opacity = glide(t, ASSEMBLE_AT, 0.3);
  outputPieces.forEach((piece, index) => assemblePiece(piece, t, index));
  drawDivider(t, dividerX);
  cloneOutputBackdrop.setAttribute('fill', mixColours(t, [
    { colour: openingColour },
    { at: CLONE_SEND_AT + 0.1, colour: outputColour },
  ]));
  cloneOutputBackdrop.style.display = t < CLONE_SEND_AT ? 'none' : '';
  drawChecks(t);
  drawCaption(inputCaption, t, DIVIDER_AT + 0.15, WIPE_OUT_AT);
  drawCaption(outputCaption, t, ASSEMBLE_AT + 0.55, CHECK_AT);
  drawCaption(checkCaption, t, CHECK_AT + 0.25, CLONE_EXIT_AT);
  outputHalf.style.display = t < CLONE_EXIT_AT + 0.12 ? '' : 'none';
  setBox(cloneExit, mixBox(SCREEN, ONE_LINE_BAR, spring(t, CLONE_EXIT_AT + 0.12, 0.45, 0.82)));
  cloneExit.style.opacity = glide(t, CLONE_EXIT_AT, 0.12);
}
