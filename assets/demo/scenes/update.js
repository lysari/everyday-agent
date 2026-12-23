const PROMPT_AT = 1.4;
const OPEN_AT = 0.2;
const TYPE_AT = 0.45;
const TYPING_SPEED = 21;
const SEND_AT = 3.2;
const SPOKEN_AT = PROMPT_AT + SEND_AT + 0.1;
const WORDING_AT = 5.6;
const SEARCH_AT = 9.1;
const VISIT_TIMES = [10.1, 10.8, 11.5];
const FILE_AT = 12.9;
const DROP_AT = 14.3;
const CLOSE_AT = 15.7;
const SUNK_AT = CLOSE_AT + 0.5;
const RUN_AT = 16.7;
const CODE_AT = 17.7;
const CODE_SPEED = 17;
const PROOF_AT = 20.1;
const EXIT_AT = 23.1;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.9;
const SPOKEN = { x: 96, y: 269, width: 760, height: 320, radius: 72 };
const SLIP = { x: 1040, y: 214, width: 784, height: 440, radius: 64 };
const SLIP_ASIDE = { ...SLIP, x: 64, y: 244 };
const SLIP_ABOVE = { x: 700, y: 70, width: 420, height: 260, radius: 40 };
const SLIP_FILED = { ...SLIP_ABOVE, y: 238 };
const DRAWER = { x: 1012, y: 96, width: 812, height: 230, radius: 36 };
const OPEN_DRAWER = { x: 412, y: 560, width: 1096, height: 304, radius: 56 };
const CLOSED_RISE = -248;
const PLATE = { width: 400, height: 118, radius: 28 };
const RULED = { x: 64, y: 64, width: 880, height: 800, radius: 72 };
const PLAIN = { ...RULED, x: 976 };
const SUNK_Y = 590;
const LENS_SIZE = 230;
const SEARCHED_X = 1748;

const updateScene = document.getElementById('update');
const updatePrompt = readPrompt('update-prompt', TWO_LINE_BAR);
const bubbleTail = document.getElementById('bubble-tail');
const spokenBox = document.getElementById('spoken-box');
const spokenWords = document.getElementById('spoken-words');
const wordingArrow = document.getElementById('wording-arrow');
const slip = document.getElementById('slip');
const slipWords = document.getElementById('slip-words');
const [slipChip, slipLead, slipCode, slipDetail] = slipWords.children;
const slipLines = document.getElementById('slip-lines');
const cabinetFrame = document.getElementById('cabinet-frame');
const drawers = [...document.querySelectorAll('.drawer')].map((node, index) => ({
  node,
  y: Number(node.dataset.y),
  visitAt: VISIT_TIMES[index + 1],
  name: node.querySelector('.drawer-name'),
  searched: node.querySelector('.searched'),
}));
const codingDrawer = document.getElementById('coding-drawer');
const codingPlate = document.getElementById('coding-plate');
const codingParts = document.getElementById('coding-parts');
const [codingName, codingHandle] = codingParts.children;
const codingSearched = document.getElementById('coding-searched');
const searchLens = document.getElementById('search-lens');
const shelves = [...document.querySelectorAll('.shelf')].map((node) => ({
  node,
  x: Number(node.dataset.x),
  y: Number(node.dataset.y),
}));
const shelfName = document.querySelector('.shelf-name');
const ruledBox = document.getElementById('ruled-box');
const plainBox = document.getElementById('plain-box');
const defaultFlag = document.getElementById('default-flag');
const runs = [...document.querySelectorAll('.run')].map((node) => ({
  node,
  x: Number(node.dataset.x),
  code: [...node.querySelectorAll('.run-line')].flatMap((line) => [...line.childNodes]).map((part) => ({ part, words: part.textContent })),
  mark: node.querySelector('.run-mark'),
  result: node.querySelector('.run-result'),
}));
const wordingCaption = document.getElementById('wording-caption');
const searchCaption = document.getElementById('search-caption');
const fileCaption = document.getElementById('file-caption');
const runCaption = document.getElementById('run-caption');
const proofCaption = document.getElementById('proof-caption');
const spokenTint = [readColour('surface'), readColour('spoken-tint')];
const backdropStops = [
  { colour: readColour('backdrop-pink') },
  { at: SPOKEN_AT, colour: readColour('backdrop-lilac') },
  { at: RUN_AT, colour: readColour('backdrop-sky') },
  { at: EXIT_AT, colour: readColour('backdrop-pink') },
];

function drawSpoken(t) {
  const left = glide(t, SEARCH_AT, 0.3);
  const centred = { ...SPOKEN, x: 580 };
  const formed = mixBox(TWO_LINE_BAR, centred, spring(t, SPOKEN_AT, 0.55, 0.8));
  const parked = mixBox(formed, SPOKEN, spring(t, WORDING_AT - 0.1, 0.55, 0.85));
  const seed = { x: 200, y: 640, width: 0, height: 0, radius: 0 };
  setBox(spokenBox, mixBox(parked, seed, glide(t, SEARCH_AT + 0.04, 0.3)));
  spokenBox.style.opacity = t < SPOKEN_AT ? 0 : 1;
  spokenBox.setAttribute('fill', mixColours(t, [{ colour: spokenTint[0] }, { at: SPOKEN_AT, colour: spokenTint[1] }], 0.3));
  pose(bubbleTail, { x: parked.x + 110, y: parked.y + parked.height - 6, scale: spring(t, SPOKEN_AT + 0.3, 0.4, 0.6) * (1 - left) });
  pose(spokenWords, { x: parked.x, y: parked.y, opacity: glide(t, SPOKEN_AT + 0.25, 0.25) - glide(t, SEARCH_AT, 0.12) });
  const pointed = glide(t, WORDING_AT + 0.15, 0.3);
  pose(wordingArrow, { x: 912 + mix(-30, 0, pointed), y: 432, opacity: pointed - glide(t, SEARCH_AT, 0.12) });
}

function findSlipBox(t) {
  const seed = { x: 1432, y: 434, width: 0, height: 0, radius: 0 };
  const written = mixBox(seed, SLIP, spring(t, WORDING_AT + 0.25, 0.5, 0.8));
  const aside = mixBox(written, SLIP_ASIDE, spring(t, SEARCH_AT + 0.12, 0.6, 0.85));
  const lifted = mixBox(aside, SLIP_ABOVE, spring(t, FILE_AT + 0.25, 0.6, 0.85));
  const filed = mixBox(lifted, SLIP_FILED, spring(t, DROP_AT, 0.45, 0.7));
  return { ...filed, y: mix(filed.y, SUNK_Y, glide(t, CLOSE_AT, 0.45)) };
}

function drawSlip(t) {
  const box = findSlipBox(t);
  setBox(slip, box);
  slip.style.opacity = t < SUNK_AT ? 1 : 0;
  pose(slipWords, { x: box.x, y: box.y, opacity: 1 - glide(t, FILE_AT + 0.1, 0.12) });
  slipLead.style.opacity = glide(t, WORDING_AT + 0.5, 0.25);
  slipCode.style.opacity = glide(t, WORDING_AT + 1, 0.25);
  slipDetail.style.opacity = glide(t, WORDING_AT + 1.7, 0.25);
  const flagged = spring(t, WORDING_AT + 1, 0.45, 0.7);
  pose(slipChip, { scaleX: flagged, origin: [44, 224], opacity: flagged });
  pose(slipLines, { x: box.x, y: box.y, opacity: glide(t, FILE_AT + 0.6, 0.2) - glide(t, CLOSE_AT + 0.1, 0.1) });
}

function drawCabinet(t) {
  const arrived = spring(t, SEARCH_AT + 0.25, 0.65, 0.85);
  const left = glide(t, FILE_AT + 0.05, 0.45);
  const x = mix(1000, 0, arrived) + 1000 * left;
  pose(cabinetFrame, { x });
  for (const { node, y, visitAt, name, searched } of drawers) {
    pose(node, { y });
    name.style.opacity = glide(t, SEARCH_AT + 0.55, 0.2) - glide(t, FILE_AT, 0.1);
    pose(searched, { x: SEARCHED_X, y: 115, scale: (44 / 36) * spring(t, visitAt + 0.38, 0.4, 0.5) });
  }
  drawCodingDrawer(t, mix(1000, 0, arrived));
}

function drawCodingDrawer(t, arrivalX) {
  const opened = spring(t, FILE_AT + 0.28, 0.65, 0.85);
  const shut = glide(t, CLOSE_AT + 0.34, 0.1) - spring(t, CLOSE_AT + 0.44, 0.4, 0.5);
  const placed = mixBox({ ...DRAWER, x: DRAWER.x + arrivalX }, OPEN_DRAWER, opened);
  const box = { ...placed, y: placed.y + 14 * shut + CLOSED_RISE * spring(t, SUNK_AT, 0.55, 0.85) };
  const turned = spring(t, RUN_AT, 0.6, 0.85);
  const middle = box.y + box.height / 2;
  setBox(codingDrawer, mixBox(box, RULED, turned));
  codingDrawer.style.opacity = t > SEARCH_AT ? 1 - glide(t, RUN_AT + 0.05, 0.25) : 0;
  const parts = 1 - glide(t, RUN_AT - 0.08, 0.1);
  setBox(codingPlate, { ...PLATE, x: box.x + 48, y: middle - PLATE.height / 2 });
  codingPlate.style.opacity = t > SEARCH_AT ? parts : 0;
  pose(codingParts, { x: box.x, y: middle, opacity: parts });
  codingName.style.opacity = glide(t, SEARCH_AT + 0.55, 0.2);
  codingHandle.setAttribute('x', mix(488, 620, opened));
  const searched = spring(t, VISIT_TIMES[0] + 0.38, 0.4, 0.5) - glide(t, FILE_AT, 0.15) + spring(t, CLOSE_AT + 0.45, 0.4, 0.5);
  pose(codingSearched, { x: box.x + box.width - mix(76, 104, opened), y: middle, scale: (mix(44, 56, opened) / 36) * searched * parts });
}

function drawLens(t) {
  const [first, second, third] = VISIT_TIMES;
  const entered = glide(t, first - 0.45, 0.45);
  const left = glide(t, third + 0.75, 0.35);
  const y = 211 + 253 * (spring(t, second - 0.1, 0.45, 0.85) + spring(t, third - 0.1, 0.45, 0.85));
  const sway = Math.sin((t - first) * 7) * 12;
  pose(searchLens, {
    x: mix(1990, 1590, entered) + sway + 440 * left - 16,
    y: y - 6,
    scale: LENS_SIZE / 32,
    origin: [16, 16],
    opacity: entered - left,
  });
}

function drawShelves(t) {
  shelves.forEach(({ node, x, y }, index) => {
    const risen = spring(t, FILE_AT + 0.75 + index * 0.1, 0.5, 0.75);
    const sunk = glide(t, CLOSE_AT, 0.45);
    pose(node, { x, y: mix(mix(SUNK_Y, y, risen), SUNK_Y, sunk), opacity: t > FILE_AT + 0.7 && t < SUNK_AT ? 1 : 0 });
  });
  shelfName.style.opacity = glide(t, FILE_AT + 1.15, 0.2) - glide(t, CLOSE_AT - 0.08, 0.1);
}

function typeCode(code, t) {
  let remaining = Math.max(0, Math.floor((t - CODE_AT) * CODE_SPEED));
  for (const { part, words } of code) {
    part.textContent = words.slice(0, remaining);
    remaining = Math.max(0, remaining - words.length);
  }
}

function drawRuns(t) {
  const [ruled, plain] = runs;
  const left = glide(t, EXIT_AT + 0.04, 0.2);
  const drawer = mixBox({ ...OPEN_DRAWER, y: OPEN_DRAWER.y + CLOSED_RISE }, RULED, spring(t, RUN_AT, 0.6, 0.85));
  setBox(ruledBox, mixBox(drawer, CENTRE, left));
  ruledBox.style.opacity = glide(t, RUN_AT, 0.25);
  const seed = { x: 1416, y: 464, width: 0, height: 0, radius: 0 };
  setBox(plainBox, mixBox(mixBox(seed, PLAIN, spring(t, RUN_AT + 0.2, 0.55, 0.8)), CENTRE, left));
  drawRun(ruled, t, { enterAt: RUN_AT + 0.4, resultAt: PROOF_AT });
  drawRun(plain, t, { enterAt: RUN_AT + 0.55, resultAt: PROOF_AT + 0.6 });
  const flagged = spring(t, PROOF_AT + 0.6, 0.4, 0.7);
  pose(defaultFlag, { scaleX: flagged, origin: [316, 346], opacity: flagged });
}

function drawRun(run, t, { enterAt, resultAt }) {
  const entered = glide(t, enterAt, 0.3);
  pose(run.node, { x: run.x, y: 64 + mix(30, 0, entered), opacity: entered - glide(t, EXIT_AT, 0.12) });
  typeCode(run.code, t);
  const shown = spring(t, resultAt, 0.4, 0.5);
  pose(run.mark, { x: 136, y: 664, rotate: mix(-50, 0, shown), scale: (60 / 36) * shown });
  run.result.style.opacity = glide(t, resultAt + 0.1, 0.25);
}

function drawCaptions(t) {
  drawCaption(wordingCaption, t, WORDING_AT + 0.4, SEARCH_AT);
  drawCaption(searchCaption, t, SEARCH_AT + 0.3, FILE_AT - 0.05);
  drawCaption(fileCaption, t, FILE_AT + 0.25, RUN_AT - 0.05);
  drawCaption(runCaption, t, RUN_AT + 0.25, PROOF_AT - 0.05);
  drawCaption(proofCaption, t, PROOF_AT + 0.2, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(updateScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  const promptTime = t - PROMPT_AT;
  const box = placePrompt(updatePrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  drawPrompt(updatePrompt, promptTime, { typeAt: TYPE_AT, sendAt: SEND_AT, box, charactersPerSecond: TYPING_SPEED });
  leaveDock(updatePrompt, t, EXIT_AT);
  drawSpoken(t);
  drawSlip(t);
  drawCabinet(t);
  drawLens(t);
  drawShelves(t);
  drawRuns(t);
  drawCaptions(t);
}
