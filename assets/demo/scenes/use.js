const PROMPT_AT = 1.4;
const OPEN_AT = 0.2;
const TYPE_AT = 0.45;
const TYPING_SPEED = 22;
const SEND_AT = 3.55;
const CHAT_AT = PROMPT_AT + SEND_AT + 0.1;
const PAGE_TIMES = [6.2, 7.05, 7.9];
const LINE_TIME = 0.12;
const IMPLEMENT_AT = 9.75;
const FOUND_AT = 11.1;
const RENAME_TIMES = [12.2, 12.95, 13.7];
const REVIEW_AT = 16.1;
const LOOK_TIMES = [16.75, 17.3, 17.85];
const ANSWER_AT = 18.5;
const PASS_AT = 19.7;
const EXIT_AT = 23;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.9;
const CHAT = { x: 64, y: 64, width: 1792, height: 800, radius: 72 };
const BUBBLE_RIGHT = 1808;
const BUBBLE_Y = 90;
const PAGE_Y = 228;
const SCROLL = 680;
const PLACE = { x: 112, width: 1696, radius: 48 };
const ROOMY = { y: 228, height: 172, gap: 32 };
const COMPACT = { y: 216, height: 124, gap: 16 };
const CHIP_HEIGHT = 88;
const CHIP_PADDING = 14;
const CODE_X = 640;
const CODE_BASELINE = 19;
const MARK_X = 1724;
const ANSWER = { x: 112, y: 640, width: 1696, height: 188, radius: 56 };
const ANSWER_LENS = { x: 196, y: 734 };
const LENS_CENTRE = 13;
const STAGE_TIMES = [
  { startAt: CHAT_AT + 0.4, doneAt: PAGE_TIMES[2] + 0.85 },
  { startAt: IMPLEMENT_AT, doneAt: RENAME_TIMES[2] + 0.6 },
  { startAt: REVIEW_AT, doneAt: PASS_AT + 0.15 },
];

const useScene = document.getElementById('use');
const usePrompt = readPrompt('use-prompt', TWO_LINE_BAR);
const bubble = { ...usePrompt.pill, x: BUBBLE_RIGHT - usePrompt.pill.width, y: BUBBLE_Y };
const chatPanel = document.getElementById('chat-panel');
const chatHeading = document.getElementById('chat-heading');
const pages = [...document.querySelectorAll('.rule-page')].map((node, index) => ({
  node,
  readAt: PAGE_TIMES[index],
  x: Number(node.dataset.x),
  words: node.querySelector('.rule-page-words'),
  lines: [...node.querySelectorAll('.rule-page-line')].map(createReadLine),
  mark: node.querySelector('.rule-page-mark'),
}));
const placeBoxes = [...document.querySelectorAll('.place-box')];
const placeMarks = [...document.querySelectorAll('.place-mark')];
const places = [...document.querySelectorAll('.place')].map((node, index) => ({
  index,
  node,
  renameAt: RENAME_TIMES[index],
  lookAt: LOOK_TIMES[index],
  box: placeBoxes[index],
  mark: placeMarks[index],
  chip: node.querySelector('.place-chip'),
  outline: document.querySelector(`#${node.querySelector('[clip-path]').getAttribute('clip-path').slice(5, -1)} rect`),
  oldName: node.querySelector('.place-old'),
  newName: node.querySelector('.place-new'),
  end: node.querySelector('.place-end'),
  nameX: CODE_X + node.querySelector('.place-start').getComputedTextLength(),
  oldWidth: node.querySelector('.place-old').getComputedTextLength(),
  newWidth: node.querySelector('.place-new').getComputedTextLength(),
}));
const answerBox = document.getElementById('answer-box');
const answerWords = document.getElementById('answer-words');
const answerVerdict = document.getElementById('answer-verdict');
const searchLens = document.getElementById('search-lens');
const stageDock = document.getElementById('stage-dock');
const stages = placeStages();
const askCaption = document.getElementById('ask-caption');
const prepareCaption = document.getElementById('prepare-caption');
const implementCaption = document.getElementById('implement-caption');
const reviewCaption = document.getElementById('review-caption');
const doneCaption = document.getElementById('done-caption');
const surfaceColour = readColour('surface');
const spokenColour = readColour('spoken-tint');
const foundColour = readColour('edit-tint');
const renamedColour = readColour('success-tint');
const idleColour = readColour('divider');
const activeColour = readColour('control-selected');
const backdropStops = [
  { colour: readColour('backdrop-mint') },
  { at: CHAT_AT, colour: readColour('backdrop-aqua') },
  { at: IMPLEMENT_AT, colour: readColour('backdrop-sky') },
  { at: PASS_AT, colour: readColour('backdrop-mint') },
];

function createReadLine(line) {
  const read = line.cloneNode();
  read.classList.replace('rule-page-line', 'rule-page-read');
  line.after(read);
  return { read, width: Number(line.getAttribute('width')) };
}

function placeStages() {
  let x = PILL.x + 56;
  const placed = [...document.querySelectorAll('.stage')].map((node, index) => {
    const stage = { ...STAGE_TIMES[index], node, x, disc: node.querySelector('circle'), mark: node.querySelector('.stage-mark') };
    x += node.querySelector('text').getComputedTextLength() + 120;
    return stage;
  });
  document.getElementById('stage-pill').setAttribute('width', x - 24 - PILL.x);
  document.getElementById('stage-pill').setAttribute('x', PILL.x);
  document.getElementById('stage-pill').setAttribute('y', PILL.y);
  return placed;
}

function placeQuestion(t) {
  const promptTime = t - PROMPT_AT;
  if (promptTime < SEND_AT) return placePrompt(usePrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  const spoken = mixBox(usePrompt.bar, bubble, spring(t, CHAT_AT, 0.55, 0.85));
  return mixBox(spoken, CENTRE, glide(t, EXIT_AT + 0.04, 0.2));
}

function drawChat(t) {
  const left = glide(t, EXIT_AT, 0.12);
  const opened = mixBox(TWO_LINE_BAR, CHAT, spring(t, CHAT_AT, 0.55, 0.8));
  setBox(chatPanel, mixBox(opened, CENTRE, glide(t, EXIT_AT + 0.04, 0.2)));
  chatPanel.style.opacity = t < CHAT_AT ? 0 : 1;
  pose(chatHeading, { x: mix(-30, 0, glide(t, CHAT_AT + 0.35, 0.4)), opacity: glide(t, CHAT_AT + 0.35, 0.25) - left });
  drawPrompt(usePrompt, t - PROMPT_AT, { typeAt: TYPE_AT, sendAt: SEND_AT, box: placeQuestion(t), charactersPerSecond: TYPING_SPEED });
  usePrompt.box.style.fill = mixColours(t, [{ colour: surfaceColour }, { at: CHAT_AT, colour: spokenColour }], 0.3);
  usePrompt.small.style.opacity *= 1 - left;
}

function drawPage({ node, readAt, x, words, lines, mark }, index, t) {
  const enterAt = CHAT_AT + 0.35 + index * 0.07;
  const scrolled = spring(t, IMPLEMENT_AT, 0.6, 0.9);
  pose(node, { x, y: PAGE_Y + mix(620, 0, spring(t, enterAt, 0.6, 0.85)) - SCROLL * scrolled, opacity: t < enterAt ? 0 : 1 });
  words.style.opacity = glide(t, enterAt + 0.2, 0.25) - glide(t, IMPLEMENT_AT - 0.05, 0.12);
  lines.forEach(({ read, width }, row) => {
    const progress = clamp((t - readAt - row * LINE_TIME) / LINE_TIME, 0, 1);
    read.setAttribute('width', width * progress);
  });
  const shown = spring(t, readAt + lines.length * LINE_TIME + 0.03, 0.4, 0.5);
  pose(mark, { x: 464, y: 100, rotate: mix(-50, 0, shown), scale: (44 / 36) * shown });
}

function drawPlace(place, t) {
  const { index, node, box, mark, lookAt } = place;
  const enterAt = IMPLEMENT_AT + 0.12 + index * 0.08;
  const compacted = spring(t, REVIEW_AT, 0.55, 0.85);
  const height = mix(ROOMY.height, COMPACT.height, compacted);
  const y = mix(ROOMY.y + index * (ROOMY.height + ROOMY.gap), COMPACT.y + index * (COMPACT.height + COMPACT.gap), compacted);
  const top = y + mix(SCROLL, 0, spring(t, enterAt, 0.6, 0.88));
  const left = glide(t, EXIT_AT, 0.12);
  setBox(box, { ...PLACE, y: top, height });
  box.style.opacity = t < enterAt ? 0 : 1 - left;
  pose(node, { x: PLACE.x, y: top + height / 2, opacity: glide(t, enterAt + 0.3, 0.25) - left });
  drawRename(place, t);
  const shown = spring(t, lookAt + 0.25, 0.4, 0.5);
  pose(mark, { x: MARK_X, y: top + height / 2, rotate: mix(-50, 0, shown), scale: shown, opacity: 1 - left });
}

function drawRename({ index, renameAt, chip, outline, oldName, newName, end, nameX, oldWidth, newWidth }, t) {
  const widened = spring(t, renameAt, 0.45, 0.8);
  const rolled = spring(t, renameAt + 0.08, 0.45, 0.8);
  const width = mix(oldWidth, newWidth, widened);
  const found = spring(t, FOUND_AT + index * 0.14, 0.4, 0.65);
  const chipBox = { x: nameX - CHIP_PADDING, y: -CHIP_HEIGHT / 2, width: width + 2 * CHIP_PADDING, height: CHIP_HEIGHT, radius: 24 };
  setBox(chip, mixBox({ x: nameX + width / 2, y: 0, width: 0, height: 0, radius: 0 }, chipBox, found));
  chip.setAttribute('fill', mixColours(t, [{ colour: foundColour }, { at: renameAt + 0.1, colour: renamedColour }], 0.3));
  chip.style.opacity = glide(t, FOUND_AT + index * 0.14, 0.12);
  setBox(outline, chipBox);
  pose(oldName, { x: nameX, y: CODE_BASELINE - CHIP_HEIGHT * rolled, opacity: t < renameAt + 0.5 ? 1 : 0 });
  pose(newName, { x: nameX, y: CODE_BASELINE + CHIP_HEIGHT * (1 - rolled), opacity: t < renameAt ? 0 : 1 });
  pose(end, { x: nameX + width + (CHIP_PADDING + 4) * found, y: CODE_BASELINE });
}

function drawAnswer(t) {
  const left = glide(t, EXIT_AT, 0.12);
  const seed = { x: 960, y: 734, width: 0, height: 0, radius: 0 };
  setBox(answerBox, mixBox(seed, ANSWER, spring(t, REVIEW_AT + 0.25, 0.5, 0.82)));
  answerBox.setAttribute('fill', mixColours(t, [{ colour: idleColour }, { at: PASS_AT, colour: renamedColour }], 0.3));
  answerBox.style.opacity = 1 - left;
  pose(answerWords, { x: mix(-30, 0, glide(t, ANSWER_AT + 0.25, 0.4)), opacity: glide(t, ANSWER_AT + 0.25, 0.25) - left });
  const stamped = spring(t, PASS_AT, 0.42, 0.55);
  pose(answerVerdict, { x: 1772, y: 734, scale: stamped, origin: [-224, 0], opacity: glide(t, PASS_AT, 0.12) - left });
}

function drawLens(t) {
  const [first, second, third] = LOOK_TIMES;
  const rowPitch = COMPACT.height + COMPACT.gap;
  const entered = glide(t, first - 0.4, 0.4);
  const lowered = spring(t, ANSWER_AT - 0.25, 0.35, 0.85);
  const settled = spring(t, ANSWER_AT - 0.1, 0.5, 0.85);
  const rowY = COMPACT.y + COMPACT.height / 2 + rowPitch * (spring(t, second - 0.05, 0.4, 0.88) + spring(t, third - 0.05, 0.4, 0.88));
  pose(searchLens, {
    x: mix(mix(1990, MARK_X, entered), ANSWER_LENS.x, settled) - LENS_CENTRE,
    y: mix(rowY, ANSWER_LENS.y - 8, lowered) - LENS_CENTRE,
    scale: mix(156, 128, settled) / 32,
    origin: [LENS_CENTRE, LENS_CENTRE],
    opacity: entered - glide(t, EXIT_AT, 0.12),
  });
}

function drawStages(t) {
  const shown = spring(t, CHAT_AT + 0.15, 0.55, 0.8);
  pose(stageDock, { y: mix(180, 0, shown) + 180 * glide(t, EXIT_AT, 0.4) });
  for (const { node, x, startAt, doneAt, disc, mark } of stages) {
    pose(node, { x, y: PILL.y + PILL.height / 2 });
    const beat = (glide(t, startAt, 0.2) - glide(t, doneAt, 0.2)) * Math.sin((t - startAt) * 5) ** 2;
    disc.setAttribute('r', 28 - 6 * beat);
    disc.setAttribute('fill', mixColours(t, [{ colour: idleColour }, { at: startAt, colour: activeColour }], 0.25));
    const done = spring(t, doneAt, 0.4, 0.5);
    pose(mark, { rotate: mix(-50, 0, done), scale: (30 / 36) * done });
  }
}

function drawCaptions(t) {
  drawCaption(askCaption, t, PROMPT_AT + 0.3, CHAT_AT - 0.1);
  drawCaption(prepareCaption, t, CHAT_AT + 0.35, IMPLEMENT_AT - 0.05);
  drawCaption(implementCaption, t, IMPLEMENT_AT + 0.2, REVIEW_AT - 0.05);
  drawCaption(reviewCaption, t, REVIEW_AT + 0.2, PASS_AT - 0.05);
  drawCaption(doneCaption, t, PASS_AT + 0.25, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(useScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  drawChat(t);
  pages.forEach((page, index) => drawPage(page, index, t));
  for (const place of places) drawPlace(place, t);
  drawAnswer(t);
  drawLens(t);
  drawStages(t);
  drawCaptions(t);
}
