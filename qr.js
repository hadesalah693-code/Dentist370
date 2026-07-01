/* qr.js — tiny self-contained QR Code generator (byte mode, ECC level M).
 * No external requests. Exposes window.QRMini.svg(text, opts) -> SVG string,
 * and window.QRMini.matrix(text) -> boolean[][].
 * Supports versions 1..10 (enough for URLs / patient links). MIT-style, self-written.
 */
(function (global) {
  'use strict';

  // ---- Galois field GF(256) tables (primitive 0x11D) ----
  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function gmul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }

  // Reed-Solomon ECC generator polynomial of given degree
  function rsGenPoly(deg) {
    var poly = [1];
    for (var i = 0; i < deg; i++) {
      var np = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) {
        np[j] ^= poly[j];
        np[j + 1] ^= gmul(poly[j], EXP[i]);
      }
      poly = np;
    }
    return poly;
  }
  function rsEncode(data, ecLen) {
    var gen = rsGenPoly(ecLen);
    var res = new Array(ecLen).fill(0);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res[0];
      res.shift(); res.push(0);
      for (var j = 0; j < ecLen; j++) res[j] ^= gmul(gen[j + 1], factor);
    }
    return res;
  }

  // ---- Version capacity tables for ECC level M (byte data codewords, ec per block, block counts) ----
  // [totalDataCodewords, ecCodewordsPerBlock, [ [numBlocks, dataPerBlock], ... ] ]
  var VER_M = {
    1:  [16, 10, [[1, 16]]],
    2:  [28, 16, [[1, 28]]],
    3:  [44, 26, [[1, 44]]],
    4:  [64, 18, [[2, 32]]],
    5:  [86, 24, [[2, 43]]],
    6:  [108, 16, [[4, 27]]],
    7:  [124, 18, [[4, 31]]],
    8:  [154, 22, [[2, 38], [2, 39]]],
    9:  [182, 22, [[3, 36], [2, 37]]],
    10: [216, 26, [[4, 43], [1, 44]]]
  };

  function sizeForVersion(v) { return 17 + v * 4; }

  // Build the data bit-stream (byte mode) then split into blocks, ECC, interleave.
  function buildCodewords(text) {
    var bytes = unicodeToUtf8Bytes(text);
    // pick smallest version that fits
    var v = 0, cap;
    for (var ver = 1; ver <= 10; ver++) {
      var dataCw = VER_M[ver][0];
      // header: mode(4) + length(8 for v1..9, 16 for v10) + data*8 + terminator
      var lenBits = ver <= 9 ? 8 : 16;
      var needBits = 4 + lenBits + bytes.length * 8;
      if (needBits <= dataCw * 8) { v = ver; cap = dataCw; break; }
    }
    if (!v) throw new Error('QR: text too long for v1-10');

    var lenBits = v <= 9 ? 8 : 16;
    var bits = [];
    function push(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); }
    push(0x4, 4);                 // byte mode
    push(bytes.length, lenBits);  // char count
    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);
    // terminator
    var capBits = cap * 8;
    for (var t = 0; t < 4 && bits.length < capBits; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    // pad bytes
    var pad = [0xEC, 0x11], pi = 0;
    while (bits.length < capBits) { push(pad[pi % 2], 8); pi++; }
    // to codewords
    var dataCw = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0; for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
      dataCw.push(byte);
    }

    // split into blocks + ecc
    var spec = VER_M[v], ecLen = spec[1], groups = spec[2];
    var blocks = [], pos = 0;
    groups.forEach(function (g) {
      for (var n = 0; n < g[0]; n++) {
        var d = dataCw.slice(pos, pos + g[1]); pos += g[1];
        blocks.push({ data: d, ec: rsEncode(d, ecLen) });
      }
    });
    // interleave data
    var out = [];
    var maxData = Math.max.apply(null, blocks.map(function (b) { return b.data.length; }));
    for (var c = 0; c < maxData; c++) blocks.forEach(function (bl) { if (c < bl.data.length) out.push(bl.data[c]); });
    for (var e = 0; e < ecLen; e++) blocks.forEach(function (bl) { out.push(bl.ec[e]); });
    return { codewords: out, version: v };
  }

  function unicodeToUtf8Bytes(str) {
    var utf8 = unescape(encodeURIComponent(str)), arr = [];
    for (var i = 0; i < utf8.length; i++) arr.push(utf8.charCodeAt(i));
    return arr;
  }

  // ---- Matrix construction ----
  function buildMatrix(text, forceMask) {
    var cw = buildCodewords(text), v = cw.version, n = sizeForVersion(v);
    var m = []; var reserved = [];
    for (var i = 0; i < n; i++) { m.push(new Array(n).fill(0)); reserved.push(new Array(n).fill(false)); }

    function setF(r, c, val) { m[r][c] = val ? 1 : 0; reserved[r][c] = true; }
    // finder pattern + separator
    function finder(r, c) {
      for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) {
        var rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        var inRing = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6);
        var on = inRing && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setF(rr, cc, on);
      }
    }
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);

    // timing patterns
    for (var t = 8; t < n - 8; t++) { setF(6, t, t % 2 === 0); setF(t, 6, t % 2 === 0); }
    // dark module
    setF(n - 8, 8, 1);

    // alignment patterns (for v >= 2)
    var aligns = ALIGN_POS[v] || [];
    for (var a = 0; a < aligns.length; a++) for (var b = 0; b < aligns.length; b++) {
      var ar = aligns[a], ac = aligns[b];
      if (reserved[ar][ac]) continue; // skip overlap with finders
      for (var dr2 = -2; dr2 <= 2; dr2++) for (var dc2 = -2; dc2 <= 2; dc2++) {
        var on2 = Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1;
        setF(ar + dr2, ac + dc2, on2);
      }
    }

    // reserve format areas (filled later)
    for (var i2 = 0; i2 < 9; i2++) { if (!reserved[8][i2]) reserved[8][i2] = true; if (!reserved[i2][8]) reserved[i2][8] = true; }
    for (var i3 = 0; i3 < 8; i3++) { reserved[8][n - 1 - i3] = true; reserved[n - 1 - i3][8] = true; }

    // place data with mask, try all masks, pick lowest penalty
    var best = null;
    for (var mask = 0; mask < 8; mask++) {
      if (forceMask != null && mask !== forceMask) continue;
      var trial = m.map(function (row) { return row.slice(); });
      placeData(trial, reserved, cw.codewords, n, mask);
      placeFormat(trial, reserved, mask, n);
      var pen = penalty(trial, n);
      if (best === null || pen < best.pen) best = { pen: pen, matrix: trial };
    }
    return best.matrix;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return (r * c) % 2 + (r * c) % 3 === 0;
      case 6: return ((r * c) % 2 + (r * c) % 3) % 2 === 0;
      case 7: return ((r + c) % 2 + (r * c) % 3) % 2 === 0;
    }
    return false;
  }

  function placeData(mat, reserved, codewords, n, mask) {
    var bitIdx = 0, total = codewords.length * 8;
    var col = n - 1, upward = true;
    while (col > 0) {
      if (col === 6) col--; // skip timing column
      for (var i = 0; i < n; i++) {
        var row = upward ? (n - 1 - i) : i;
        for (var k = 0; k < 2; k++) {
          var c = col - k;
          if (reserved[row][c]) continue;
          var bit = 0;
          if (bitIdx < total) { bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1; bitIdx++; }
          if (maskFn(mask, row, c)) bit ^= 1;
          mat[row][c] = bit;
        }
      }
      col -= 2; upward = !upward;
    }
  }

  // format info for ECC level M (0b00) + mask, BCH(15,5), XOR mask 0x5412
  function placeFormat(mat, reserved, mask, n) {
    var data = (0 << 3) | mask;        // EC level M = 00, then 3 mask bits
    var rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) ? 0x537 : 0);
    var seq = ((data << 10) | rem) ^ 0x5412;   // 15-bit format string
    // format bits are placed MSB-first: position p (0..14) takes bit (14 - p)
    function gp(p) { return (seq >> (14 - p)) & 1; }
    // ---- copy 1 (around top-left finder) ----
    for (var b = 0; b <= 5; b++) mat[8][b] = gp(b);    // row 8, cols 0..5
    mat[8][7] = gp(6);
    mat[8][8] = gp(7);
    mat[7][8] = gp(8);
    for (var b2 = 9; b2 <= 14; b2++) mat[14 - b2][8] = gp(b2); // col 8, rows 5..0
    // ---- copy 2 (split: bottom-left vertical + top-right horizontal) ----
    for (var b3 = 0; b3 <= 6; b3++) mat[n - 1 - b3][8] = gp(b3); // col 8, rows n-1..n-7
    for (var b4 = 7; b4 <= 14; b4++) mat[8][n - 15 + b4] = gp(b4); // row 8, cols n-8..n-1
    // always-dark module
    mat[n - 8][8] = 1;
  }

  function penalty(mat, n) {
    var p = 0, i, j, run, k;
    // rule 1: runs of 5+
    for (i = 0; i < n; i++) {
      run = 1; for (j = 1; j < n; j++) { if (mat[i][j] === mat[i][j-1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
      run = 1; for (j = 1; j < n; j++) { if (mat[j][i] === mat[j-1][i]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
    }
    // rule 2: 2x2 blocks
    for (i = 0; i < n - 1; i++) for (j = 0; j < n - 1; j++) {
      var s = mat[i][j] + mat[i][j+1] + mat[i+1][j] + mat[i+1][j+1];
      if (s === 0 || s === 4) p += 3;
    }
    // rule 4: dark proportion
    var dark = 0; for (i = 0; i < n; i++) for (j = 0; j < n; j++) dark += mat[i][j];
    var ratio = dark / (n * n) * 100;
    p += Math.floor(Math.abs(ratio - 50) / 5) * 10;
    return p;
  }

  // alignment pattern center positions per version
  var ALIGN_POS = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
  };

  function svg(text, opts) {
    opts = opts || {};
    var mat = buildMatrix(text), n = mat.length;
    var quiet = opts.quiet != null ? opts.quiet : 4;
    var dim = n + quiet * 2;
    var fg = opts.fg || '#06303d', bg = opts.bg || '#ffffff';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim + '" shape-rendering="crispEdges">';
    s += '<rect width="' + dim + '" height="' + dim + '" fill="' + bg + '"/>';
    var d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (mat[r][c]) d += 'M' + (c + quiet) + ' ' + (r + quiet) + 'h1v1h-1z';
    s += '<path d="' + d + '" fill="' + fg + '"/></svg>';
    return s;
  }

  global.QRMini = { svg: svg, matrix: buildMatrix };
})(typeof window !== 'undefined' ? window : this);
