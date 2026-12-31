import { createGame } from "./game.js";

const theme = document.querySelector<HTMLSelectElement>("#theme")!;
const settingsToggle = document.querySelector<HTMLButtonElement>("#settings-toggle")!;
const settings = document.querySelector<HTMLDivElement>("#settings")!;
const instructions = document.querySelector<HTMLParagraphElement>("#instructions")!;
const level = document.querySelector<HTMLParagraphElement>("#level")!;
const positions = document.querySelector<HTMLDivElement>("#positions")!;
const auxiliaryOption = document.querySelector<HTMLDivElement>("#auxiliary-option")!;
const auxiliaryUsed = document.querySelector<HTMLSpanElement>("#auxiliary-used")!;
const showAuxiliary = document.querySelector<HTMLInputElement>("#show-auxiliary")!;
const auxiliaryPositions = document.querySelector<HTMLDivElement>("#auxiliary-positions")!;
const compareButton = document.querySelector<HTMLButtonElement>("#compare")!;
const swapButton = document.querySelector<HTMLButtonElement>("#swap")!;
const submitButton = document.querySelector<HTMLButtonElement>("#submit")!;
const replayButton = document.querySelector<HTMLButtonElement>("#replay")!;
const nextButton = document.querySelector<HTMLButtonElement>("#next")!;
const replayControls = document.querySelector<HTMLDivElement>("#replay-controls")!;
const initialState = document.querySelector<HTMLButtonElement>("#initial-state")!;
const previousOperation = document.querySelector<HTMLButtonElement>("#previous-operation")!;
const playback = document.querySelector<HTMLButtonElement>("#playback")!;
const playbackIcon = playback.querySelector("span")!;
const nextOperation = document.querySelector<HTMLButtonElement>("#next-operation")!;
const result = document.querySelector<HTMLParagraphElement>("#result")!;
const operationCount = document.querySelector<HTMLParagraphElement>("#operation-count")!;

const { init, compare, swap, submit } = createGame((values) => {
  replayValues = values.concat(Array<number>(length).fill(Infinity));
  showValues();
});

let length = 0;
const selected: number[] = [];
let positionButtons: HTMLButtonElement[] = [];
type Operation = {
  positions: [number, number];
  message: string;
} & ({ kind: "compare"; relation: -1 | 0 | 1 } | { kind: "swap" });

const history: Operation[] = [];
let consecutiveSwaps = 0;
let totalComparisons = 0;
let replayValues: number[] = [];
let replayStep = 0;
let playbackTimer: number | undefined;

function stopPlayback(): void {
  window.clearInterval(playbackTimer);
  playbackTimer = undefined;
}

function updatePlaybackButton(): void {
  const playing = playbackTimer !== undefined;
  const finished = replayStep === history.length;
  playbackIcon.textContent = playing ? "Ⅱ" : finished ? "↻" : "▶";
  playback.setAttribute("aria-label", playing ? "一時停止" : finished ? "やり直し" : "再生");
}

function showValues(): void {
  positionButtons.forEach((button, index) => {
    button.textContent = replayValues[index] === Infinity ? "∞" : String(replayValues[index]);
  });
}

function replaySwap(operation: Operation): void {
  if (operation.kind === "swap") {
    const [i, j] = operation.positions;
    [replayValues[i], replayValues[j]] = [replayValues[j], replayValues[i]];
  }
}

function showOperationColors(operation?: Operation, darkerSwap = false): void {
  positionButtons.forEach((button, index) => {
    button.removeAttribute("data-operation");
    if (!operation) return;

    const [left, right] = operation.positions;
    if (operation.kind === "swap") {
      if (index === left || index === right) {
        button.dataset.operation = darkerSwap ? "swap-dark" : "swap";
      }
    } else if (
      (index === left && operation.relation >= 0)
      || (index === right && operation.relation <= 0)
    ) {
      button.dataset.operation = "compare";
    }
  });
}

function countComparisons(steps: number): number {
  let comparisons = 0;
  for (let index = 0; index < steps; index += 1) {
    if (history[index].kind === "compare") comparisons += 1;
  }
  return comparisons;
}

function showReplayStep(): void {
  showValues();
  const operation = history[replayStep - 1];
  positionButtons.forEach((button, index) => {
    button.toggleAttribute("data-replay-target", operation?.positions.includes(index) ?? false);
  });
  showOperationColors(operation);
  result.textContent = operation?.message ?? "最初の配列";
  const comparisons = countComparisons(replayStep);
  const swaps = replayStep - comparisons;
  const totalSwaps = history.length - totalComparisons;
  operationCount.textContent = `比較 ${comparisons}/${totalComparisons}回・交換 ${swaps}/${totalSwaps}回`;
  initialState.disabled = replayStep === 0;
  previousOperation.disabled = replayStep === 0;
  nextOperation.disabled = replayStep === history.length;
  updatePlaybackButton();
}

function updateSelection(): void {
  positionButtons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(selected.includes(index)));
  });
  const needsSelection = selected.length < 2;
  compareButton.toggleAttribute("data-needs-selection", needsSelection);
  swapButton.toggleAttribute("data-needs-selection", needsSelection);
}

function canOperate(): boolean {
  if (selected.length === 2) return true;
  result.textContent = length < 2 && auxiliaryPositions.hidden
    ? "比較・交換は2要素から使えます。"
    : "位置を2つ選んでください。";
  return false;
}

function recordOperation(operation: Operation): void {
  history.push(operation);
  if (operation.positions.some((index) => index >= length)) {
    showAuxiliary.disabled = true;
    auxiliaryUsed.hidden = false;
  }
}

showAuxiliary.addEventListener("change", () => {
  auxiliaryPositions.hidden = !showAuxiliary.checked;
  if (auxiliaryPositions.hidden) {
    for (let index = selected.length - 1; index >= 0; index -= 1) {
      if (selected[index] >= length) selected.splice(index, 1);
    }
    updateSelection();
  }
});

function start(): void {
  stopPlayback();
  consecutiveSwaps = 0;
  init(length);
  auxiliaryOption.hidden = length === 0;
  auxiliaryUsed.hidden = true;
  showAuxiliary.disabled = false;
  auxiliaryPositions.hidden = !showAuxiliary.checked;
  level.textContent = `レベル ${length}`;
  history.length = 0;
  operationCount.textContent = "";
  replayValues = [];
  replayStep = 0;
  instructions.textContent = length < 2
    ? "「整列完了」を押してください。"
    : "2つの位置を選び、比較と交換で値を昇順に並べてください。";
  selected.length = 0;
  result.textContent = "";
  compareButton.hidden = false;
  swapButton.hidden = false;
  submitButton.hidden = false;
  replayButton.hidden = true;
  replayControls.hidden = true;
  nextButton.hidden = true;
  positionButtons = Array.from({ length: 2 * length }, (_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `[${index}]`;
    button.addEventListener("click", () => {
      const selectionIndex = selected.indexOf(index);
      if (selectionIndex >= 0) {
        selected.splice(selectionIndex, 1);
      } else {
        if (selected.length === 2) selected.shift();
        selected.push(index);
      }
      result.textContent = "";
      consecutiveSwaps = 0;
      showOperationColors();
      updateSelection();
    });
    return button;
  });
  positions.replaceChildren(...positionButtons.slice(0, length));
  auxiliaryPositions.replaceChildren(...positionButtons.slice(length));
  updateSelection();
}

compareButton.addEventListener("click", () => {
  if (!canOperate()) return;
  consecutiveSwaps = 0;
  const [first, second] = selected;
  const left = Math.min(first, second);
  const right = Math.max(first, second);
  const relation = compare(left, right);
  const symbol = ["<", "=", ">"][relation + 1];
  const message = `[${left}] ${symbol} [${right}]`;
  const operation: Operation = { kind: "compare", positions: [left, right], relation, message };
  recordOperation(operation);
  showOperationColors(operation);
  result.textContent = message;
});

swapButton.addEventListener("click", () => {
  if (!canOperate()) return;
  const [i, j] = selected;
  swap(i, j);
  const message = `[${i}] と [${j}] を交換しました`;
  const operation: Operation = { kind: "swap", positions: [i, j], message };
  recordOperation(operation);
  consecutiveSwaps += 1;
  showOperationColors(operation, consecutiveSwaps % 2 === 0);
  result.textContent = consecutiveSwaps > 1 ? `${message} ×${consecutiveSwaps}` : message;
});

submitButton.addEventListener("click", () => {
  consecutiveSwaps = 0;
  showOperationColors();
  if (!submit()) {
    result.textContent = "失敗";
    return;
  }

  result.textContent = "成功";
  totalComparisons = countComparisons(history.length);
  operationCount.textContent = `比較 ${totalComparisons}回・交換 ${history.length - totalComparisons}回`;
  const nextLevel = length + 1;
  nextButton.textContent = `レベル ${nextLevel} に進む`;
  const continueMessage = `次は${nextLevel}要素に挑戦できます。`;
  instructions.textContent = length < 2 && !showAuxiliary.disabled
    ? `長さ${length}の配列は必ず整列しています。${continueMessage}`
    : continueMessage;
  positionButtons.forEach((button) => { button.disabled = true; });
  compareButton.hidden = true;
  swapButton.hidden = true;
  submitButton.hidden = true;
  replayButton.hidden = history.length === 0;
  nextButton.hidden = false;
  nextButton.focus();
});

function rewindReplay(): void {
  stopPlayback();
  while (replayStep > 0) {
    replayStep -= 1;
    replaySwap(history[replayStep]);
  }
  showReplayStep();
}

replayButton.addEventListener("click", () => {
  replayStep = history.length;
  replayControls.hidden = false;
  rewindReplay();
  playback.focus();
  replayButton.hidden = true;
});

initialState.addEventListener("click", () => {
  rewindReplay();
  playback.focus();
});

previousOperation.addEventListener("click", () => {
  stopPlayback();
  replayStep -= 1;
  replaySwap(history[replayStep]);
  showReplayStep();
  if (previousOperation.disabled) nextOperation.focus();
});

function advanceReplay(): void {
  replaySwap(history[replayStep]);
  replayStep += 1;
  if (replayStep === history.length) stopPlayback();
  showReplayStep();
}

nextOperation.addEventListener("click", () => {
  stopPlayback();
  advanceReplay();
  if (nextOperation.disabled) playback.focus();
});

playback.addEventListener("click", () => {
  if (playbackTimer !== undefined) {
    stopPlayback();
    updatePlaybackButton();
    return;
  }
  if (replayStep === history.length) rewindReplay();
  playbackTimer = window.setInterval(advanceReplay, 1000);
  updatePlaybackButton();
});

nextButton.addEventListener("click", () => {
  length += 1;
  start();
  positionButtons[0].focus();
});

settingsToggle.addEventListener("click", () => {
  settings.hidden = !settings.hidden;
  settingsToggle.setAttribute("aria-expanded", String(!settings.hidden));
});

theme.value = "system";
theme.addEventListener("change", () => {
  document.documentElement.dataset.theme = theme.value;
});

showAuxiliary.checked = false;
start();
