import { createGame } from "./game.js";

const instructions = document.querySelector<HTMLParagraphElement>("#instructions")!;
const positions = document.querySelector<HTMLDivElement>("#positions")!;
const revealed = document.querySelector<HTMLParagraphElement>("#revealed")!;
const compareButton = document.querySelector<HTMLButtonElement>("#compare")!;
const swapButton = document.querySelector<HTMLButtonElement>("#swap")!;
const submitButton = document.querySelector<HTMLButtonElement>("#submit")!;
const nextButton = document.querySelector<HTMLButtonElement>("#next")!;
const result = document.querySelector<HTMLParagraphElement>("#result")!;

const { init, compare, swap, submit } = createGame((values) => {
  positionButtons.forEach((button, index) => {
    button.textContent = String(values[index]);
  });
  if (values.length === 0) {
    revealed.textContent = "配列 []";
    revealed.hidden = false;
  }
});

let length = 0;
const selected: number[] = [];
let positionButtons: HTMLButtonElement[] = [];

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
  result.textContent = length < 2
    ? "比較・交換は2要素から使えます。"
    : "位置を2つ選んでください。";
  return false;
}

function start(): void {
  init(length);
  instructions.textContent = length < 2
    ? "「整列完了」を押してください。"
    : "2つの位置を選び、比較と交換で値を昇順に並べてください。";
  selected.length = 0;
  result.textContent = "";
  revealed.hidden = true;
  revealed.textContent = "";
  compareButton.hidden = false;
  swapButton.hidden = false;
  submitButton.hidden = false;
  nextButton.hidden = true;
  positionButtons = Array.from({ length }, (_, index) => {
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
      updateSelection();
    });
    return button;
  });
  positions.replaceChildren(...positionButtons);
  updateSelection();
}

compareButton.addEventListener("click", () => {
  if (!canOperate()) return;
  const [first, second] = selected;
  const left = Math.min(first, second);
  const right = Math.max(first, second);
  const relation = ["<", "=", ">"][compare(left, right) + 1];
  result.textContent = `[${left}] ${relation} [${right}]`;
});

swapButton.addEventListener("click", () => {
  if (!canOperate()) return;
  const [i, j] = selected;
  swap(i, j);
  result.textContent = `[${i}] と [${j}] を交換しました`;
});

submitButton.addEventListener("click", () => {
  if (!submit()) {
    result.textContent = "失敗";
    return;
  }

  result.textContent = "成功";
  instructions.textContent = `「次へ」で${length + 1}要素に挑戦。`;
  positionButtons.forEach((button) => { button.disabled = true; });
  compareButton.hidden = true;
  swapButton.hidden = true;
  submitButton.hidden = true;
  nextButton.hidden = false;
  nextButton.focus();
});

nextButton.addEventListener("click", () => {
  length += 1;
  start();
  positionButtons[0].focus();
});

start();
