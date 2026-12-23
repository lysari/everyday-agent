const PROMPT_AT = 1.4;
const OPEN_AT = 0.2;
const TYPE_AT = 0.45;
const TYPING_SPEED = 20;
const SEND_AT = 2.3;
const FOLDER_AT = PROMPT_AT + SEND_AT + 0.1;
const FLAP_AT = 4.3;
const LIFT_AT = 4.6;
const LIFT_PACE = 0.72;
const QUESTION_AT = 9.7;
const PICK_AT = 13.3;
const WRITE_AT = 14.1;
const POINT_AT = 18;
const DIRECTIVE_AT = POINT_AT + 0.3;
const LINK_AT = DIRECTIVE_AT + 0.85;
const EXIT_AT = 20.9;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.9;
const CELL = { width: 576, height: 384, radius: 64 };
const TILE = { y: 64, width: 144, height: 144, radius: 44 };
const KEEP = { x: 64, y: 344, width: 880, height: 520, radius: 72 };
const RESTRUCTURE = { ...KEEP, x: 976 };
const PAGE = { x: 64, y: 64, width: 1172, height: 800, radius: 72 };
const PAGE_SHIFT_TO_CENTRE = 310;
const DIRECTIVE = { x: 1396, y: 264, width: 460, height: 424, radius: 72 };
const ROW_ICON = { x: 156, size: 80 };
const FIRST_ROW_Y = 256;
const ROW_STEP = 104;
const FOLDER_BOTTOM = 27.5;

const initScene = document.getElementById('init');
const initPrompt = readPrompt('init-prompt', ONE_LINE_BAR);
const folderBehind = document.getElementById('folder-behind');
const folderBefore = document.getElementById('folder-before');
const [, , hiddenFlap, hiddenLabel] = folderBehind.firstElementChild.children;
const [hiddenBack, hiddenPaper, flap, flapLabel] = folderBefore.firstElementChild.children;
const pickedBadge = folderBefore.querySelector('use');
const findings = [...document.querySelectorAll('.finding')].map((node, index) => ({
  index,
  liftAt: LIFT_AT + index * LIFT_PACE,
  cell: { ...CELL, x: Number(node.dataset.x), y: Number(node.dataset.y) },
  tile: { ...TILE, x: 536 + index * 176 },
  rowY: FIRST_ROW_Y + index * ROW_STEP,
  box: node.querySelector('.finding-box'),
  words: node.querySelector('.finding-words'),
  icon: node.querySelector('.finding-icon'),
}));
const keepBox = document.getElementById('keep-box');
const keepWords = document.getElementById('keep-words');
const restructureBox = document.getElementById('restructure-box');
const restructureWords = document.getElementById('restructure-words');
const restructureFolder = document.getElementById('restructure-folder');
const question = document.getElementById('question');
const initPointer = document.getElementById('init-pointer');
const documentTitle = document.getElementById('document-title');
const documentBook = document.getElementById('document-book');
const documentRows = [...document.querySelectorAll('.document-row')];
const directive = document.getElementById('directive');
const directiveLink = document.getElementById('directive-link');
const directiveTip = document.getElementById('directive-tip');
const directiveAgent = document.getElementById('directive-agent');
const directiveWords = document.getElementById('directive-words');
const readCaption = document.getElementById('read-caption');
const askCaption = document.getElementById('ask-caption');
const writeCaption = document.getElementById('write-caption');
const pointCaption = document.getElementById('point-caption');
const keepTint = [readColour('surface'), readColour('picked-tint')];
const backdropStops = [
  { colour: readColour('backdrop-aqua') },
  { at: FOLDER_AT, colour: readColour('backdrop-sky') },
  { at: QUESTION_AT, colour: readColour('backdrop-lilac') },
  { at: WRITE_AT, colour: readColour('backdrop-sky') },
  { at: POINT_AT, colour: readColour('backdrop-aqua') },
];

hiddenFlap.style.display = 'none';
hiddenLabel.style.display = 'none';
hiddenBack.style.display = 'none';
hiddenPaper.style.display = 'none';

function placeIcon(node, { x, y, size, rotate = 0, opacity = 1 }) {
  pose(node, { x: x - 16, y: y - 16, rotate, scale: Math.max(0, size) / 32, origin: [16, 16], opacity });
}

function mixSpot(from, to, progress) {
  return { x: mix(from.x, to.x, progress), y: mix(from.y, to.y, progress), size: mix(from.size, to.size, progress) };
}

function findPageShift(t) {
  return PAGE_SHIFT_TO_CENTRE * (1 - spring(t, POINT_AT, 0.6, 0.85));
}

function findFolder(t) {
  const arrived = { x: 960, y: 470, size: 720 };
  const resting = { x: 960, y: 672, size: 430 };
  const option = { x: 504, y: 510, size: 250 };
  const row = { x: ROW_ICON.x + findPageShift(t), y: FIRST_ROW_Y + 5 * ROW_STEP, size: ROW_ICON.size };
  const settled = mixSpot(arrived, resting, spring(t, LIFT_AT - 0.05, 0.6, 0.85));
  const chosen = mixSpot(settled, option, spring(t, QUESTION_AT + 0.05, 0.6, 0.85));
  return mixSpot(chosen, row, spring(t, WRITE_AT + 0.05, 0.6, 0.85));
}

function drawFolder(t, folder) {
  const shown = spring(t, FOLDER_AT, 0.55, 0.62) - glide(t, EXIT_AT, 0.18);
  const placed = { ...folder, size: folder.size * shown, rotate: mix(-18, 0, spring(t, FOLDER_AT, 0.6, 0.55)) };
  placeIcon(folderBehind, placed);
  placeIcon(folderBefore, placed);
  const opened = spring(t, FLAP_AT, 0.45, 0.6) - spring(t, QUESTION_AT, 0.4, 0.8);
  const nudge = findings.reduce((total, { liftAt }) => total + glide(t, liftAt - 0.05, 0.1) - glide(t, liftAt + 0.08, 0.25), 0);
  const lean = { scaleX: 1 + 0.12 * opened, scaleY: 1 - 0.3 * opened - 0.08 * nudge, origin: [16, FOLDER_BOTTOM] };
  pose(flap, lean);
  pose(flapLabel, lean);
  const picked = spring(t, PICK_AT + 0.08, 0.4, 0.5);
  pose(pickedBadge, { scale: picked, rotate: mix(-50, 0, picked), origin: [24.5, 24.5] });
}

function findFindingBox(finding, t, folder) {
  const inside = { x: folder.x - 100, y: folder.y - 40, width: 200, height: 130, radius: 28 };
  const above = { x: folder.x - 150, y: folder.y - folder.size * 0.36 - 190, width: 300, height: 200, radius: 40 };
  const lifted = mixBox(inside, above, glide(t, finding.liftAt, 0.34));
  const placed = mixBox(lifted, finding.cell, spring(t, finding.liftAt + 0.16, 0.55, 0.8));
  return mixBox(placed, finding.tile, spring(t, QUESTION_AT + 0.04 + finding.index * 0.03, 0.55, 0.84));
}

function drawFinding(finding, t, folder) {
  const { index, liftAt, rowY } = finding;
  const box = findFindingBox(finding, t, folder);
  const placed = spring(t, liftAt + 0.16, 0.55, 0.8);
  const gathered = spring(t, QUESTION_AT + 0.04 + index * 0.03, 0.55, 0.84);
  const written = spring(t, WRITE_AT + 0.08 + index * 0.05, 0.6, 0.85);
  const isLifted = t >= liftAt ? 1 : 0;
  setBox(finding.box, box);
  finding.box.style.opacity = isLifted * (1 - glide(t, WRITE_AT, 0.2));
  pose(finding.words, {
    x: box.x + 56,
    y: box.y,
    opacity: glide(t, liftAt + 0.36, 0.25) - glide(t, QUESTION_AT, 0.12),
  });
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2, size: 104 };
  const corner = { x: box.x + 124, y: box.y + 124, size: 144 };
  const onCard = mixSpot(mixSpot(middle, corner, placed), middle, gathered);
  const spot = mixSpot(onCard, { x: ROW_ICON.x + findPageShift(t), y: rowY, size: ROW_ICON.size }, written);
  placeIcon(finding.icon, { ...spot, size: spot.size * (1 - glide(t, EXIT_AT, 0.18)), opacity: isLifted });
}

function drawKeep(t) {
  const seed = { x: 504, y: 604, width: 0, height: 0, radius: 0 };
  const shown = spring(t, QUESTION_AT + 0.8, 0.5, 0.8);
  const press = glide(t, PICK_AT - 0.1, 0.1) - glide(t, PICK_AT, 0.25);
  const pressed = { ...KEEP, x: KEEP.x - 6, y: KEEP.y + 5, width: KEEP.width + 12, height: KEEP.height - 10 };
  const option = mixBox(mixBox(seed, KEEP, shown), pressed, press);
  const page = mixBox(option, { ...PAGE, x: PAGE.x + findPageShift(t) }, spring(t, WRITE_AT, 0.6, 0.85));
  setBox(keepBox, mixBox(page, CENTRE, glide(t, EXIT_AT + 0.04, 0.2)));
  keepBox.setAttribute('fill', mixColours(t, [
    { colour: keepTint[0] },
    { at: PICK_AT, colour: keepTint[1] },
    { at: WRITE_AT, colour: keepTint[0] },
  ], 0.3));
  pose(keepWords, { y: mix(30, 0, shown), opacity: glide(t, QUESTION_AT + 1, 0.25) - glide(t, WRITE_AT, 0.12) });
}

function drawRestructure(t) {
  const leaveAt = PICK_AT + 0.12;
  const seed = { x: 1416, y: 604, width: 0, height: 0, radius: 0 };
  const shown = spring(t, QUESTION_AT + 1.6, 0.5, 0.8);
  setBox(restructureBox, mixBox(mixBox(seed, RESTRUCTURE, shown), seed, glide(t, leaveAt + 0.06, 0.3)));
  pose(restructureWords, { y: mix(30, 0, shown), opacity: glide(t, QUESTION_AT + 1.8, 0.25) - glide(t, leaveAt, 0.12) });
  placeIcon(restructureFolder, { x: 1416, y: 510, size: 250 * spring(t, QUESTION_AT + 1.7, 0.45, 0.6) * (1 - glide(t, leaveAt, 0.2)) });
}

function drawQuestion(t) {
  const entered = glide(t, QUESTION_AT + 0.35, 0.4);
  pose(question, { y: mix(30, 0, entered), opacity: entered - glide(t, WRITE_AT - 0.05, 0.12) });
  const arrived = glide(t, PICK_AT - 0.8, 0.65);
  const press = glide(t, PICK_AT - 0.1, 0.1) - glide(t, PICK_AT, 0.2);
  pose(initPointer, {
    x: mix(1980, 724, arrived),
    y: mix(490, 520, arrived),
    scale: 1 - 0.16 * press,
    opacity: glide(t, PICK_AT - 0.8, 0.12) - glide(t, WRITE_AT - 0.15, 0.18),
  });
}

function drawDocument(t) {
  const shift = findPageShift(t);
  const left = glide(t, EXIT_AT, 0.12);
  pose(documentTitle, { x: shift + mix(40, 0, spring(t, WRITE_AT + 0.45, 0.5, 0.85)), opacity: glide(t, WRITE_AT + 0.45, 0.25) - left });
  const hop = glide(t, LINK_AT + 0.35, 0.15) - spring(t, LINK_AT + 0.45, 0.4, 0.45);
  placeIcon(documentBook, {
    x: ROW_ICON.x + shift,
    y: 146,
    size: 96 * spring(t, WRITE_AT + 0.4, 0.45, 0.6) * (1 + 0.24 * hop) * (1 - glide(t, EXIT_AT, 0.18)),
  });
  documentRows.forEach((row, index) => {
    const enterAt = WRITE_AT + 0.7 + index * 0.28;
    pose(row, { x: shift + mix(40, 0, spring(t, enterAt, 0.5, 0.85)), opacity: glide(t, enterAt, 0.25) - left });
  });
}

function drawDirective(t) {
  const left = glide(t, EXIT_AT, 0.12);
  const seed = { x: 1626, y: 476, width: 0, height: 0, radius: 0 };
  const grown = mixBox(seed, DIRECTIVE, spring(t, DIRECTIVE_AT, 0.5, 0.78));
  setBox(directive, mixBox(grown, CENTRE, glide(t, EXIT_AT + 0.04, 0.2)));
  placeIcon(directiveAgent, {
    x: 1626,
    y: 400,
    size: 200 * spring(t, DIRECTIVE_AT + 0.14, 0.45, 0.6) * (1 - glide(t, EXIT_AT, 0.18)),
  });
  pose(directiveWords, { y: mix(30, 0, spring(t, DIRECTIVE_AT + 0.22, 0.5, 0.8)), opacity: glide(t, DIRECTIVE_AT + 0.24, 0.25) - left });
  const drawn = glide(t, LINK_AT, 0.4);
  directiveLink.setAttribute('stroke-dashoffset', 1 - drawn);
  directiveLink.style.opacity = drawn > 0.04 ? 1 - left : 0;
  pose(directiveTip, { x: mix(1372, 1272, drawn), y: 476, scale: glide(t, LINK_AT, 0.2), opacity: 1 - left });
}

function drawCaptions(t) {
  drawCaption(readCaption, t, LIFT_AT - 0.2, QUESTION_AT - 0.05);
  drawCaption(askCaption, t, QUESTION_AT + 0.2, WRITE_AT - 0.05);
  drawCaption(writeCaption, t, WRITE_AT + 0.25, POINT_AT - 0.05);
  drawCaption(pointCaption, t, POINT_AT + 0.25, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(initScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  const promptTime = t - PROMPT_AT;
  const box = placePrompt(initPrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  drawPrompt(initPrompt, promptTime, { typeAt: TYPE_AT, sendAt: SEND_AT, box, charactersPerSecond: TYPING_SPEED });
  leaveDock(initPrompt, t, EXIT_AT);
  const folder = findFolder(t);
  drawKeep(t);
  drawRestructure(t);
  drawQuestion(t);
  drawDocument(t);
  drawFolder(t, folder);
  for (const finding of findings) drawFinding(finding, t, folder);
  drawDirective(t);
  drawCaptions(t);
}
