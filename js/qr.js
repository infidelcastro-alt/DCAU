/* Lightweight Zero-Dependency ISO/IEC 18004 QR Code SVG Generator (Versions 1–10, Byte Mode, ECC-L) */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  // GF(256) exp/log tables with primitive polynomial 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a && b ? EXP[LOG[a] + LOG[b]] : 0;
  }

  function rsGenerator(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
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

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      rem.copyWithin(0, 1);
      rem[ecCount - 1] = 0;
      if (factor) {
        for (let j = 0; j < ecCount; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // [version, dataCodewords, ecPerBlock, [[blockCount, dataPerBlock], ...], alignCoords, verBCH]
  const VERSIONS = [
    null,
    [1,  19,  7,  [[1, 19]], [], 0],
    [2,  34,  10, [[1, 34]], [6, 18], 0],
    [3,  55,  15, [[1, 55]], [6, 22], 0],
    [4,  80,  20, [[1, 80]], [6, 26], 0],
    [5,  108, 26, [[1, 108]], [6, 30], 0],
    [6,  136, 18, [[2, 68]], [6, 34], 0],
    [7,  156, 20, [[2, 78]], [6, 22, 38], 0x07c94],
    [8,  194, 24, [[2, 97]], [6, 24, 42], 0x085bc],
    [9,  232, 30, [[2, 116]], [6, 26, 46], 0x09a99],
    [10, 274, 18, [[2, 68], [2, 69]], [6, 28, 50], 0x0a4d3]
  ];

  function formatBits(mask) {
    const data = (0b01 << 3) | (mask & 7); // ECC-L = 01
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function maskFn(m, r, c) {
    switch (m) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (((r >> 1) + Math.floor(c / 3)) % 2) === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) % 2) === 0;
      default: return ((((r + c) % 2) + ((r * c) % 3)) % 2) === 0;
    }
  }

  function encodeMatrix(text) {
    const bytes = new TextEncoder().encode(String(text));
    let spec = null;
    for (let v = 1; v < VERSIONS.length; v++) {
      const cap = VERSIONS[v][1] - (v >= 10 ? 3 : 2);
      if (bytes.length <= cap) { spec = VERSIONS[v]; break; }
    }
    if (!spec) return null;

    const [ver, dataCap, ecPerBlock, groups, align, verBCH] = spec;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, ver >= 10 ? 16 : 8);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const maxBits = dataCap * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = new Uint8Array(dataCap);
    let idx = 0;
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data[idx++] = b;
    }
    const padBytes = [0xec, 0x11];
    for (let p = 0; idx < dataCap; p++) data[idx++] = padBytes[p & 1];

    // Split into RS blocks & interleave
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [count, len] of groups) {
      for (let b = 0; b < count; b++) {
        const blk = data.slice(offset, offset + len);
        offset += len;
        dataBlocks.push(blk);
        ecBlocks.push(rsEncode(blk, ecPerBlock));
      }
    }

    const codewords = [];
    const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) if (i < blk.length) codewords.push(blk[i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (const ec of ecBlocks) codewords.push(ec[i]);
    }

    const size = 17 + 4 * ver;
    const grid = Array.from({ length: size }, () => new Int8Array(size));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    const setMod = (r, c, v) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = v ? 1 : 0;
      fixed[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setMod(r, c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (const r of align) {
      for (const c of align) {
        if (fixed[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(r + dr, c + dc, dark);
          }
        }
      }
    }

    // Reserve format areas + dark module
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        if (!fixed[8][i]) fixed[8][i] = 1;
        if (!fixed[i][8]) fixed[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      fixed[8][size - 1 - i] = 1;
      fixed[size - 1 - i][8] = 1;
    }
    setMod(size - 8, 8, 1);

    // Version info for V7+
    if (verBCH) {
      for (let i = 0; i < 18; i++) {
        const bit = (verBCH >> i) & 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setMod(a, b, bit);
        setMod(b, a, bit);
      }
    }

    // Place data bits in upward/downward zigzag
    const bitStream = [];
    for (const cw of codewords) {
      for (let i = 7; i >= 0; i--) bitStream.push((cw >> i) & 1);
    }
    let bi = 0;
    let dir = -1;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = dir === -1 ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!fixed[r][c]) {
            grid[r][c] = bi < bitStream.length ? bitStream[bi++] : 0;
          }
        }
      }
      dir = -dir;
    }

    // Evaluate all 8 masks & pick lowest penalty
    let bestMask = 0;
    let bestScore = Infinity;
    let bestGrid = null;

    for (let m = 0; m < 8; m++) {
      const cand = grid.map((row, r) => {
        const copy = new Int8Array(row);
        for (let c = 0; c < size; c++) {
          if (!fixed[r][c] && maskFn(m, r, c)) copy[c] ^= 1;
        }
        return copy;
      });
      const fmt = formatBits(m);
      // Copy 1 (around top-left finder: bits 14..0) & Copy 2 (bottom-left vertical + top-right horizontal: bits 14..0)
      for (let i = 0; i < 15; i++) {
        const bit = (fmt >> (14 - i)) & 1;
        // Copy 1
        if (i < 6) cand[8][i] = bit;
        else if (i === 6) cand[8][7] = bit;
        else if (i === 7) cand[8][8] = bit;
        else if (i === 8) cand[7][8] = bit;
        else cand[14 - i][8] = bit;
        // Copy 2
        if (i < 7) cand[size - 1 - i][8] = bit;
        else cand[8][size - 15 + i] = bit;
      }

      let score = 0;
      // Rule 1: runs of 5+
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (cand[r][c] === cand[r][c - 1]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (cand[r][c] === cand[r - 1][c]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      // Rule 2: 2x2 blocks
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = cand[r][c];
          if (v === cand[r][c + 1] && v === cand[r + 1][c] && v === cand[r + 1][c + 1]) score += 3;
        }
      }
      if (score < bestScore) {
        bestScore = score;
        bestMask = m;
        bestGrid = cand;
      }
    }

    return { size, grid: bestGrid, mask: bestMask, version: ver };
  }

  DCAU.qrToSVG = function qrToSVG(text, pxSize = 200) {
    const res = encodeMatrix(text);
    if (!res) return '';
    const { size, grid } = res;
    const quiet = 3;
    const total = size + quiet * 2;
    let d = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) d += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
    return `<svg class="sync-qr-svg" viewBox="0 0 ${total} ${total}" width="${pxSize}" height="${pxSize}" role="img" aria-label="QR code to transfer your DCAU Vault progress" shape-rendering="crispEdges"><rect width="${total}" height="${total}" rx="2" fill="#f7f2e8"/><path d="${d}" fill="#0c0e14"/></svg>`;
  };
})(window);
