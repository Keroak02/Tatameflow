/* Pure JS ISO/IEC 18004 QR Code Generator (Byte Mode, Error Correction Level M, Versions 1..6) */
(function (global) {
  'use strict';

  // Version tables for EC Level M: [totalCodewords, ecCodewordsPerBlock, numBlocks, alignCenters]
  const VERSION_INFO = {
    1: { total: 26, ec: 10, blocks: 1, align: [] },
    2: { total: 44, ec: 16, blocks: 1, align: [6, 18] },
    3: { total: 70, ec: 26, blocks: 1, align: [6, 22] },
    4: { total: 100, ec: 18, blocks: 2, align: [6, 26] },
    5: { total: 134, ec: 24, blocks: 2, align: [6, 30] },
    6: { total: 172, ec: 16, blocks: 4, align: [6, 34] },
  };

  // GF(256) with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      for (let j = 0; j < ecCount - 1; j++) {
        res[j] = res[j + 1] ^ gfMul(gen[j + 1], factor);
      }
      res[ecCount - 1] = gfMul(gen[ecCount], factor);
    }
    return Array.from(res);
  }

  function encodeUTF8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      out.push(c & 0xff);
    }
    return out;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 6; v++) {
      const info = VERSION_INFO[v];
      const dataCap = info.total - info.ec * info.blocks;
      // Byte mode header: 4 bits mode + 8 bits len = 12 bits + 4 bits terminator -> ceil((12 + 8*len)/8)
      const needed = Math.ceil((12 + byteLen * 8) / 8);
      if (needed <= dataCap) return v;
    }
    throw new Error('QR payload too large for v1-v6');
  }

  function buildCodewords(bytes, version) {
    const info = VERSION_INFO[version];
    const dataCap = info.total - info.ec * info.blocks;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);

    // Terminator up to 4 zeros
    const maxBits = dataCap * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }

    const pads = [0xec, 0x11];
    let p = 0;
    while (data.length < dataCap) {
      data.push(pads[p++ % 2]);
    }

    // Split into blocks & interleave
    const blockLen = Math.floor(dataCap / info.blocks);
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < info.blocks; b++) {
      const slice = data.slice(b * blockLen, (b + 1) * blockLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEC(slice, info.ec));
    }

    const out = [];
    for (let i = 0; i < blockLen; i++) {
      for (let b = 0; b < info.blocks; b++) out.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < info.ec; i++) {
      for (let b = 0; b < info.blocks; b++) out.push(ecBlocks[b][i]);
    }
    return out;
  }

  function createMatrix(version) {
    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size)); // 0 empty, 1 dark, -1 light
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, dark) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      grid[r][c] = dark ? 1 : -1;
      isFunc[r][c] = 1;
    };

    const drawFinder = (top, left) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = top + dr;
          const c = left + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inOuter && (onBorder || inCenter));
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const centers = VERSION_INFO[version].align;
    for (const cr of centers) {
      for (const cc of centers) {
        if ((cr === 6 && cc === 6) || (cr === 6 && cc === size - 7) || (cr === size - 7 && cc === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Reserve format info areas & dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = size - 8; i < size; i++) {
      isFunc[8][i] = 1;
      isFunc[i][8] = 1;
    }
    setFunc(size - 8, 8, true); // Dark module

    return { size, grid, isFunc };
  }

  function placeData(matrix, codewords) {
    const { size, grid, isFunc } = matrix;
    const bits = [];
    for (const cw of codewords) {
      for (let i = 7; i >= 0; i--) bits.push((cw >>> i) & 1);
    }

    let idx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) {
            const bit = idx < bits.length ? bits[idx++] : 0;
            grid[r][c] = bit ? 1 : -1;
          }
        }
      }
      upward = !upward;
    }
  }

  const MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  // Precomputed 15-bit format strings for EC Level M (00) + masks 0..7 (masked with 101010000010010)
  const FORMAT_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b,
    0x45f9, 0x40ce, 0x4f97, 0x4aa0,
  ];

  function applyMaskAndFormat(matrix, maskId) {
    const { size, grid, isFunc } = matrix;
    const out = grid.map((row) => Int8Array.from(row));
    const fn = MASKS[maskId];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && fn(r, c)) {
          out[r][c] = -out[r][c];
        }
      }
    }

    const fmt = FORMAT_M[maskId];
    const bit = (i) => ((fmt >>> i) & 1) ? 1 : -1;

    // Around top-left finder
    for (let i = 0; i <= 5; i++) out[8][i] = bit(14 - i);
    out[8][7] = bit(8);
    out[8][8] = bit(7);
    out[7][8] = bit(6);
    for (let i = 0; i <= 5; i++) out[5 - i][8] = bit(5 - i);

    // Bottom-left and top-right
    for (let i = 0; i < 7; i++) out[size - 1 - i][8] = bit(14 - i);
    for (let i = 0; i < 8; i++) out[8][size - 8 + i] = bit(7 - i);

    return out;
  }

  function penaltyScore(grid) {
    const n = grid.length;
    let score = 0;
    // Rule 1: adjacent modules
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (grid[r][c] === grid[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (grid[r][c] === grid[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    return score;
  }

  function generateMatrix(text) {
    const bytes = encodeUTF8(text);
    const version = chooseVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    const base = createMatrix(version);
    placeData(base, codewords);

    let best = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const candidate = applyMaskAndFormat(base, m);
      const s = penaltyScore(candidate);
      if (s < bestScore) {
        bestScore = s;
        best = candidate;
      }
    }
    return best;
  }

  function toSVG(text, opts) {
    const options = Object.assign({ size: 240, margin: 3, dark: '#0b0d12', light: '#ffffff' }, opts);
    const grid = generateMatrix(text);
    const n = grid.length;
    const total = n + options.margin * 2;
    let paths = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          paths += `M${c + options.margin},${r + options.margin}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${options.size}" height="${options.size}" shape-rendering="crispEdges" role="img" aria-label="QR Code de check-in"><rect width="100%" height="100%" fill="${options.light}" rx="2"/><path d="${paths}" fill="${options.dark}"/></svg>`;
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.QR = { generateMatrix, toSVG };
})(typeof window !== 'undefined' ? window : globalThis);
