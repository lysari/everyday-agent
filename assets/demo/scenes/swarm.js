const PROMPT_AT = 1.2;
const OPEN_AT = 0.2;
const TYPE_AT = 0.4;
const TYPING_PACE = 0.75;
const SEND_AT = 3.35;
const CONTRACT_AT = PROMPT_AT + SEND_AT + 0.1;
const LINE_GAP = 0.7;
const LOCK_AT = 7.25;
const BRANCH_AT = 9.1;
const LANE_TIMES = [
  { buildAt: 10.2, passAt: 12.15, mergeAt: 12.65 },
  { buildAt: 10.3, passAt: 15.15, mergeAt: 15.65 },
  { buildAt: 10.4, passAt: 13.65, mergeAt: 14.15 },
];
const WIRE_AT = 16.55;
const CHECK_AT = 17.85;
const FOLD_AT = 19.5;
const FOLD_GAP = 0.3;
const EXIT_AT = 22.3;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.8;
const CONTRACT = { x: 220, y: 168, width: 1480, height: 600, radius: 72 };
const CONTRACT_NODE = { x: 64, y: 304, width: 300, height: 320, radius: 56 };
const TRAY = { x: 1500, y: 64, width: 356, height: 800, radius: 56 };
const JOINED = { x: 620, y: 64, width: 1236, height: 800, radius: 72 };
const JOINED_SHIFT_TO_CENTRE = -278;
const LANE_HEIGHT = 240;
const SITE_X = 1306;
const SLOT_X = 1678;
const JOINED_MODULE_Y = 276;
const JOINT_CHECK = { x: 1238, y: 640 };

const swarmScene = document.getElementById('swarm');
const swarmPrompt = readPrompt('swarm-prompt', TWO_LINE_BAR);
const contract = document.getElementById('contract');
const contractWords = document.getElementById('contract-words');
const contractLines = [...document.querySelectorAll('.contract-line')];
const contractLock = document.getElementById('contract-lock');
const [lockShackle] = contractLock.firstElementChild.children;
const contractLabel = document.getElementById('contract-label');
const integration = document.getElementById('integration');
const jointCheck = document.getElementById('joint-check');
const jointCheckPassed = jointCheck.querySelector('.check-passed');
const jointCheckLabel = document.getElementById('joint-check-label');
const wires = [...document.querySelectorAll('.wire')];
const slots = [...document.querySelectorAll('.slot')];
const modules = [...document.querySelectorAll('.module')];
const lanes = [...document.querySelectorAll('.lane')].map((node, index) => ({
  ...LANE_TIMES[index],
  index,
  y: Number(node.dataset.y),
  middle: Number(node.dataset.y) + LANE_HEIGHT / 2,
  joinedX: 856 + index * 382,
  branch: node.querySelector('.branch'),
  merge: node.querySelector('.merge'),
  worktree: node.querySelector('.worktree'),
  site: node.querySelector('.site'),
  words: node.querySelector('.worktree-words'),
  path: node.querySelector('.worktree-path'),
  folder: node.querySelector('.worktree-folder'),
  worker: node.querySelector('.worker'),
  module: modules[index],
  pieces: readPieces(modules[index]),
  badge: modules[index].querySelector('use'),
  slot: slots[index],
  wire: wires[index],
}));
const askCaption = document.getElementById('ask-caption');
const contractCaption = document.getElementById('contract-caption');
const lanesCaption = document.getElementById('lanes-caption');
const mergeCaption = document.getElementById('merge-caption');
const wireCaption = document.getElementById('wire-caption');
const foldCaption = document.getElementById('fold-caption');
const backdropStops = [
  { colour: readColour('backdrop-lilac') },
  { at: CONTRACT_AT, colour: readColour('backdrop-peach') },
  { at: BRANCH_AT, colour: readColour('backdrop-lemon') },
  { at: WIRE_AT, colour: readColour('backdrop-mint') },
  { at: EXIT_AT, colour: readColour('backdrop-lilac') },
];

function traceLine(path, drawn) {
  path.setAttribute('stroke-dashoffset', 1 - drawn);
  path.style.opacity = drawn > 0.04 ? 1 : 0;
}

function drawContract(t) {
  const opened = mixBox(TWO_LINE_BAR, CONTRACT, spring(t, CONTRACT_AT, 0.55, 0.8));
  const docked = spring(t, BRANCH_AT + 0.1, 0.55, 0.82);
  const left = glide(t, WIRE_AT + 0.08, 0.25);
  const node = mixBox(opened, CONTRACT_NODE, docked);
  const middle = { x: 214, y: 464, width: 0, height: 0, radius: 0 };
  setBox(contract, mixBox(node, middle, left));
  contract.style.opacity = t < CONTRACT_AT ? 0 : 1;
  pose(contractWords, { opacity: 1 - glide(t, BRANCH_AT, 0.16) });
  contractLines.forEach((line, index) => {
    const enterAt = CONTRACT_AT + 0.3 + index * LINE_GAP;
    pose(line, { x: mix(80, 0, spring(t, enterAt, 0.5, 0.85)), opacity: glide(t, enterAt, 0.25) });
  });
  contractWords.firstElementChild.style.opacity = glide(t, CONTRACT_AT + 0.2, 0.25);
  drawLock(t, { docked, left });
  pose(contractLabel, { opacity: glide(t, BRANCH_AT + 0.4, 0.25) - glide(t, WIRE_AT, 0.1) });
}

function drawLock(t, { docked, left }) {
  const dropped = spring(t, LOCK_AT, 0.5, 0.6);
  const shut = spring(t, LOCK_AT + 0.4, 0.28, 0.5);
  const size = mix(230, 176, docked) * (1 - left);
  pose(lockShackle, { y: mix(-3.6, 0, shut) });
  pose(contractLock, {
    x: mix(1566, 214, docked) - 16,
    y: mix(mix(90, 212, dropped), 428, docked) - 16,
    rotate: mix(16, 0, shut),
    scale: size / 32,
    origin: [16, 16],
    opacity: glide(t, LOCK_AT, 0.15),
  });
}

function drawWorktree(lane, t) {
  const { index, y, middle } = lane;
  const enterAt = BRANCH_AT + 0.42 + index * 0.07;
  const compacted = spring(t, WIRE_AT + 0.2, 0.6, 0.85);
  const foldAt = FOLD_AT + index * FOLD_GAP;
  const full = { x: 500, y, width: 920, height: LANE_HEIGHT, radius: 64 };
  const compact = { ...full, x: 64, width: 500 };
  const grown = mixBox({ ...full, y: middle, width: 0, height: 0, radius: 0 }, full, spring(t, enterAt, 0.5, 0.78));
  const box = mixBox(mixBox(grown, compact, compacted), { ...compact, y: middle, width: 0, height: 0 }, glide(t, foldAt + 0.12, 0.36));
  setBox(lane.worktree, box);
  const entered = glide(t, enterAt + 0.2, 0.25);
  const folded = glide(t, foldAt, 0.14);
  pose(lane.words, { x: box.x + mix(196, 178, compacted), y: middle + mix(0, 28, compacted), opacity: entered - folded });
  lane.path.style.opacity = 1 - glide(t, WIRE_AT, 0.14);
  drawWorker(lane, t, { x: box.x + mix(104, 100, compacted), enterAt, foldAt });
  const cleared = glide(t, WIRE_AT, 0.16);
  pose(lane.site, { x: SITE_X - 100, y: middle - 100, origin: [100, 100], scale: spring(t, enterAt + 0.28, 0.4, 0.7) * (1 - cleared) });
}

function drawWorker(lane, t, { x, enterAt, foldAt }) {
  const { middle, buildAt, passAt, mergeAt } = lane;
  const shown = spring(t, enterAt + 0.12, 0.45, 0.6);
  const ended = glide(t, mergeAt + 0.1, 0.25);
  const busy = glide(t, buildAt - 0.2, 0.3) - glide(t, passAt, 0.3);
  pose(lane.worker, {
    x: x - 16,
    y: middle - 16 - 7 * busy * Math.abs(Math.sin((t - buildAt) * 9)),
    rotate: 6 * busy * Math.sin((t - buildAt) * 9),
    scale: (144 / 32) * shown * (1 - ended),
    origin: [16, 16],
  });
  pose(lane.folder, {
    x: x - 16,
    y: middle - 16,
    scale: (132 / 32) * spring(t, mergeAt + 0.22, 0.45, 0.6) * (1 - glide(t, foldAt, 0.25)),
    origin: [16, 16],
  });
}

function drawBranches(lane, t) {
  const { index, middle, mergeAt } = lane;
  const retracted = glide(t, WIRE_AT, 0.2);
  lane.branch.setAttribute('d', `M350 464C440 464 420 ${middle} 510 ${middle}`);
  traceLine(lane.branch, glide(t, BRANCH_AT + 0.25 + index * 0.07, 0.45) - retracted);
  lane.merge.setAttribute('d', `M1400 ${middle}H1520`);
  traceLine(lane.merge, glide(t, mergeAt, 0.3) - retracted);
}

function drawModule(lane, t, shift) {
  const { index, middle, buildAt, passAt, mergeAt } = lane;
  const merged = spring(t, mergeAt, 0.5, 0.78);
  const joined = spring(t, WIRE_AT + 0.2 + index * 0.05, 0.6, 0.8);
  const left = glide(t, EXIT_AT, 0.14);
  const pace = (passAt - buildAt - 0.35) / lane.pieces.length;
  lane.pieces.forEach((piece, order) => assemblePiece(piece, t, buildAt + order * pace));
  const passed = spring(t, passAt, 0.4, 0.5);
  pose(lane.badge, { scale: passed, rotate: mix(-50, 0, passed), origin: [24.5, 24.5] });
  pose(lane.module, {
    x: mix(mix(SITE_X, SLOT_X, merged), lane.joinedX, joined) + shift - 16,
    y: mix(middle, JOINED_MODULE_Y, joined) - 16,
    scale: (mix(164, 290, joined) / 32) * (1 - left),
    origin: [16, 16],
  });
  setBox(lane.slot, { x: SLOT_X - 100, y: middle - 100, width: 200, height: 200, radius: 40 });
  pose(lane.slot, { opacity: glide(t, BRANCH_AT + 0.88, 0.25) - glide(t, WIRE_AT, 0.16) });
  traceLine(lane.wire, glide(t, WIRE_AT + 0.6 + index * 0.06, 0.45) - glide(t, EXIT_AT, 0.1));
  lane.wire.setAttribute('transform', `translate(${shift} 0)`);
}

function drawIntegration(t, shift) {
  const seed = { x: 1540, y: 464, width: 0, height: 0, radius: 0 };
  const opened = mixBox(seed, TRAY, spring(t, BRANCH_AT + 0.6, 0.5, 0.8));
  const joined = mixBox(opened, JOINED, spring(t, WIRE_AT + 0.2, 0.6, 0.85));
  const box = mixBox({ ...joined, x: joined.x + shift }, CENTRE, glide(t, EXIT_AT + 0.04, 0.2));
  setBox(integration, box);
  const left = glide(t, EXIT_AT, 0.14);
  pose(jointCheck, { x: JOINT_CHECK.x + shift, y: JOINT_CHECK.y, scale: spring(t, WIRE_AT + 0.5, 0.45, 0.65) * (1 - left) });
  const passed = spring(t, CHECK_AT, 0.42, 0.5);
  pose(jointCheckPassed, { scale: passed, rotate: mix(-50, 0, passed) });
  pose(jointCheckLabel, { x: shift, y: mix(30, 0, glide(t, WIRE_AT + 0.6, 0.4)), opacity: glide(t, WIRE_AT + 0.6, 0.25) - left });
}

function drawCaptions(t) {
  drawCaption(askCaption, t, PROMPT_AT + 0.4, CONTRACT_AT - 0.1);
  drawCaption(contractCaption, t, CONTRACT_AT + 0.2, BRANCH_AT + 0.05);
  drawCaption(lanesCaption, t, BRANCH_AT + 0.4, LANE_TIMES[0].passAt - 0.05);
  drawCaption(mergeCaption, t, LANE_TIMES[0].passAt + 0.15, WIRE_AT);
  drawCaption(wireCaption, t, WIRE_AT + 0.25, FOLD_AT - 0.1);
  drawCaption(foldCaption, t, FOLD_AT + 0.1, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(swarmScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  const promptTime = t - PROMPT_AT;
  const box = placePrompt(swarmPrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  drawPrompt(swarmPrompt, promptTime, { typeAt: mix(promptTime, TYPE_AT, TYPING_PACE), sendAt: SEND_AT, box });
  leaveDock(swarmPrompt, t, EXIT_AT);
  drawContract(t);
  const shift = JOINED_SHIFT_TO_CENTRE * spring(t, FOLD_AT + 0.95, 0.6, 0.85);
  drawIntegration(t, shift);
  for (const lane of lanes) {
    drawBranches(lane, t);
    drawWorktree(lane, t);
    drawModule(lane, t, shift);
  }
  drawCaptions(t);
}
