const CHARACTERS_PER_SECOND = 32;
const PILL = { x: 64, y: 936, height: 96, radius: 48 };
const ONE_LINE_BAR = { x: 220, y: 436, width: 1480, height: 208, radius: 80 };
const TWO_LINE_BAR = { x: 220, y: 388, width: 1480, height: 304, radius: 80 };

function readPrompt(id, bar) {
  const node = document.getElementById(id);
  const lines = [...node.querySelectorAll('.prompt-line')].map((line) => ({
    node: line,
    words: line.textContent,
    x: Number(line.getAttribute('x')),
    y: Number(line.getAttribute('y')),
  }));
  const small = node.querySelector('.prompt-small');
  small.textContent = lines.map((line) => line.words).join('');
  return {
    node,
    bar,
    lines,
    small,
    pill: { ...PILL, width: small.getComputedTextLength() + 96 },
    box: node.querySelector('.prompt-box'),
    large: node.querySelector('.prompt-large'),
    caret: node.querySelector('.caret'),
    send: node.querySelector('.send'),
    ready: node.querySelector('.send-ready'),
  };
}

function typeWords(prompt, t, typeAt) {
  let remaining = Math.max(0, Math.floor((t - typeAt) * CHARACTERS_PER_SECOND));
  let caretLine = prompt.lines[0];
  for (const line of prompt.lines) {
    if (remaining > 0) caretLine = line;
    line.node.textContent = line.words.slice(0, remaining);
    remaining = Math.max(0, remaining - line.words.length);
  }
  const isTyping = t > typeAt && remaining === 0;
  const blink = isTyping ? 1 : 0.5 + 0.5 * Math.cos(t * 2 * Math.PI);
  prompt.caret.setAttribute('x', caretLine.x + caretLine.node.getComputedTextLength() + 8);
  prompt.caret.setAttribute('y', caretLine.y - 68);
  prompt.caret.style.opacity = blink * glide(t, 0.1, 0.3);
  prompt.ready.style.opacity = glide(t, typeAt, 0.3);
}

function drawPrompt(prompt, t, { typeAt, sendAt, box }) {
  const opened = clamp((box.height / prompt.bar.height) * 3 - 2, 0, 1);
  typeWords(prompt, t, typeAt);
  prompt.caret.style.opacity *= opened;
  setBox(prompt.box, box);
  const press = 0.14 * (glide(t, sendAt - 0.12, 0.14) - spring(t, sendAt, 0.3, 0.5));
  const sendShown = Math.max(0, spring(t, 0.08, 0.4, 0.6) - glide(t, sendAt + 0.12, 0.25)) * opened;
  pose(prompt.large, { x: box.x, y: box.y, opacity: 1 - glide(t, sendAt + 0.06, 0.16) });
  pose(prompt.send, {
    x: box.x + box.width - 104,
    y: box.y + box.height - 104,
    scaleX: (1 + press / 2) * sendShown,
    scaleY: (1 - press) * sendShown,
  });
  pose(prompt.small, { x: box.x + 48, y: box.y + 63, opacity: glide(t, sendAt + 0.34, 0.25) });
}

function dockPrompt(prompt, t, sendAt) {
  return mixBox(prompt.bar, prompt.pill, spring(t, sendAt + 0.1, 0.55, 0.8));
}

function leaveDock(prompt, t, leaveAt) {
  pose(prompt.node, { y: mix(0, 180, glide(t, leaveAt, 0.4)) });
}
