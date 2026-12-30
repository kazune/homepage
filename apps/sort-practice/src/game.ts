export function createGame(reveal: (values: readonly number[]) => void) {
  let length = 0;
  let values: number[] = [];

  function init(n: number): void {
    if (!Number.isInteger(n) || n < 0 || n > 0x7fff_ffff) {
      throw new RangeError("Invalid array length");
    }
    values = Array.from({ length: 2 * n }, (_, index) =>
      index < n ? Math.floor(Math.random() * n) + 1 : Infinity,
    );
    length = n;
  }

  function valueAt(index: number): number {
    if (!Number.isInteger(index) || index < 0 || index >= values.length) {
      throw new RangeError("Index out of bounds");
    }
    return values[index];
  }

  function compare(i: number, j: number): -1 | 0 | 1 {
    const left = valueAt(i);
    const right = valueAt(j);
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  }

  function swap(i: number, j: number): void {
    const left = valueAt(i);
    const right = valueAt(j);
    values[i] = right;
    values[j] = left;
  }

  function submit(): boolean {
    const sorted = values.every(
      (value, index) => index === 0 || values[index - 1] <= value,
    );
    if (sorted) reveal(values.slice(0, length));
    return sorted;
  }

  return { init, compare, swap, submit };
}
