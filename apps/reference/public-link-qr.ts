/** QR Model 2, version 6-L, byte mode, mask 0. Fixed version bounds the implementation.
 * Two 68-byte data blocks each have 18 Reed–Solomon parity bytes. No external service. */
export function publicLinkQrMatrix(url: string): boolean[][] | undefined {
  const bytes = new TextEncoder().encode(url);
  if (bytes.length > 134) return undefined;
  const bits: number[] = [];
  const append = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  append(4, 4);
  append(bytes.length, 8);
  for (const byte of bytes) append(byte, 8);
  append(0, Math.min(4, 1088 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
  for (let pad = 0; data.length < 136; pad++) data.push(pad % 2 ? 0x11 : 0xec);
  const multiply = (a: number, b: number) => {
    let value = 0;
    while (b) {
      if (b & 1) value ^= a;
      a = (a << 1) ^ (a & 128 ? 0x11d : 0);
      b >>>= 1;
    }
    return value;
  };
  let generator = [1];
  let root = 1;
  for (let i = 0; i < 18; i++) {
    const next = Array<number>(generator.length + 1).fill(0);
    generator.forEach((coefficient, j) => {
      next[j] = next[j]! ^ coefficient;
      next[j + 1] = next[j + 1]! ^ multiply(coefficient, root);
    });
    generator = next;
    root = multiply(root, 2);
  }
  const blocks = [data.slice(0, 68), data.slice(68)];
  const parity = blocks.map((block) => {
    const work = [...block, ...Array<number>(18).fill(0)];
    for (let i = 0; i < 68; i++) {
      const factor = work[i]!;
      for (let j = 0; j < generator.length; j++) work[i + j] = work[i + j]! ^ multiply(generator[j]!, factor);
    }
    return work.slice(68);
  });
  const codewords: number[] = [];
  for (let i = 0; i < 68; i++) codewords.push(blocks[0]![i]!, blocks[1]![i]!);
  for (let i = 0; i < 18; i++) codewords.push(parity[0]![i]!, parity[1]![i]!);
  const size = 41;
  const grid = Array.from({ length: size }, () => Array<boolean | null>(size).fill(null));
  const set = (x: number, y: number, value: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) grid[y]![x] = value;
  };
  for (const [left, top] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ] as const) {
    for (let y = -1; y <= 7; y++)
      for (let x = -1; x <= 7; x++) {
        const inside = x >= 0 && x < 7 && y >= 0 && y < 7;
        const dark = inside && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4));
        set(left + x, top + y, dark);
      }
  }
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      const distance = Math.max(Math.abs(dx), Math.abs(dy));
      set(34 + dx, 34 + dy, distance !== 1);
    }
  for (let i = 8; i < size - 8; i++) {
    if (grid[6]![i] === null) set(i, 6, i % 2 === 0);
    if (grid[i]![6] === null) set(6, i, i % 2 === 0);
  }
  // BCH-encoded format bits for error correction L / mask 0.
  const format = 0x77c4;
  for (let i = 0; i < 15; i++) {
    const bit = ((format >>> i) & 1) === 1;
    set(8, i < 6 ? i : i < 8 ? i + 1 : size - 15 + i, bit);
    set(i < 8 ? size - i - 1 : i === 8 ? 7 : 14 - i, 8, bit);
  }
  set(8, size - 8, true);
  let row = size - 1;
  let direction = -1;
  let position = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    while (true) {
      for (let x = right; x >= right - 1; x--) {
        if (grid[row]![x] !== null) continue;
        const dark =
          position < codewords.length * 8 && ((codewords[position >>> 3]! >>> (7 - (position & 7))) & 1) === 1;
        set(x, row, dark !== ((row + x) % 2 === 0));
        position++;
      }
      row += direction;
      if (row < 0 || row >= size) {
        row -= direction;
        direction = -direction;
        break;
      }
    }
  }
  return grid.map((line) => line.map(Boolean));
}

export function publicLinkQrImage(url: string): string | undefined {
  const matrix = publicLinkQrMatrix(url);
  if (!matrix) return undefined;
  const path = matrix
    .flatMap((row, y) => row.flatMap((dark, x) => (dark ? ["M" + (x + 4) + "," + (y + 4) + "h1v1h-1z"] : [])))
    .join("");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 49 49" width="294" height="294" shape-rendering="crispEdges"><rect width="49" height="49" fill="white"/><path fill="black" d="' +
    path +
    '"/></svg>';
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
