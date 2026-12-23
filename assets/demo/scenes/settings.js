const SETTINGS_TYPE_AT = 0.35;
const SETTINGS_SEND_AT = 1.45;
const LIST_AT = 1.6;
const PICK_PROFILE_AT = 2.75;
const PICK_PASSWORD_AT = 3.1;
const PICK_DARK_AT = 3.55;
const PAGE_AT = 4.2;
const DARK_AT = 5.55;
const SETTINGS_EXIT_AT = 6.7;
const PAGE = { x: 340, y: 64, width: 1240, height: 800, radius: 72 };

const settingsPrompt = readPrompt('settings-prompt', ONE_LINE_BAR);
const settingsPage = document.getElementById('settings-page');
const settingsTitle = document.getElementById('settings-title');
const settingsCaption = document.getElementById('settings-caption');
const settingsPointer = document.getElementById('settings-pointer');
const pageLines = document.querySelectorAll('.page-line');
const coreLabel = document.getElementById('core-label');
const optionalLabel = document.getElementById('optional-label');
const nightCircle = document.querySelector('#night-outline circle');
const darkKnob = document.getElementById('dark-knob');
const [notificationsRow, exportRow, profileRow, passwordRow, darkRow] = document.querySelectorAll('.row');
const rowTint = [readColour('surface'), readColour('picked-tint')];

function findListedPose(row, t, index) {
  const shown = spring(t, LIST_AT + index * 0.07, 0.6, 0.75);
  return { x: mix(420, 560, shown), y: mix(780, Number(row.dataset.y), shown), opacity: glide(t, LIST_AT + index * 0.07, 0.2) };
}

function drawPickedRow(row, t, { index, pickAt, pageY }) {
  const listed = findListedPose(row, t, index);
  const moved = spring(t, PAGE_AT + index * 0.05, 0.6, 0.8);
  const swapped = glide(t, PAGE_AT + 0.1, 0.25);
  const picked = glide(t, pickAt, 0.2);
  const press = 0.02 * (glide(t, pickAt - 0.1, 0.12) - glide(t, pickAt, 0.2));
  pose(row, {
    ...listed,
    x: mix(listed.x, 420, moved),
    y: mix(listed.y, pageY, moved),
    scaleX: 1 + press / 2,
    scaleY: 1 - press * 2,
    origin: [540, 62],
    opacity: listed.opacity - glide(t, SETTINGS_EXIT_AT, 0.16),
  });
  const box = row.querySelector('.row-box');
  box.style.fill = mixColours(t, [{ colour: rowTint[0] }, { at: pickAt, colour: rowTint[1] }]);
  box.style.opacity = 1 - glide(t, PAGE_AT, 0.4);
  pose(row.querySelector('.row-picked'), { scale: picked * spring(t, pickAt, 0.35, 0.5) });
  row.querySelector('.row-checkbox').style.opacity = 1 - swapped;
  row.querySelector('.row-number').style.opacity = 1 - swapped;
  pose(row.querySelector('.row-icon'), { scale: spring(t, PAGE_AT + 0.25 + index * 0.05, 0.5, 0.55), origin: [78, 62] });
  pose(row.querySelector('.row-control'), {
    x: mix(60, 0, spring(t, PAGE_AT + 0.3 + index * 0.05, 0.5, 0.7)),
    opacity: glide(t, PAGE_AT + 0.3 + index * 0.05, 0.25),
  });
}

function drawDroppedRow(row, t, { index, turn }) {
  const listed = findListedPose(row, t, index);
  const fall = Math.max(0, t - (PAGE_AT - 0.3 + index * 0.02));
  pose(row, {
    ...listed,
    y: listed.y - 260 * fall + 2600 * fall ** 2,
    rotate: turn * fall,
    origin: [540, 62],
    opacity: listed.opacity - glide(t, PAGE_AT + 0.02, 0.22),
  });
}

function drawPage(t) {
  const start = { x: 560, y: 416, width: 1080, height: 124, radius: 40 };
  const grown = mixBox(start, PAGE, spring(t, PAGE_AT, 0.6, 0.75));
  const left = spring(t, SETTINGS_EXIT_AT + 0.05, 0.5, 0.82);
  setBox(settingsPage, mixBox(grown, TWO_LINE_BAR, left));
  settingsPage.style.opacity = glide(t, PAGE_AT, 0.2);
  const contentOpacity = glide(t, PAGE_AT + 0.25, 0.25) - glide(t, SETTINGS_EXIT_AT, 0.16);
  pose(settingsTitle, { y: mix(50, 0, spring(t, PAGE_AT + 0.2, 0.5, 0.75)), opacity: contentOpacity });
  for (const line of pageLines) pose(line, { opacity: contentOpacity });
  const flipped = spring(t, DARK_AT, 0.4, 0.65);
  darkKnob.setAttribute('x', mix(902, 974, flipped));
  const closing = glide(t, SETTINGS_EXIT_AT, 0.45);
  nightCircle.setAttribute('cx', mix(1420, 1596, closing));
  nightCircle.setAttribute('cy', mix(750, 588, closing));
  nightCircle.setAttribute('r', 1700 * glide(t, DARK_AT, 0.8) * (1 - closing));
}

function pressPointer(t, at) {
  return glide(t, at - 0.1, 0.1) - glide(t, at, 0.2);
}

function movePointer(t) {
  const entered = glide(t, PICK_PROFILE_AT - 0.6, 0.6);
  const toSecond = glide(t, PICK_PROFILE_AT + 0.06, 0.3);
  const toFourth = glide(t, PICK_PASSWORD_AT + 0.06, 0.4);
  const toToggle = glide(t, PAGE_AT + 0.55, 0.7);
  const listY = mix(mix(158, 302, toSecond), 634, toFourth);
  const press = pressPointer(t, PICK_PROFILE_AT) + pressPointer(t, PICK_PASSWORD_AT) + pressPointer(t, PICK_DARK_AT) + pressPointer(t, DARK_AT);
  pose(settingsPointer, {
    x: mix(mix(1980, 1566, entered), 1420, toToggle),
    y: mix(mix(760, listY, entered), 754, toToggle),
    scale: 1 - 0.16 * press,
    opacity: entered - glide(t, SETTINGS_EXIT_AT - 0.35, 0.25),
  });
}

function drawSettings(t) {
  const labelsShown = glide(t, LIST_AT + 0.2, 0.3) - glide(t, PAGE_AT - 0.25, 0.2);
  pose(coreLabel, { y: 164, opacity: labelsShown });
  pose(optionalLabel, { y: 496, opacity: labelsShown });
  drawPage(t);
  drawPickedRow(profileRow, t, { index: 0, pickAt: PICK_PROFILE_AT, pageY: 312 });
  drawPickedRow(passwordRow, t, { index: 1, pickAt: PICK_PASSWORD_AT, pageY: 504 });
  drawDroppedRow(notificationsRow, t, { index: 2, turn: 24 });
  drawPickedRow(darkRow, t, { index: 3, pickAt: PICK_DARK_AT, pageY: 688 });
  drawDroppedRow(exportRow, t, { index: 4, turn: -18 });
  movePointer(t);
  drawPrompt(settingsPrompt, t, { typeAt: SETTINGS_TYPE_AT, sendAt: SETTINGS_SEND_AT, box: dockPrompt(settingsPrompt, t, SETTINGS_SEND_AT) });
  leaveDock(settingsPrompt, t, SETTINGS_EXIT_AT - 0.1);
  drawCaption(settingsCaption, t, LIST_AT + 0.5, SETTINGS_EXIT_AT);
}
