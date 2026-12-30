import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const source = await readFile(new URL("../dist/assets/game.js", import.meta.url));
const { createGame } = await import(`data:text/javascript;base64,${source.toString("base64")}`);

test("比較と交換ができ、成功した申告だけが値を開示する", (t) => {
  const samples = [0.9, 0, 0, 0.99, 0.99];
  const random = t.mock.method(Math, "random", () => samples.shift());
  const reveals = [];
  const game = createGame((values) => reveals.push(values));

  game.init(3);
  assert.equal(random.mock.callCount(), 3);
  assert.equal(game.compare(0, 1), 1);
  assert.equal(game.compare(1, 0), -1);
  assert.equal(game.compare(1, 2), 0);
  assert.equal(game.submit(), false);
  assert.deepEqual(reveals, []);
  game.swap(0, 2);
  assert.deepEqual(reveals, []);
  assert.equal(game.submit(), true);
  assert.deepEqual(reveals, [[1, 1, 3]]);

  game.init(2);
  assert.equal(random.mock.callCount(), 5);
  assert.equal(game.submit(), true);
  assert.deepEqual(reveals, [[1, 1, 3], [2, 2]]);
});

test("0要素と1要素の配列は申告に成功する", (t) => {
  t.mock.method(Math, "random", () => 0);
  const reveals = [];
  const game = createGame((values) => reveals.push(values));

  game.init(0);
  assert.deepEqual(reveals, []);
  assert.equal(game.submit(), true);

  game.init(1);
  assert.deepEqual(reveals, [[]]);
  assert.equal(game.submit(), true);
  assert.deepEqual(reveals, [[], [1]]);
});

test("不正な添字での交換は配列を変更しない", (t) => {
  t.mock.method(Math, "random", () => 0);
  const game = createGame(() => {});
  assert.throws(() => game.init(-1), RangeError);
  assert.throws(() => game.init(2.5), RangeError);
  game.init(2);
  assert.throws(() => game.compare(-1, 0), RangeError);
  assert.throws(() => game.swap(0, 4), RangeError);
  assert.throws(() => game.swap(0.5, 1), RangeError);
  assert.equal(game.compare(0, 1), 0);
});

test("補助領域に退避した値を比較・交換してマージできる", (t) => {
  const samples = [0.5, 0, 0.5];
  t.mock.method(Math, "random", () => samples.shift());
  const reveals = [];
  const game = createGame((values) => reveals.push(values));
  game.init(3);

  assert.equal(game.compare(0, 3), -1);
  assert.equal(game.compare(3, 4), 0);
  game.swap(0, 3);
  game.swap(1, 4);
  game.swap(2, 5);
  assert.equal(game.submit(), false);
  assert.equal(game.compare(3, 4), 1);
  game.swap(0, 4);
  assert.equal(game.compare(3, 5), 0);
  game.swap(1, 3);
  assert.equal(game.compare(3, 5), 1);
  game.swap(2, 5);

  assert.equal(game.submit(), true);
  assert.deepEqual(reveals, [[1, 2, 2]]);
});

test("1要素でも実データを補助領域に残すと失敗する", (t) => {
  t.mock.method(Math, "random", () => 0);
  const game = createGame(() => {});
  game.init(1);
  game.swap(0, 1);
  assert.equal(game.submit(), false);
  game.swap(0, 1);
  assert.equal(game.submit(), true);
});
