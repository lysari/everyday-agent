const RULE_TYPE_AT = 0.35;
const RULE_SEND_AT = 1.85;
const RULES_AT = 1.95;
const EXPORT_AT = 3.5;
const FLAG_AT = 4.15;
const CORRECT_AT = 4.6;
const RULE_EXIT_AT = 5.75;
const RULES_CARD = { x: 330, y: 80, width: 1260, height: 760, radius: 72 };
const SLOT = { x: 400, y: 444, width: 1120, height: 130, radius: 44 };
const REMINDER = { x: 480, y: 190, width: 960, height: 150, radius: 52 };
const CENTRE = { x: 960, y: 540, width: 0, height: 0, radius: 0 };
const EXPORT_CARD = { x: 110, y: 430, width: 1700, height: 320, radius: 72 };

const rulePrompt = readPrompt('rule-prompt', TWO_LINE_BAR);
const rulesCard = document.getElementById('rules-card');
const rulesHeading = document.getElementById('rules-heading');
const [firstSavedRule, secondSavedRule] = document.querySelectorAll('.rule-saved');
const newRuleBox = document.getElementById('new-rule-box');
const newRuleLabel = document.getElementById('new-rule-label');
const newRuleWidth = newRuleLabel.getComputedTextLength();
const exportFlag = document.getElementById('export-flag');
const exportWord = document.getElementById('export-word');
const exportDefault = document.getElementById('export-default');
const exportRest = document.getElementById('export-rest');
const wordWidth = exportWord.getComputedTextLength();
const defaultWidth = exportDefault.getComputedTextLength();
const restWidth = exportRest.getComputedTextLength();
const exportBadge = document.getElementById('export-badge');
const savedCaption = document.getElementById('saved-caption');
const newRuleTint = [readColour('surface'), readColour('picked-tint'), readColour('surface')];

function drawRules(t) {
  const shown = spring(t, RULES_AT, 0.6, 0.8);
  const parted = spring(t, RULES_AT + 0.45, 0.5, 0.6);
  const opened = mixBox(SLOT, RULES_CARD, shown);
  const turned = mixBox(opened, EXPORT_CARD, spring(t, EXPORT_AT, 0.6, 0.8));
  setBox(rulesCard, mixBox(turned, CENTRE, glide(t, RULE_EXIT_AT + 0.06, 0.24)));
  rulesCard.style.opacity = glide(t, RULES_AT, 0.15);
  const left = glide(t, EXPORT_AT - 0.32, 0.18);
  const contentY = mix(80, 0, shown);
  pose(rulesHeading, { y: contentY, opacity: glide(t, RULES_AT + 0.15, 0.25) - left });
  pose(firstSavedRule, { y: 372 + mix(24, 0, parted) + contentY, opacity: glide(t, RULES_AT + 0.22, 0.25) - left });
  pose(secondSavedRule, { y: 688 - mix(24, 0, parted) + contentY, opacity: glide(t, RULES_AT + 0.29, 0.25) - left });
}

function drawNewRule(t) {
  const lifted = { ...SLOT, x: 350, y: 429, width: 1220, height: 160 };
  const formed = mixBox(TWO_LINE_BAR, lifted, spring(t, RULE_SEND_AT + 0.1, 0.45, 0.85));
  const slotted = mixBox(formed, SLOT, spring(t, RULES_AT + 0.45, 0.55, 0.68));
  const reminded = mixBox(slotted, REMINDER, spring(t, EXPORT_AT - 0.25, 0.65, 0.8));
  const box = mixBox(reminded, CENTRE, glide(t, RULE_EXIT_AT + 0.06, 0.24));
  setBox(newRuleBox, box);
  newRuleBox.setAttribute('fill', mixColours(t, [
    { colour: newRuleTint[0] },
    { at: RULE_SEND_AT + 0.1, colour: newRuleTint[1] },
    { at: EXPORT_AT - 0.2, colour: newRuleTint[2] },
  ]));
  newRuleBox.style.opacity = t < RULE_SEND_AT ? 0 : 1;
  const centred = spring(t, EXPORT_AT - 0.25, 0.65, 0.8);
  pose(newRuleLabel, {
    x: mix(box.x + 56, box.x + (box.width - newRuleWidth) / 2, centred),
    y: box.y + box.height / 2 + 21,
    opacity: glide(t, RULE_SEND_AT + 0.3, 0.25) - glide(t, RULE_EXIT_AT, 0.12),
  });
}

function drawExport(t) {
  const entered = spring(t, EXPORT_AT + 0.25, 0.5, 0.8);
  const closed = spring(t, CORRECT_AT + 0.12, 0.5, 0.72);
  const lineWidth = wordWidth + defaultWidth * (1 - closed) + restWidth;
  const left = 960 - lineWidth / 2;
  const baseline = EXPORT_CARD.y + mix(260, 185, entered);
  const shown = glide(t, EXPORT_AT + 0.3, 0.25);
  const opacity = shown - glide(t, RULE_EXIT_AT, 0.12);
  pose(exportWord, { x: left, y: baseline, opacity });
  pose(exportDefault, { x: left + wordWidth, y: baseline + 60 * glide(t, CORRECT_AT, 0.3), opacity: shown - glide(t, CORRECT_AT, 0.16) });
  pose(exportRest, { x: left + lineWidth - restWidth, y: baseline, opacity });
  setBox(exportFlag, { x: left + wordWidth - 14, y: baseline - 84, width: Math.max(0, defaultWidth * (1 - closed) - 18), height: 116, radius: 22 });
  exportFlag.style.opacity = glide(t, FLAG_AT, 0.2) - glide(t, CORRECT_AT + 0.1, 0.2);
  const badgeShown = spring(t, CORRECT_AT + 0.4, 0.45, 0.48) - glide(t, RULE_EXIT_AT, 0.25);
  pose(exportBadge, { x: 1764, y: 728, scale: Math.max(0, badgeShown), rotate: mix(-50, 0, badgeShown) });
}

function drawRule(t) {
  drawRules(t);
  drawExport(t);
  drawNewRule(t);
  drawPrompt(rulePrompt, t, { typeAt: RULE_TYPE_AT, sendAt: RULE_SEND_AT, box: dockPrompt(rulePrompt, t, RULE_SEND_AT) });
  leaveDock(rulePrompt, t, RULE_EXIT_AT);
  drawCaption(savedCaption, t, RULES_AT + 0.6, RULE_EXIT_AT);
}
