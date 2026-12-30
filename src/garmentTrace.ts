// Local, dependency-free cutout and vector artwork for uploaded clothing photos.
export interface Pixels { data: Uint8ClampedArray; width: number; height: number }

const distance = (data: Uint8ClampedArray, i: number, color: number[]) =>
 Math.hypot(data[i] - color[0], data[i + 1] - color[1], data[i + 2] - color[2]);

function neighbours(p: number, width: number, height: number): number[] {
 const x = p % width, y = (p - x) / width, result: number[] = [];
 if (x > 0) result.push(p - 1);
 if (x < width - 1) result.push(p + 1);
 if (y > 0) result.push(p - width);
 if (y < height - 1) result.push(p + width);
 return result;
}

/** Clears the backdrop connected to the photo's edges and crops to the garment. */
export function cutoutGarment({data, width, height}: Pixels): Pixels {
 const out = new Uint8ClampedArray(data);
 const size = width * height;
 let transparent = 0;
 for (let p = 0; p < size; p++) if (data[p * 4 + 3] < 128) transparent++;
 if (transparent < size * .02) {
  const border: number[] = [];
  for (let x = 0; x < width; x++) border.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) border.push(y * width, y * width + width - 1);
  const backdrop = [0, 1, 2].map(c => border.map(p => data[p * 4 + c]).sort((a, b) => a - b)[border.length >> 1]);
  const seen = new Uint8Array(size);
  const queue = border.filter(p => distance(data, p * 4, backdrop) < 34);
  queue.forEach(p => { seen[p] = 1; });
  for (let head = 0; head < queue.length; head++) {
   const p = queue[head], here = [data[p * 4], data[p * 4 + 1], data[p * 4 + 2]];
   out[p * 4 + 3] = 0;
   for (const n of neighbours(p, width, height)) {
    if (seen[n]) continue;
    const gap = distance(data, n * 4, backdrop);
    // Soft studio shadows drift from the backdrop gradually; garment edges jump.
    if (gap < 24 || (gap < 55 && distance(data, n * 4, here) < 7)) { seen[n] = 1; queue.push(n); }
   }
  }
 }
 // Keep the garment (or both shoes) and discard specks, labels and watermarks beside it.
 const component = new Int32Array(size), areas = [0];
 for (let start = 0; start < size; start++) {
  if (component[start] || out[start * 4 + 3] < 128) continue;
  const id = areas.length, queue = [start];
  component[start] = id;
  for (let head = 0; head < queue.length; head++) for (const n of neighbours(queue[head], width, height)) {
   if (!component[n] && out[n * 4 + 3] >= 128) { component[n] = id; queue.push(n); }
  }
  areas.push(queue.length);
 }
 const largest = areas.reduce((a, b) => Math.max(a, b), 0);
 // A garment matching its backdrop cannot be separated safely; keep the photo as supplied.
 if (largest < size * .05) return {data: new Uint8ClampedArray(data), width, height};
 let left = width, top = height, right = 0, bottom = 0;
 for (let p = 0; p < size; p++) {
  if (!component[p] || areas[component[p]] < largest * .15) { out[p * 4 + 3] = 0; continue; }
  const x = p % width, y = (p - x) / width;
  left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
 }
 const w = right - left + 1, h = bottom - top + 1, cropped = new Uint8ClampedArray(w * h * 4);
 for (let y = 0; y < h; y++) cropped.set(out.subarray(((y + top) * width + left) * 4, ((y + top) * width + left + w) * 4), y * w * 4);
 return {data: cropped, width: w, height: h};
}

// Deterministic k-means keeps the garment's actual shades rather than named colours.
function quantize({data, width, height}: Pixels, count: number): {labels: Int16Array; palette: number[][]} {
 const opaque: number[] = [];
 for (let p = 0; p < width * height; p++) if (data[p * 4 + 3] >= 128) opaque.push(p);
 const labels = new Int16Array(width * height).fill(-1);
 if (!opaque.length) return {labels, palette: []};
 const colorAt = (p: number) => [data[p * 4], data[p * 4 + 1], data[p * 4 + 2]];
 const palette = [colorAt(opaque[opaque.length >> 1])];
 const sample = opaque.filter((_, i) => i % Math.max(1, Math.floor(opaque.length / 4000)) === 0);
 const nearest = sample.map(p => distance(data, p * 4, palette[0]));
 while (palette.length < count) {
  let far = 0;
  for (let i = 1; i < sample.length; i++) if (nearest[i] > nearest[far]) far = i;
  if (nearest[far] < 12) break;
  const color = colorAt(sample[far]);
  palette.push(color);
  sample.forEach((p, i) => { nearest[i] = Math.min(nearest[i], distance(data, p * 4, color)); });
 }
 const closest = (p: number) => {
  let best = 0, score = Infinity;
  palette.forEach((color, i) => { const d = distance(data, p * 4, color); if (d < score) { score = d; best = i; } });
  return best;
 };
 for (let pass = 0; pass < 6; pass++) {
  const sums = palette.map(() => [0, 0, 0, 0]);
  for (const p of sample) { const s = sums[closest(p)]; s[0] += data[p * 4]; s[1] += data[p * 4 + 1]; s[2] += data[p * 4 + 2]; s[3]++; }
  sums.forEach((s, i) => { if (s[3]) palette[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
 }
 for (const p of opaque) labels[p] = closest(p);
 return {labels, palette};
}

// A majority filter removes weave noise while keeping pattern shapes.
function smooth(labels: Int16Array, width: number, height: number): Int16Array {
 const result = labels.slice();
 for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
  const p = y * width + x;
  if (labels[p] < 0) continue;
  const votes = new Map<number, number>();
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
   const label = labels[p + dy * width + dx];
   if (label >= 0) votes.set(label, (votes.get(label) ?? 0) + 1);
  }
  for (const [label, total] of votes) if (total >= 5) result[p] = label;
 }
 return result;
}

type Point = [number, number];
function simplify(points: Point[], tolerance: number): Point[] {
 if (points.length < 3) return points;
 const [ax, ay] = points[0], [bx, by] = points[points.length - 1], length = Math.hypot(bx - ax, by - ay);
 let split = 0, worst = 0;
 for (let i = 1; i < points.length - 1; i++) {
  const [x, y] = points[i];
  const d = length ? Math.abs((by - ay) * x - (bx - ax) * y + bx * ay - by * ax) / length : Math.hypot(x - ax, y - ay);
  if (d > worst) { worst = d; split = i; }
 }
 if (worst <= tolerance) return [points[0], points[points.length - 1]];
 return [...simplify(points.slice(0, split + 1), tolerance).slice(0, -1), ...simplify(points.slice(split), tolerance)];
}

// Traces region boundaries; holes wind the opposite way, so nonzero filling keeps them open.
function outline(inside: (x: number, y: number) => boolean, width: number, height: number, minimum: number): string {
 const stride = width + 1, edges = new Map<number, number[]>();
 const edge = (x0: number, y0: number, x1: number, y1: number) => {
  const from = y0 * stride + x0, list = edges.get(from);
  if (list) list.push(y1 * stride + x1); else edges.set(from, [y1 * stride + x1]);
 };
 for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  if (!inside(x, y)) continue;
  if (y === 0 || !inside(x, y - 1)) edge(x, y, x + 1, y);
  if (x === width - 1 || !inside(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
  if (y === height - 1 || !inside(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
  if (x === 0 || !inside(x - 1, y)) edge(x, y + 1, x, y);
 }
 let path = '';
 for (const [start, list] of edges) while (list.length) {
  const points: Point[] = [[start % stride, Math.floor(start / stride)]];
  let next: number | undefined = list.pop();
  while (next !== undefined) {
   points.push([next % stride, Math.floor(next / stride)]);
   next = next === start ? undefined : edges.get(next)?.pop();
  }
  let area = 0;
  for (let i = 1; i < points.length; i++) area += points[i - 1][0] * points[i][1] - points[i][0] * points[i - 1][1];
  if (Math.abs(area / 2) < minimum) continue;
  const middle = points.length >> 1;
  const loop = [...simplify(points.slice(0, middle + 1), .9).slice(0, -1), ...simplify(points.slice(middle), .9).slice(0, -1)];
  path += `M${loop.map(point => point.join(' ')).join('L')}Z`;
 }
 return path;
}

/** Vector drawing of a cutout that preserves its silhouette, proportions, shades and pattern shapes. */
export function traceGarment(pixels: Pixels, minimumArea = 4): string {
 const {width, height} = pixels;
 const quantized = quantize(pixels, 16), labels = smooth(quantized.labels, width, height);
 const totals = quantized.palette.map(() => 0);
 for (const label of labels) if (label >= 0) totals[label]++;
 const hex = (color: number[]) => `#${color.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')}`;
 const shape = (d: string, color: number[]) => d ? `<path fill="${hex(color)}" stroke="${hex(color)}" stroke-width=".5" d="${d}"/>` : '';
 const order = totals.map((total, label) => ({total, label})).filter(entry => entry.total).sort((a, b) => b.total - a.total);
 const body = order.map(({label}, index) => shape(
  // The dominant shade underlies everything, so dropped specks never leave holes.
  outline((x, y) => index ? labels[y * width + x] === label : labels[y * width + x] >= 0, width, height, minimumArea),
  quantized.palette[label])).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${body}</svg>`;
}

function canvasFor({data, width, height}: Pixels): HTMLCanvasElement {
 const canvas = Object.assign(document.createElement('canvas'), {width, height});
 canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
 return canvas;
}

function scaled(source: CanvasImageSource, width: number, height: number, longest: number): Pixels {
 const scale = Math.min(1, longest / Math.max(width, height));
 const canvas = Object.assign(document.createElement('canvas'), {width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale))});
 const context = canvas.getContext('2d', {willReadFrequently: true})!;
 context.drawImage(source, 0, 0, canvas.width, canvas.height);
 return context.getImageData(0, 0, canvas.width, canvas.height);
}

/** Returns a transparent cutout and matching SVG, sized to fit browser storage. */
export async function processGarmentPhoto(file: Blob): Promise<{image: string; illustration: string}> {
 const bitmap = await createImageBitmap(file);
 const cutout = cutoutGarment(scaled(bitmap, bitmap.width, bitmap.height, 640));
 bitmap.close();
 const trace = scaled(canvasFor(cutout), cutout.width, cutout.height, 360);
 let svg = traceGarment(trace);
 for (let minimum = 12; svg.length > 220000 && minimum <= 108; minimum *= 3) svg = traceGarment(trace, minimum);
 return {image: canvasFor(cutout).toDataURL('image/webp', .9), illustration: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`};
}
