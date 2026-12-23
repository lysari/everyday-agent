const PROMPT_AT = 1.4;
const OPEN_AT = 0.2;
const TYPE_AT = 0.45;
const TYPING_SPEED = 20;
const SEND_AT = 2.55;
const SOURCE_AT = PROMPT_AT + SEND_AT + 0.1;
const MEASURE_TIMES = { size: 4.85, corners: 5.6, spacing: 6.35, colours: 7.1 };
const SWATCH_PACE = 0.15;
const BUILD_AT = 9.7;
const PIECES_AT = 10.45;
const PIECE_PACE = 0.1;
const PROVE_AT = 12.55;
const SCAN_AT = 13.95;
const MISSED_AT = 15.1;
const FIX_AT = 17.7;
const RESCAN_AT = 18.3;
const SAVE_AT = 20.1;
const EXIT_AT = 23.1;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.9;
const SCAN_TIME = 0.95;
const TICKET = { width: 960, height: 640 };
const ATTACHED = { x: 384, y: 540, scale: 0.2 };
const SOURCE = { x: 608, y: 464, scale: 1 };
const THUMBNAIL = { x: 272, y: 436, scale: 0.32 };
const BUILT = { x: 960, y: 464, scale: 1 };
const SAVED_SOURCE = { x: 397, y: 552, scale: 0.52 };
const SAVED_COPY = { x: 990, y: 552, scale: 0.52 };
const SAVED_PROOF = { x: 1524, y: 552, scale: 0.52 };
const SHEET = { x: 1160, y: 64, width: 696, height: 800, radius: 72 };
const BOARD = { x: 64, y: 64, width: 1792, height: 800, radius: 72 };
const BUTTON_ERROR = 32;
const CELL = 80;

const cloneScene = document.getElementById('clone');
const clonePrompt = readPrompt('clone-prompt', ONE_LINE_BAR);
const attachedCard = document.getElementById('attached-card');
const board = document.getElementById('board');
const boardGrid = document.getElementById('board-grid');
const sheetWords = document.getElementById('sheet-words');
const [sizeWords, cornersWords, spacingWords, coloursWords] = document.querySelectorAll('.measurement');
const [widthLine, heightLine, cornerLines, spacingLines] = [...document.querySelectorAll('.measure-line')].map(readStrokes);
const swatches = [...document.querySelectorAll('.swatch')].map((node, index) => ({
  node,
  index,
  x: Number(node.dataset.x),
  y: Number(node.dataset.y),
  laneX: Number(node.dataset.laneX),
  slot: 4 - index,
}));
const sourceLabel = document.getElementById('source-label');
const blueprint = document.getElementById('blueprint');
const blueprintLines = readStrokes(blueprint);
const sourceCard = document.getElementById('source-card');
const builtCard = document.getElementById('built-card');
const builtPaper = builtCard.querySelector('.ticket-paper');
const builtButton = builtCard.querySelector('.ticket-button');
const builtPieces = readPieces(builtCard);
const checks = document.getElementById('checks');
const scanned = document.querySelector('#scanned rect');
const matchedCells = document.getElementById('matched-cells');
const mendedCells = document.getElementById('mended-cells');
const missedCells = document.getElementById('missed-cells');
const rightPlace = document.getElementById('right-place');
const missedFrame = document.getElementById('missed-frame');
const scanBar = document.getElementById('scan-bar');
const proofCard = document.getElementById('proof-card');
const proofPath = document.getElementById('proof-path');
const [sourcePanel, resultPanel] = document.querySelectorAll('.proof-panel');
const copyBadge = document.getElementById('copy-badge');
const askCaption = document.getElementById('ask-caption');
const understandCaption = document.getElementById('understand-caption');
const buildCaption = document.getElementById('build-caption');
const proveCaption = document.getElementById('prove-caption');
const missedCaption = document.getElementById('missed-caption');
const fixedCaption = document.getElementById('fixed-caption');
const savedCaption = document.getElementById('saved-caption');
const missedColours = [readColour('danger'), readColour('success')];
const backdropStops = [
  { colour: readColour('backdrop-peach') },
  { at: SOURCE_AT, colour: readColour('backdrop-pink') },
  { at: BUILD_AT, colour: readColour('backdrop-peach') },
  { at: PROVE_AT, colour: readColour('backdrop-lemon') },
  { at: EXIT_AT, colour: readColour('backdrop-peach') },
];

drawCellLines();

function readStrokes(node) {
  const strokes = [...node.children];
  strokes.forEach((stroke) => stroke.setAttribute('pathLength', 1));
  return { node, strokes };
}

function drawCellLines() {
  const columns = Array.from({ length: TICKET.width / CELL - 1 }, (_, index) => `M${(index + 1) * CELL} 0V${TICKET.height}`);
  const rows = Array.from({ length: TICKET.height / CELL - 1 }, (_, index) => `M0 ${(index + 1) * CELL}H${TICKET.width}`);
  document.querySelectorAll('.cell-lines').forEach((lines) => lines.setAttribute('d', [...columns, ...rows].join('')));
}

function placeCard(node, { x, y, scale }, opacity = 1) {
  pose(node, { x: x - TICKET.width / 2, y: y - TICKET.height / 2, scale, origin: [TICKET.width / 2, TICKET.height / 2], opacity });
}

function movePlace(from, to, progress) {
  return { x: mix(from.x, to.x, progress), y: mix(from.y, to.y, progress), scale: Math.max(0, mix(from.scale, to.scale, progress)) };
}

function drawStrokes({ node, strokes }, t, startAt, leaveAt, pace = 0) {
  node.style.opacity = 1 - glide(t, leaveAt, 0.15);
  strokes.forEach((stroke, index) => {
    const drawn = glide(t, startAt + index * pace, 0.5);
    stroke.style.strokeDashoffset = 1 - drawn;
    stroke.style.opacity = drawn > 0 ? 1 : 0;
  });
}

function drawAttached(t) {
  const promptTime = t - PROMPT_AT;
  const box = placePrompt(clonePrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  drawPrompt(clonePrompt, promptTime, { typeAt: TYPE_AT, sendAt: SEND_AT, box, charactersPerSecond: TYPING_SPEED });
  leaveDock(clonePrompt, t, EXIT_AT);
  const shown = spring(t, PROMPT_AT + OPEN_AT + 0.12, 0.45, 0.7);
  placeCard(attachedCard, { ...ATTACHED, scale: ATTACHED.scale * shown });
  attachedCard.style.display = t < SOURCE_AT ? '' : 'none';
}

function drawBoard(t) {
  const seed = { x: 1508, y: 464, width: 0, height: 0, radius: 0 };
  const sheet = mixBox(seed, SHEET, spring(t, SOURCE_AT + 0.3, 0.55, 0.8));
  const widened = mixBox(sheet, BOARD, spring(t, BUILD_AT, 0.6, 0.85));
  const box = mixBox(widened, CENTRE, glide(t, EXIT_AT + 0.04, 0.2));
  setBox(board, box);
  setBox(boardGrid, box);
  sheetWords.style.opacity = glide(t, SOURCE_AT + 0.6, 0.25) - glide(t, BUILD_AT - 0.05, 0.12);
}

function drawMeasurements(t) {
  const { size, corners, spacing, colours } = MEASURE_TIMES;
  drawStrokes(widthLine, t, size, BUILD_AT - 0.05);
  drawStrokes(heightLine, t, size + 0.1, BUILD_AT - 0.05);
  drawStrokes(cornerLines, t, corners, BUILD_AT - 0.05, 0.06);
  drawStrokes(spacingLines, t, spacing, BUILD_AT - 0.05, 0.08);
  drawMeasurement(sizeWords, t, size + 0.3);
  drawMeasurement(cornersWords, t, corners + 0.3);
  drawMeasurement(spacingWords, t, spacing + 0.3);
  drawMeasurement(coloursWords, t, colours);
}

function drawMeasurement(words, t, showAt) {
  const shown = glide(t, showAt, 0.4);
  pose(words, { x: mix(-30, 0, shown), opacity: shown });
}

function drawSwatch({ node, index, x, y, laneX, slot }, t) {
  const pickAt = MEASURE_TIMES.colours + 0.1 + index * SWATCH_PACE;
  const picked = spring(t, pickAt, 0.35, 0.6);
  const loweredY = mix(y, 758, glide(t, pickAt + 0.38, 0.5));
  const pickedX = mix(x, laneX, glide(t, pickAt + 0.25, 0.25));
  const filed = spring(t, pickAt + 0.66, 0.5, 0.88);
  const docked = spring(t, BUILD_AT + index * 0.03, 0.6, 0.85);
  const sheetX = mix(pickedX, 1254 + slot * 127, filed);
  const left = glide(t, PROVE_AT + index * 0.02, 0.2);
  pose(node, {
    x: mix(sheetX, 1648, docked),
    y: mix(loweredY, 264 + index * 100, docked),
    scale: mix(1, 0.8, docked) * picked * (1 - left),
  });
}

function drawSource(t) {
  const arrived = spring(t, SOURCE_AT, 0.48, 0.88);
  const tucked = spring(t, BUILD_AT, 0.5, 0.88);
  const overlaid = spring(t, PROVE_AT + 0.1, 0.5, 0.9);
  const saved = spring(t, SAVE_AT, 0.42, 0.9);
  const measured = movePlace(ATTACHED, SOURCE, arrived);
  const laid = movePlace(movePlace(measured, THUMBNAIL, tucked), BUILT, overlaid);
  const faded = 0.5 * glide(t, PROVE_AT + 0.05, 0.4) + 0.5 * glide(t, MISSED_AT, 0.25) - glide(t, SAVE_AT, 0.2);
  placeCard(sourceCard, movePlace(laid, SAVED_SOURCE, saved), 1 - faded - glide(t, EXIT_AT, 0.12));
  sourceCard.style.display = t < SOURCE_AT ? 'none' : '';
  sourceLabel.style.opacity = glide(t, BUILD_AT + 0.4, 0.25) - glide(t, PROVE_AT, 0.12);
}

function placeBuilt(t) {
  return movePlace(BUILT, SAVED_COPY, spring(t, SAVE_AT, 0.42, 0.9));
}

function drawBuilt(t) {
  const place = placeBuilt(t);
  const left = glide(t, EXIT_AT, 0.12);
  placeCard(blueprint, place);
  drawStrokes(blueprintLines, t, BUILD_AT + 0.35, PROVE_AT - 0.4, 0.05);
  placeCard(builtCard, place, 1 - left);
  builtPaper.style.opacity = glide(t, PIECES_AT, 0.3);
  builtPieces.forEach((piece, index) => assemblePiece(piece, t, PIECES_AT + 0.2 + index * PIECE_PACE));
  pose(builtButton, { y: BUTTON_ERROR * (1 - spring(t, FIX_AT, 0.5, 0.6)) });
}

function drawChecks(t) {
  const isAgain = t >= RESCAN_AT;
  const scanAt = isAgain ? RESCAN_AT : SCAN_AT;
  const progress = clamp((t - scanAt) / SCAN_TIME, 0, 1);
  const travelled = progress * progress * (3 - 2 * progress);
  const barX = mix(-60, TICKET.width + 60, travelled);
  placeCard(checks, placeBuilt(t), glide(t, SCAN_AT - 0.4, 0.3) - glide(t, SAVE_AT, 0.12));
  scanned.setAttribute('width', barX + 60);
  pose(scanBar, { x: barX, opacity: Math.min(glide(t, scanAt, 0.15), 1 - glide(t, scanAt + SCAN_TIME - 0.12, 0.12)) });
  matchedCells.style.opacity = isAgain ? 1 : 1 - glide(t, MISSED_AT, 0.25);
  mendedCells.style.opacity = isAgain ? 1 : 0;
  missedCells.style.opacity = isAgain ? 0 : 1 - glide(t, FIX_AT + 0.15, 0.3);
  drawMissed(t);
}

function drawMissed(t) {
  const colour = mixColours(t, [{ colour: missedColours[0] }, { at: RESCAN_AT + 0.75, colour: missedColours[1] }], 0.25);
  const cleared = glide(t, RESCAN_AT + 1.1, 0.3);
  missedFrame.setAttribute('stroke', colour);
  const framed = spring(t, MISSED_AT, 0.45, 0.55);
  pose(missedFrame, { scale: mix(1.25, 1, framed), origin: [760, 520], opacity: glide(t, MISSED_AT, 0.12) - cleared });
  rightPlace.style.opacity = glide(t, MISSED_AT + 0.3, 0.3) - glide(t, FIX_AT + 0.25, 0.25);
}

function drawSaved(t) {
  const left = glide(t, EXIT_AT, 0.12);
  const shown = glide(t, SAVE_AT + 0.2, 0.3) - left;
  pose(proofPath, { x: mix(-40, 0, spring(t, SAVE_AT + 0.2, 0.5, 0.85)), opacity: shown });
  pose(sourcePanel, { y: mix(24, 0, spring(t, SAVE_AT + 0.3, 0.55, 0.85)), opacity: glide(t, SAVE_AT + 0.3, 0.25) - left });
  pose(resultPanel, { y: mix(24, 0, spring(t, SAVE_AT + 0.37, 0.55, 0.85)), opacity: glide(t, SAVE_AT + 0.37, 0.25) - left });
  const copied = spring(t, SAVE_AT + 0.55, 0.42, 0.9);
  placeCard(proofCard, movePlace(SAVED_COPY, SAVED_PROOF, copied), (t < SAVE_AT + 0.55 ? 0 : 1) - left);
  const stamped = spring(t, SAVE_AT + 1, 0.42, 0.5);
  pose(copyBadge, { x: 1222, y: 706, rotate: mix(-50, 0, stamped), scale: stamped, opacity: 1 - left });
}

function drawCaptions(t) {
  drawCaption(askCaption, t, PROMPT_AT + 0.2, SOURCE_AT - 0.1);
  drawCaption(understandCaption, t, SOURCE_AT + 0.25, BUILD_AT - 0.05);
  drawCaption(buildCaption, t, BUILD_AT + 0.2, PROVE_AT - 0.05);
  drawCaption(proveCaption, t, PROVE_AT + 0.2, MISSED_AT);
  drawCaption(missedCaption, t, MISSED_AT + 0.2, FIX_AT);
  drawCaption(fixedCaption, t, FIX_AT + 0.12, SAVE_AT);
  drawCaption(savedCaption, t, SAVE_AT + 0.2, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(cloneScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  drawAttached(t);
  drawBoard(t);
  drawMeasurements(t);
  for (const swatch of swatches) drawSwatch(swatch, t);
  drawSource(t);
  drawBuilt(t);
  drawChecks(t);
  drawSaved(t);
  drawCaptions(t);
}
