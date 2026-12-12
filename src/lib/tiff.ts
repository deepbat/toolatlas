// Minimal baseline TIFF decoder: 8-bit grey, RGB and RGBA, strips, no tiles.
// Compression: none (1), LZW (5, with horizontal predictor) and PackBits (32773).
// Enough for scans and photos saved as .tif/.tiff by scanners and Office.

interface Entry { tag: number; type: number; count: number; valueOffset: number; raw: DataView }

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

function lzwDecode(data: Uint8Array): Uint8Array {
  const out: number[] = [];
  const dict: number[][] = [];
  const reset = () => {
    dict.length = 0;
    for (let i = 0; i < 256; i++) dict.push([i]);
    dict.push([], []);
  };
  reset();
  let bitPos = 0;
  let width = 9;
  let prev: number[] | null = null;
  const readCode = () => {
    let code = 0;
    for (let i = 0; i < width; i++) {
      const byte = data[(bitPos + i) >> 3];
      if (byte === undefined) return -1;
      code = (code << 1) | ((byte >> (7 - ((bitPos + i) & 7))) & 1);
    }
    bitPos += width;
    return code;
  };
  for (;;) {
    const code = readCode();
    if (code < 0) break;
    if (code === 256) { reset(); width = 9; prev = null; continue; }
    if (code === 257) break;
    let entry: number[];
    if (code < dict.length && dict[code].length) entry = dict[code];
    else if (prev) entry = [...prev, prev[0]];
    else break;
    out.push(...entry);
    if (prev) dict.push([...prev, entry[0]]);
    prev = entry;
    if (dict.length + 1 >= 1 << width && width < 12) width++;
  }
  return Uint8Array.from(out);
}

function packBitsDecode(data: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;
  while (i < data.length) {
    const n = (data[i] << 24) >> 24;
    i++;
    if (n >= 0) { for (let k = 0; k <= n && i < data.length; k++) out.push(data[i++]); }
    else if (n !== -128) { const b = data[i++]; for (let k = 0; k < 1 - n; k++) out.push(b); }
  }
  return Uint8Array.from(out);
}

export async function decodeTiff(buffer: ArrayBuffer): Promise<{ width: number; height: number; rgba: Uint8ClampedArray }> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const order = String.fromCharCode(bytes[0], bytes[1]);
  if (order !== 'II' && order !== 'MM') throw Error('Not a TIFF file.');
  const le = order === 'II';
  if (view.getUint16(2, le) !== 42) throw Error('Not a baseline TIFF file.');
  let ifd = view.getUint32(4, le);
  const entries = new Map<number, Entry>();
  const count = view.getUint16(ifd, le);
  for (let i = 0; i < count; i++) {
    const at = ifd + 2 + i * 12;
    const tag = view.getUint16(at, le);
    const type = view.getUint16(at + 2, le);
    const n = view.getUint32(at + 4, le);
    const size = (TYPE_SIZE[type] ?? 1) * n;
    const valueOffset = size <= 4 ? at + 8 : view.getUint32(at + 8, le);
    entries.set(tag, { tag, type, count: n, valueOffset, raw: view });
  }
  const nums = (tag: number): number[] => {
    const e = entries.get(tag);
    if (!e) return [];
    const out: number[] = [];
    for (let i = 0; i < e.count; i++) {
      const at = e.valueOffset + i * (TYPE_SIZE[e.type] ?? 1);
      if (e.type === 3) out.push(view.getUint16(at, le));
      else if (e.type === 4) out.push(view.getUint32(at, le));
      else if (e.type === 1) out.push(view.getUint8(at));
      else out.push(view.getUint8(at));
    }
    return out;
  };
  const width = nums(256)[0] ?? 0;
  const height = nums(257)[0] ?? 0;
  if (!width || !height) throw Error('This TIFF has no image size.');
  const bits = nums(258);
  const compression = nums(259)[0] ?? 1;
  const photometric = nums(262)[0] ?? 1;
  const stripOffsets = nums(273);
  const samplesPerPixel = nums(277)[0] ?? 1;
  const rowsPerStrip = nums(278)[0] ?? height;
  const stripByteCounts = nums(279);
  const predictor = nums(317)[0] ?? 1;
  const planar = nums(284)[0] ?? 1;
  if (!stripOffsets.length) throw Error('This TIFF stores its image in tiles, which this tool cannot read yet.');
  if (planar !== 1) throw Error('Planar TIFF files are not supported.');
  if ((bits[0] ?? 8) !== 8) throw Error('Only 8-bit TIFF images are supported.');
  if (photometric === 3) throw Error('Palette TIFF files are not supported.');

  const channels = samplesPerPixel >= 3 ? (samplesPerPixel >= 4 ? 4 : 3) : 1;
  const rowBytes = width * channels;
  const pixels = new Uint8Array(rowBytes * height);
  let written = 0;
  for (let s = 0; s < stripOffsets.length; s++) {
    const start = stripOffsets[s];
    const len = stripByteCounts[s] ?? (buffer.byteLength - start);
    const raw = bytes.subarray(start, start + len);
    let strip: Uint8Array;
    if (compression === 1) strip = raw;
    else if (compression === 5) strip = lzwDecode(raw);
    else if (compression === 32773) strip = packBitsDecode(raw);
    else throw Error(`TIFF compression ${compression} is not supported (use uncompressed, LZW or PackBits).`);
    const rows = Math.min(rowsPerStrip, height - Math.floor(written / rowBytes));
    if (predictor === 2) {
      for (let r = 0; r < rows; r++) {
        const off = r * rowBytes;
        for (let c = channels; c < rowBytes; c++) strip[off + c] = (strip[off + c] + strip[off + c - channels]) & 0xff;
      }
    }
    const take = Math.min(strip.length, rowBytes * rows);
    pixels.set(strip.subarray(0, take), written);
    written += take;
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0, p = 0; i < width * height; i++, p += channels) {
    let r: number, g: number, b: number, a = 255;
    if (channels === 1) {
      r = g = b = pixels[p];
      if (photometric === 0) { r = g = b = 255 - r; }
    } else {
      r = pixels[p]; g = pixels[p + 1]; b = pixels[p + 2];
      if (channels === 4) a = pixels[p + 3];
    }
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = a;
  }
  return { width, height, rgba };
}
