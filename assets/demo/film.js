const ICONS_START = 0.9;
const CLONE_START = ICONS_START + ICONS_EXIT_AT + 0.55;
const SETTINGS_START = CLONE_START + CLONE_EXIT_AT + 0.5;
const LOGIN_START = SETTINGS_START + SETTINGS_EXIT_AT + 0.5;
const RULE_START = LOGIN_START + LOGIN_EXIT_AT + 0.5;
const END_START = RULE_START + RULE_EXIT_AT + 0.1;
const DURATION = END_START + 2.05;
const TITLE_EXIT_END = ICONS_START + 0.8;
const RULE_EXIT_END = END_START + 0.6;

const backdrop = document.getElementById('backdrop');
const titleScene = document.getElementById('title');
const iconsScene = document.getElementById('icons');
const cloneScene = document.getElementById('clone');
const settingsScene = document.getElementById('settings');
const loginScene = document.getElementById('login');
const ruleScene = document.getElementById('rule');
const backdropStops = [
  { colour: readColour('backdrop-title') },
  { at: ICONS_START + ICONS_SEND_AT + 0.1, colour: readColour('backdrop-folder') },
  { at: ICONS_START + INVOICE_AT, colour: readColour('backdrop-invoice') },
  { at: ICONS_START + USER_AT - 0.1, colour: readColour('backdrop-user') },
  { at: ICONS_START + ROW_AT, colour: readColour('backdrop-badge') },
  { at: ICONS_START + DIVE_AT, colour: readColour('surface') },
  { at: ICONS_START + ICON_SET_AT, colour: readColour('backdrop-icon-set') },
  { at: CLONE_START + CLONE_SEND_AT + 0.1, colour: readColour('backdrop-input') },
  { at: CLONE_START + CHECK_AT + 0.65, colour: readColour('backdrop-output') },
  { at: SETTINGS_START - 0.5, colour: readColour('backdrop-settings') },
  { at: SETTINGS_START + SETTINGS_EXIT_AT, colour: readColour('backdrop-login') },
  { at: LOGIN_START + FAILED_AT, colour: readColour('backdrop-failed') },
  { at: LOGIN_START + FIXED_AT + 0.1, colour: readColour('backdrop-passed') },
  { at: LOGIN_START + LOGIN_EXIT_AT + 0.25, colour: readColour('backdrop-rule') },
  { at: RULE_START + RULE_EXIT_AT, colour: readColour('backdrop-title') },
];

function showScene(scene, isShown) {
  scene.style.display = isShown ? '' : 'none';
  return isShown;
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops));
  showScene(titleScene, t < TITLE_EXIT_END || t >= END_START);
  if (t < TITLE_EXIT_END) drawTitleExit(t - ICONS_START);
  if (t >= END_START) drawTitleArrival(t - END_START);
  if (showScene(iconsScene, t >= ICONS_START && t < CLONE_START)) drawIcons(t - ICONS_START);
  if (showScene(cloneScene, t >= CLONE_START && t < SETTINGS_START)) drawClone(t - CLONE_START);
  if (showScene(settingsScene, t >= SETTINGS_START && t < LOGIN_START)) drawSettings(t - SETTINGS_START);
  if (showScene(loginScene, t >= LOGIN_START && t < RULE_START)) drawLogin(t - LOGIN_START);
  if (showScene(ruleScene, t >= RULE_START && t < RULE_EXIT_END)) drawRule(t - RULE_START);
}

function playFilm() {
  drawFilm((performance.now() / 1000) % DURATION);
  requestAnimationFrame(playFilm);
}

const heldTime = new URLSearchParams(location.search).get('t');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (heldTime !== null || prefersStill) drawFilm(Number(heldTime));
else playFilm();
