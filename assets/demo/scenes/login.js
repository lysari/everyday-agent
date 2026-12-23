const LOGIN_TYPE_AT = 0.35;
const LOGIN_SEND_AT = 2.3;
const EDIT_AT = 3.45;
const REVIEW_AT = 5;
const FAILED_AT = 6.05;
const FIXED_AT = 6.85;
const LOGIN_EXIT_AT = 7.95;
const LINE_HEIGHT = 70;
const CHECK_WIDTH = 540;

const loginPrompt = readPrompt('login-prompt', TWO_LINE_BAR);
const loginCard = document.getElementById('login-card');
const loginBand = document.getElementById('login-band');
const loginFlag = document.getElementById('login-flag');
const codeLines = [...document.querySelectorAll('.code-line')];
const debugLine = document.getElementById('login-log');
const returnBefore = document.getElementById('return-before');
const returnAfter = document.getElementById('return-after');
const checks = [...document.querySelectorAll('.check')].map((node) => ({
  node,
  box: node.querySelector('.check-box'),
  content: node.querySelector('.check-content'),
  passed: node.querySelector('.check-passed'),
  failed: node.querySelector('.check-failed'),
}));
const editCaption = document.getElementById('edit-caption');
const reviewCaption = document.getElementById('review-caption');
const failedCaption = document.getElementById('failed-caption');
const passedCaption = document.getElementById('passed-caption');
const bandColours = [readColour('edit-tint'), readColour('success-tint')];

function findLineOpenness(line, t) {
  if (line === debugLine) return spring(t, EDIT_AT + 0.45, 0.45, 0.85) - glide(t, FIXED_AT + 0.08, 0.4);
  if (line.classList.contains('code-added')) return spring(t, EDIT_AT + 0.45, 0.5, 0.85);
  return 1;
}

function findLineOpacity(line, t) {
  if (line === debugLine) return glide(t, EDIT_AT + 0.62, 0.25) - glide(t, FIXED_AT, 0.14);
  if (line.classList.contains('code-added')) return glide(t, EDIT_AT + 0.6, 0.25);
  return 1;
}

function drawCode(t) {
  const openness = codeLines.map((line) => findLineOpenness(line, t));
  const height = openness.reduce((total, open) => total + open * LINE_HEIGHT, 100);
  const cardTop = mix((900 - height) / 2, 40 + (660 - height) / 2, spring(t, REVIEW_AT, 0.6, 0.85));
  const contentOpacity = 1 - glide(t, LOGIN_EXIT_AT, 0.16);
  const before = (index) => openness.slice(0, index).reduce((total, open) => total + open * LINE_HEIGHT, cardTop + 50);
  codeLines.forEach((line, index) => {
    const enterAt = LOGIN_SEND_AT + 0.35 + index * 0.06;
    pose(line, {
      x: mix(60, 0, spring(t, enterAt, 0.5, 0.85)),
      y: before(index) + 52,
      opacity: Math.min(glide(t, enterAt, 0.25), findLineOpacity(line, t), contentOpacity),
    });
  });
  const card = { x: 160, y: cardTop, width: 1600, height, radius: 64 };
  const opened = mixBox(TWO_LINE_BAR, card, spring(t, LOGIN_SEND_AT + 0.1, 0.6, 0.82));
  setBox(loginCard, mixBox(opened, TWO_LINE_BAR, spring(t, LOGIN_EXIT_AT + 0.05, 0.5, 0.82)));
  drawHighlights(t, { returnTop: before(3), returnHeight: before(7) - before(3), debugTop: before(2) });
}

function drawHighlights(t, { returnTop, returnHeight, debugTop }) {
  setBox(loginBand, { x: 200, y: returnTop, width: 1520, height: returnHeight, radius: 16 });
  loginBand.setAttribute('fill', mixColours(t, [
    { colour: bandColours[0] },
    { at: EDIT_AT + 0.4, colour: bandColours[1] },
  ]));
  loginBand.style.opacity = glide(t, EDIT_AT, 0.25) - glide(t, REVIEW_AT, 0.4);
  returnBefore.style.opacity = 1 - glide(t, EDIT_AT + 0.33, 0.12);
  returnBefore.style.display = t < EDIT_AT + 0.45 ? '' : 'none';
  returnAfter.style.opacity = glide(t, EDIT_AT + 0.45, 0.15);
  pose(loginFlag, { y: debugTop, opacity: glide(t, FAILED_AT, 0.2) - glide(t, FIXED_AT, 0.2) });
}

function drawCheck(check, t, { index, passAt }) {
  const target = { x: 110 + index * (CHECK_WIDTH + 40), y: 746, width: CHECK_WIDTH, height: 140, radius: 48 };
  const split = spring(t, REVIEW_AT + 0.05 + index * 0.05, 0.6, 0.76);
  const left = glide(t, LOGIN_EXIT_AT, 0.3);
  const box = mixBox(loginPrompt.pill, target, split);
  setBox(check.box, box);
  check.box.style.opacity = t < REVIEW_AT ? 0 : 1 - left;
  pose(check.content, { x: box.x, y: box.y, opacity: glide(t, REVIEW_AT + 0.3 + index * 0.05, 0.25) - glide(t, LOGIN_EXIT_AT, 0.16) });
  const passed = spring(t, passAt, 0.4, 0.5);
  pose(check.passed, { x: 72, y: 70, scale: passed, rotate: mix(-50, 0, passed) });
}

function drawFailure(t) {
  const failed = spring(t, FAILED_AT, 0.35, 0.45);
  pose(checks[2].failed, { x: 72, y: 70, scale: failed });
  const shake = Math.exp(-7 * Math.max(0, t - FAILED_AT)) * Math.sin(Math.max(0, t - FAILED_AT) * 34) * 16;
  pose(checks[2].node, { x: t > FAILED_AT ? shake : 0 });
}

function drawLogin(t) {
  drawCode(t);
  drawCheck(checks[0], t, { index: 0, passAt: REVIEW_AT + 0.5 });
  drawCheck(checks[1], t, { index: 1, passAt: REVIEW_AT + 0.75 });
  drawCheck(checks[2], t, { index: 2, passAt: FIXED_AT + 0.3 });
  drawFailure(t);
  drawPrompt(loginPrompt, t, { typeAt: LOGIN_TYPE_AT, sendAt: LOGIN_SEND_AT, box: dockPrompt(loginPrompt, t, LOGIN_SEND_AT) });
  loginPrompt.small.style.opacity = Math.min(loginPrompt.small.style.opacity, 1 - glide(t, REVIEW_AT - 0.12, 0.14));
  loginPrompt.box.style.opacity = t < REVIEW_AT ? 1 : 0;
  drawCaption(editCaption, t, EDIT_AT + 0.3, REVIEW_AT - 0.1);
  drawCaption(reviewCaption, t, REVIEW_AT + 0.3, LOGIN_EXIT_AT);
  drawCaption(failedCaption, t, FAILED_AT + 0.05, FIXED_AT);
  drawCaption(passedCaption, t, FIXED_AT + 0.3, LOGIN_EXIT_AT);
}
