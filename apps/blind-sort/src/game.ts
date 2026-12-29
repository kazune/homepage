export function createGame(reveal: (values: readonly number[]) => void) {
  let values: number[] = [];

  function init(n: number): void {
    if (!Number.isInteger(n) || n < 2 || n > 0xffff_ffff) {
      throw new RangeError("Invalid array length");
    }
    values = Array.from({ length: n }, () => Math.floor(Math.random() * n) + 1);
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
    const sorted = values.length > 0 && values.every(
      (value, index) => index === 0 || values[index - 1] <= value,
    );
    if (sorted) reveal(values.slice());
    return sorted;
  }

  return { init, compare, swap, submit };
}
