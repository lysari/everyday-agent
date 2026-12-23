const PROMPT_AT = 1.1;
const OPEN_AT = 0.2;
const TYPE_AT = 0.4;
const TYPING_PACE = 0.75;
const SEND_AT = 3.15;
const PLAN_AT = PROMPT_AT + SEND_AT + 0.1;
const TASK_TIMES = [
  { openAt: 7.1, rulesAt: 7.65, tuckAt: 8.55, workAt: 8.7, checkAt: 9.85, reportAt: 11.3 },
  { openAt: 12.4, rulesAt: 12.8, tuckAt: 13.4, workAt: 13.5, checkAt: 14.15, reportAt: 14.65 },
  { openAt: 15.2, rulesAt: 15.55, tuckAt: 16.1, workAt: 16.2, checkAt: 16.75, reportAt: 17.25 },
  { openAt: 17.75, rulesAt: 18.1, tuckAt: 18.65, workAt: 18.75, checkAt: 19.35, reportAt: 19.85 },
];
const PARK_AT = 6.75;
const GATHER_AT = 20.45;
const EXIT_AT = 23.2;
const RETURN_AT = EXIT_AT - 0.03;
const DURATION = RETURN_AT + 1.7;
const TASK = { width: 612, height: 152, radius: 48 };
const SHEET = { x: 740, y: 64, width: 1116, height: 800, radius: 72 };
const WORK = { x: 1298, y: 520, size: 500 };
const TUCKED_RULES = { x: 1736, y: 184, size: 144 };
const BADGE_CENTRE = 24.5;
const LANDED_BADGE_SCALE = 36 / 5.5;

const workflowScene = document.getElementById('workflow');
const workflowPrompt = readPrompt('workflow-prompt', TWO_LINE_BAR);
const mainChat = document.getElementById('main-chat');
const sheet = document.getElementById('sheet');
const sheetOutline = document.querySelector('#sheet-outline rect');
const sheetAgent = document.getElementById('sheet-agent');
const agentName = document.getElementById('agent-name');
const sheetRules = document.getElementById('sheet-rules');
const works = [...document.querySelectorAll('.work')];
const reports = [...document.querySelectorAll('.report')];
const tasks = [...document.querySelectorAll('.task')].map((node, index) => ({
  ...TASK_TIMES[index],
  index,
  y: Number(node.dataset.y),
  box: node.querySelector('.task-box'),
  idle: node.querySelector('.check-idle'),
  words: node.querySelector('.task-words'),
  passed: node.querySelector('.task-report'),
  work: works[index],
  pieces: readPieces(works[index]),
  report: reports[index],
}));
const planCaption = document.getElementById('plan-caption');
const agentCaption = document.getElementById('agent-caption');
const reportCaption = document.getElementById('report-caption');
const againCaption = document.getElementById('again-caption');
const smallCaption = document.getElementById('small-caption');
const taskTint = [readColour('surface'), readColour('picked-tint')];
const backdropStops = [
  { colour: readColour('backdrop-sky') },
  { at: PLAN_AT, colour: readColour('backdrop-lilac') },
  { at: TASK_TIMES[0].openAt, colour: readColour('backdrop-pink') },
  { at: TASK_TIMES[1].openAt, colour: readColour('backdrop-peach') },
  { at: TASK_TIMES[2].openAt, colour: readColour('backdrop-lemon') },
  { at: TASK_TIMES[3].openAt, colour: readColour('backdrop-mint') },
  { at: GATHER_AT, colour: readColour('backdrop-aqua') },
  { at: EXIT_AT, colour: readColour('backdrop-sky') },
];

function findParked(t) {
  return spring(t, PARK_AT, 0.5, 0.85) - spring(t, GATHER_AT, 0.55, 0.8);
}

function findTaskBox(task, t) {
  const gathered = { ...TASK, x: 360, y: task.y, width: 1200 };
  const parked = { ...TASK, x: 64, y: task.y };
  const split = mixBox(TWO_LINE_BAR, gathered, spring(t, PLAN_AT + task.index * 0.05, 0.55, 0.78));
  return mixBox(mixBox(split, parked, findParked(t)), CENTRE, glide(t, EXIT_AT + 0.04, 0.2));
}

function drawTask(task, t) {
  const box = findTaskBox(task, t);
  const middle = box.y + box.height / 2;
  const left = glide(t, EXIT_AT, 0.12);
  const shown = glide(t, PLAN_AT + 0.33 + task.index * 0.05, 0.25) - left;
  setBox(task.box, box);
  task.box.setAttribute('fill', mixColours(t, [
    { colour: taskTint[0] },
    { at: task.openAt - 0.05, colour: taskTint[1] },
    { at: task.reportAt + 0.35, colour: taskTint[0] },
  ]));
  task.box.style.opacity = t < PLAN_AT ? 0 : 1;
  pose(task.words, { x: box.x, y: middle, opacity: shown });
  pose(task.idle, { x: box.x + box.width - 76, y: middle, opacity: shown });
  pose(task.passed, {
    x: box.x + box.width - 144,
    y: middle,
    opacity: glide(t, GATHER_AT + 0.25 + task.index * 0.07, 0.25) - left,
  });
  drawReport(task, t, { x: box.x + box.width - 76, y: middle });
}

function drawReport(task, t, slot) {
  const shown = spring(t, task.checkAt, 0.4, 0.5);
  const landed = glide(t, task.reportAt, 0.5);
  const size = WORK.size / 32;
  const offset = (BADGE_CENTRE - 16) * size;
  pose(task.report, {
    x: mix(WORK.x + offset, slot.x, landed) - BADGE_CENTRE,
    y: mix(WORK.y + offset, slot.y, landed) - BADGE_CENTRE,
    rotate: mix(-50, 0, shown),
    scale: mix(size, LANDED_BADGE_SCALE, landed) * shown * (1 - glide(t, EXIT_AT, 0.2)),
    origin: [BADGE_CENTRE, BADGE_CENTRE],
  });
}

function drawSheet(task, t) {
  const seed = { x: 708, y: task.y + TASK.height / 2, width: 0, height: 0, radius: 0 };
  const opened = mixBox(seed, SHEET, spring(t, task.openAt, 0.5, 0.78));
  const box = mixBox(opened, seed, glide(t, task.reportAt + 0.08, 0.32));
  setBox(sheet, box);
  setBox(sheetOutline, box);
  const left = glide(t, task.reportAt, 0.14);
  agentName.textContent = `Agent ${task.index + 1}`;
  pose(sheetAgent, {
    y: mix(40, 0, spring(t, task.openAt + 0.26, 0.45, 0.7)),
    opacity: glide(t, task.openAt + 0.26, 0.2) - left,
  });
  drawRules(task, t, left);
}

function drawRules(task, t, left) {
  const tucked = spring(t, task.tuckAt, 0.5, 0.8);
  const size = mix(520, TUCKED_RULES.size, tucked) * spring(t, task.rulesAt, 0.45, 0.62);
  pose(sheetRules, {
    x: mix(WORK.x, TUCKED_RULES.x, tucked) - 16,
    y: mix(WORK.y, TUCKED_RULES.y, tucked) - 16,
    rotate: mix(-14, 0, spring(t, task.rulesAt, 0.5, 0.5)),
    scale: size / 32,
    origin: [16, 16],
    opacity: 1 - left,
  });
}

function drawWork(task, t) {
  if (!showScene(task.work, t >= task.workAt && t < task.reportAt + 0.4)) return;
  const left = glide(t, task.reportAt, 0.2);
  const pace = (task.checkAt - task.workAt) / (task.pieces.length + 1);
  pose(task.work, {
    x: WORK.x - 16,
    y: WORK.y - 16,
    scale: (WORK.size / 32) * (1 - 0.4 * left),
    origin: [16, 16],
    opacity: 1 - left,
  });
  task.pieces.forEach((piece, index) => assemblePiece(piece, t, task.workAt + index * pace));
}

function drawCaptions(t) {
  const [first, second] = tasks;
  drawCaption(planCaption, t, PLAN_AT + 0.15, first.openAt - 0.05);
  drawCaption(agentCaption, t, first.openAt + 0.15, first.checkAt - 0.05);
  drawCaption(reportCaption, t, first.checkAt + 0.1, second.openAt + 0.1);
  drawCaption(againCaption, t, second.openAt + 0.3, GATHER_AT);
  drawCaption(smallCaption, t, GATHER_AT + 0.15, EXIT_AT);
}

function drawFilm(t) {
  backdrop.setAttribute('fill', mixColours(t, backdropStops, 0.35));
  drawTitle(t, { leaveAt: PROMPT_AT, returnAt: RETURN_AT });
  if (!showScene(workflowScene, t >= PROMPT_AT && t < EXIT_AT + 0.6)) return;
  const promptTime = t - PROMPT_AT;
  const box = placePrompt(workflowPrompt, promptTime, { openAt: OPEN_AT, sendAt: SEND_AT });
  drawPrompt(workflowPrompt, promptTime, { typeAt: mix(promptTime, TYPE_AT, TYPING_PACE), sendAt: SEND_AT, box });
  leaveDock(workflowPrompt, t, EXIT_AT);
  pose(mainChat, {
    x: mix(360, 64, findParked(t)),
    opacity: glide(t, PLAN_AT + 0.3, 0.25) - glide(t, EXIT_AT, 0.12),
  });
  for (const task of tasks) {
    drawTask(task, t);
    drawWork(task, t);
  }
  drawSheet(tasks.findLast((task) => t >= task.openAt) ?? tasks[0], t);
  drawCaptions(t);
}
