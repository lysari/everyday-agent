const PROMPT_AT = 1.4;
const OPEN_AT = 0.2;
const TYPE_AT = 0.45;
const TYPING_SPEED = 20;
const SEND_AT = 2.15;
const DIFF_AT = PROMPT_AT + SEND_AT + 0.1;
const DECK_AT = 6.4;
const CARD_TIMES = [
  { checkAt: 7.3, resultAt: 8.2, dealtAt: 9.3 },
  { checkAt: 9.75, resultAt: 10.45, dealtAt: 11.45 },
  { checkAt: 11.9, resultAt: 12.45, dealtAt: 13.45 },
  { checkAt: 13.8, resultAt: 19.4, dealtAt: 20.3 },
];
const FAIL_AT = 14.45;
const FIX_AT = 17.2;
const RECHECK_AT = 18.8;
const VERDICT_AT = 20.55;
const STAMP_AT = 21.1;
const EXIT_AT = 23.1;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.9;
const DIFF_CARD = { x: 64, width: 1180, radius: 72 };
const HEADING_HEIGHT = 144;
const LINE_HEIGHT = 104;
const DIFF_PADDING = 40;
const DIFF_MIDDLE = 464;
const FRONT_CARD = { x: 1308, y: 116, width: 548, height: 532, radius: 64 };
const PEEK = 26;
const TRAY = { x: 1308, y: 680, width: 548, height: 184, radius: 64 };
const SLOT_Y = 772;
const MARK = { x: 100, y: 428, scale: 48 / 36 };
const PRINT = { x: 1582, y: 382 };
const STAMP_SIZE = 520;
const STAMP_CONTACT_Y = 474;

const reviewScene = document.getElementById('review');
const reviewPrompt = readPrompt('review-prompt', ONE_LINE_BAR);
const diffCard = document.getElementById('diff-card');
const diffHeading = document.getElementById('diff-heading');
const diffBands = [...document.querySelectorAll('.diff-band')];
const diffLines = [...document.querySelectorAll('.diff-line')];
const chargeAmount = document.getElementById('charge-amount');
const chargeEnd = document.getElementById('charge-end');
const chargeStartRight = 176 + document.getElementById('charge-start').getComputedTextLength();
const amountWidth = chargeAmount.getComputedTextLength();
const tray = document.getElementById('tray');
const traySlots = [...document.querySelectorAll('.tray-slot')];
const [verbEvidence, placeEvidence, failedEvidence, fixedEvidence] = [...document.querySelectorAll('.evidence')].map((node) => ({
  node,
  frame: node.querySelector('.evidence-frame'),
  link: node.querySelector('.evidence-link'),
}));
const cards = [...document.querySelectorAll('.rule-card')].reverse().map((node, index) => ({
  ...CARD_TIMES[index],
  index,
  node,
  slotX: 1396 + index * 124,
  box: node.querySelector('.rule-card-box'),
  words: node.querySelector('.rule-card-words'),
  status: node.querySelector('.rule-status'),
  mark: node.querySelector('.rule-mark'),
}));
const failedStatus = document.getElementById('failed-status');
const failedMark = document.getElementById('failed-mark');
const verdictPaper = document.getElementById('verdict-paper');
const verdictPrint = document.getElementById('verdict-print');
const [printFrame, printWord] = verdictPrint.children;
const verdictStamp = document.getElementById('verdict-stamp');
const diffCaption = document.getElementById('diff-caption');
const rulesCaption = document.getElementById('rules-caption');
const failedCaption = document.getElementById('failed-caption');
const fixedCaption = document.getElementById('fixed-caption');
const passedCaption = document.getElementById('passed-caption');
const depthColours = [readColour('surface'), readColour('picked-tint'), readColour('picked-edge')];
const checkingColour = readColour('control-selected');
const passedColour = readColour('success');
const failedColour = readColour('danger');
const backdropStops = [
  { colour: readColour('backdrop-lemon') },
  { at: DIFF_AT, colour: readColour('backdrop-peach') },
  { at: FAIL_AT, colour: readColour('backdrop-pink') },
  { at: FIX_AT, colour: readColour('backdrop-peach') },
  { at: RECHECK_AT, colour: readColour('backdrop-lemon') },
  { at: VERDICT_AT, colour: readColour('backdrop-mint') },
  { at: EXIT_AT, colour: readColour('backdrop-lemon') },
];

function findOpenness(index, t) {
  return index === 2 ? 1 - spring(t, FIX_AT + 0.2, 0.5, 0.85) : 1;
}

function findDiffTop(t) {
  const height = HEADING_HEIGHT + DIFF_PADDING + (4 + findOpenness(2, t)) * LINE_HEIGHT;
  return DIFF_MIDDLE - height / 2;
}

function drawDiff(t) {
  const top = findDiffTop(t);
  const card = { ...DIFF_CARD, y: top, height: 2 * (DIFF_MIDDLE - top) };
  const centred = { ...card, x: 370 };
  const parked = mixBox(centred, card, spring(t, DECK_AT, 0.6, 0.85));
  const opened = mixBox(ONE_LINE_BAR, parked, spring(t, DIFF_AT, 0.55, 0.8));
  setBox(diffCard, mixBox(opened, CENTRE, glide(t, EXIT_AT + 0.04, 0.2)));
  diffCard.style.opacity = t < DIFF_AT ? 0 : 1;
  const left = glide(t, EXIT_AT, 0.12);
  const shift = parked.x - DIFF_CARD.x;
  pose(diffHeading, { x: shift, y: top + 16, opacity: glide(t, DIFF_AT + 0.2, 0.25) - left });
  diffLines.forEach((line, index) => {
    const enterAt = DIFF_AT + 0.35 + index * 0.16;
    const above = index > 2 ? findOpenness(2, t) - 1 : 0;
    const y = top + HEADING_HEIGHT + (index + above) * LINE_HEIGHT;
    const kept = index === 2 ? 1 - glide(t, FIX_AT, 0.14) : 1;
    const opacity = Math.min(glide(t, enterAt, 0.25), kept, 1 - left);
    pose(line, { x: shift + mix(50, 0, spring(t, enterAt, 0.5, 0.85)), y: y + 71, opacity });
    setBox(diffBands[index], { x: shift + 88, y: y + 4, width: 1132, height: LINE_HEIGHT - 8, radius: 24 });
    diffBands[index].style.opacity = opacity;
  });
  drawAmount(t);
}

function drawAmount(t) {
  const widened = spring(t, FIX_AT + 0.75, 0.45, 0.85);
  pose(chargeAmount, { x: chargeStartRight, y: mix(-24, 0, widened), opacity: glide(t, FIX_AT + 1, 0.2) });
  pose(chargeEnd, { x: chargeStartRight + amountWidth * widened });
}

function drawEvidence(evidence, t, { row, count, showAt, leaveAt, colours }) {
  const settled = spring(t, showAt + 0.2, 0.4, 0.7);
  const linked = glide(t, showAt, 0.3);
  const height = count * LINE_HEIGHT + mix(36, 0, settled);
  const middle = findDiffTop(t) + HEADING_HEIGHT + (row + count / 2) * LINE_HEIGHT;
  setBox(evidence.frame, { x: 80, y: middle - height / 2, width: 1148, height, radius: 28 });
  evidence.link.setAttribute('d', `M1308 ${middle}H${mix(1308, 1228, linked)}`);
  evidence.node.setAttribute('stroke', mixColours(t, colours, 0.2));
  evidence.frame.style.opacity = glide(t, showAt + 0.2, 0.15);
  pose(evidence.node, { opacity: glide(t, showAt, 0.1) - glide(t, leaveAt, 0.15) });
}

function drawAllEvidence(t) {
  const [verbs, place, , silenced] = cards;
  drawEvidence(verbEvidence, t, {
    row: 0,
    count: 1,
    showAt: verbs.checkAt,
    leaveAt: verbs.dealtAt - 0.1,
    colours: [{ colour: checkingColour }, { at: verbs.resultAt, colour: passedColour }],
  });
  drawEvidence(placeEvidence, t, {
    row: 1,
    count: 3,
    showAt: place.checkAt,
    leaveAt: place.dealtAt - 0.1,
    colours: [{ colour: checkingColour }, { at: place.resultAt, colour: passedColour }],
  });
  drawEvidence(failedEvidence, t, {
    row: 2,
    count: 1,
    showAt: silenced.checkAt,
    leaveAt: FIX_AT,
    colours: [{ colour: checkingColour }, { at: FAIL_AT, colour: failedColour }],
  });
  drawEvidence(fixedEvidence, t, {
    row: 2,
    count: 1,
    showAt: RECHECK_AT,
    leaveAt: silenced.dealtAt - 0.1,
    colours: [{ colour: checkingColour }, { at: silenced.resultAt, colour: passedColour }],
  });
}

function findDepth(card, t) {
  return cards.slice(0, card.index).reduce((depth, { dealtAt }) => depth - spring(t, dealtAt, 0.5, 0.8), card.index);
}

function findDepthColour(depth) {
  const level = clamp(depth, 0, 1.999);
  const from = depthColours[Math.floor(level)];
  const to = depthColours[Math.floor(level) + 1];
  return `rgb(${from.map((channel, index) => Math.round(mix(channel, to[index], level % 1))).join(' ')})`;
}

function drawCard(card, t) {
  const { index, slotX, checkAt, resultAt, dealtAt } = card;
  const depth = findDepth(card, t);
  const peek = Math.min(depth, 2) * PEEK;
  const stacked = { ...FRONT_CARD, x: FRONT_CARD.x + peek, y: FRONT_CARD.y - peek, width: FRONT_CARD.width - 2 * peek };
  const seed = { x: 1582, y: 382, width: 0, height: 0, radius: 0 };
  const arrived = mixBox(seed, stacked, spring(t, DECK_AT + 0.25 - index * 0.04, 0.55, 0.8));
  const slot = { x: slotX - 48, y: SLOT_Y - 48, width: 96, height: 96, radius: 48 };
  const dealt = spring(t, dealtAt + 0.06, 0.45, 0.85);
  const box = mixBox(arrived, slot, dealt);
  setBox(card.box, box);
  card.box.setAttribute('fill', findDepthColour(depth));
  card.box.style.opacity = clamp(3 - depth, 0, 1) - glide(t, dealtAt + 0.2, 0.2);
  const frontAt = index === 0 ? DECK_AT + 0.45 : cards[index - 1].dealtAt + 0.2;
  const words = glide(t, frontAt, 0.25) - glide(t, dealtAt, 0.1);
  const place = { x: FRONT_CARD.x, y: FRONT_CARD.y + mix(24, 0, glide(t, frontAt, 0.4)) };
  pose(card.words, { ...place, opacity: words });
  const result = spring(t, resultAt, 0.4, 0.5);
  pose(card.status, { x: FRONT_CARD.x + 172, y: FRONT_CARD.y + 461, opacity: glide(t, resultAt, 0.15) - glide(t, dealtAt, 0.1) });
  pose(card.mark, {
    x: mix(FRONT_CARD.x + MARK.x, slotX, dealt),
    y: mix(FRONT_CARD.y + MARK.y, SLOT_Y, dealt),
    rotate: mix(-50, 0, result),
    scale: MARK.scale * result * (1 - glide(t, EXIT_AT, 0.18)),
  });
  const beat = glide(t, checkAt, 0.2) - glide(t, resultAt, 0.2);
  card.words.lastElementChild.setAttribute('r', 48 - 8 * beat * Math.sin((t - checkAt) * 8) ** 2);
}

function drawFailure(t) {
  const shaken = Math.max(0, t - FAIL_AT);
  pose(cards[3].node, { x: Math.exp(-7 * shaken) * Math.sin(shaken * 34) * 16 });
  const left = glide(t, RECHECK_AT, 0.15);
  pose(failedStatus, { x: FRONT_CARD.x, y: FRONT_CARD.y, opacity: glide(t, FAIL_AT, 0.12) - left });
  pose(failedMark, { x: MARK.x, y: MARK.y, scale: MARK.scale * spring(t, FAIL_AT, 0.35, 0.45) });
}

function drawTray(t) {
  const seed = { x: 1582, y: SLOT_Y, width: 0, height: 0, radius: 0 };
  const opened = mixBox(seed, TRAY, spring(t, DECK_AT + 0.35, 0.5, 0.8));
  setBox(tray, mixBox(opened, CENTRE, glide(t, EXIT_AT + 0.04, 0.2)));
  traySlots.forEach((slot, index) => pose(slot, {
    x: cards[index].slotX,
    y: SLOT_Y,
    scale: spring(t, DECK_AT + 0.5 + index * 0.05, 0.4, 0.65) * (1 - glide(t, EXIT_AT, 0.18)),
  }));
}

function drawVerdict(t) {
  const left = glide(t, EXIT_AT, 0.12);
  const seed = { ...PRINT, width: 0, height: 0, radius: 0 };
  const hit = glide(t, STAMP_AT - 0.02, 0.06) - spring(t, STAMP_AT + 0.08, 0.35, 0.5);
  const pressed = { ...FRONT_CARD, x: FRONT_CARD.x - 8 * hit, y: FRONT_CARD.y + 16 * hit, width: FRONT_CARD.width + 16 * hit, height: FRONT_CARD.height - 16 * hit };
  const paper = mixBox(seed, pressed, spring(t, VERDICT_AT, 0.45, 0.8));
  setBox(verdictPaper, mixBox(paper, CENTRE, glide(t, EXIT_AT + 0.04, 0.2)));
  pose(verdictPrint, { ...PRINT, rotate: -7 });
  printFrame.style.opacity = t < STAMP_AT ? 0 : 1 - left;
  printWord.style.opacity = glide(t, STAMP_AT + 0.42, 0.14) - left;
  const lowered = glide(t, STAMP_AT - 0.32, 0.34);
  const lifted = glide(t, STAMP_AT + 0.18, 0.4);
  pose(verdictStamp, {
    x: PRINT.x - 16,
    y: mix(mix(-40, STAMP_CONTACT_Y, lowered), -40, lifted) - 27,
    rotate: mix(8, -7, lowered),
    scaleX: (STAMP_SIZE / 32) * (1 + 0.05 * hit),
    scaleY: (STAMP_SIZE / 32) * (1 - 0.07 * hit),
    origin: [16, 27],
  });
}

function drawCaptions(t) {
  drawCaption(diffCaption, t, DIFF_AT + 0.3, DECK_AT + 0.1);
  drawCaption(rulesCaption, t, DECK_AT + 0.4, FAIL_AT - 0.05);
  drawCaption(failedCaption, t, FAIL_AT + 0.15, FIX_AT);
  drawCaption(fixedCaption, t, FIX_AT + 0.2, VERDICT_AT);
  drawCaption(passedCaption, t, VERDICT_AT + 0.25, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(reviewScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  const promptTime = t - PROMPT_AT;
  const box = placePrompt(reviewPrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  drawPrompt(reviewPrompt, promptTime, { typeAt: TYPE_AT, sendAt: SEND_AT, box, charactersPerSecond: TYPING_SPEED });
  leaveDock(reviewPrompt, t, EXIT_AT);
  drawDiff(t);
  drawAllEvidence(t);
  drawTray(t);
  for (const card of cards) drawCard(card, t);
  drawFailure(t);
  drawVerdict(t);
  drawCaptions(t);
}
