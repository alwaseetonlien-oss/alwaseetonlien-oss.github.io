/* ============================================================
   Lightweight Offline QR Code Generator (Pure ES5 Vanilla JS)
   Standard QR Code (Byte Mode, Error Correction M, Versions 1-10)
   Zero external dependencies — renders crisply to HTML5 Canvas
   ============================================================ */
(function (global) {
  'use strict';

  // GF(256) tables for Reed-Solomon (primitive poly 0x11D)
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11D;
    }
    for (var j = 255; j < 512; j++) {
      EXP[j] = EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1);
      for (var k = 0; k < next.length; k++) next[k] = 0;
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecLen) {
    var gen = rsGeneratorPoly(ecLen);
    var res = new Array(ecLen);
    for (var i = 0; i < ecLen; i++) res[i] = 0;
    for (var d = 0; d < data.length; d++) {
      var factor = data[d] ^ res[0];
      res.shift();
      res.push(0);
      if (factor !== 0) {
        for (var j = 0; j < ecLen; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  // Version specs for EC Level M (versions 1..10):
  // [totalCodewords, ecPerBlock, blocksGroup1, dataPerBlock1, blocksGroup2, dataPerBlock2, alignCoords]
  var VER_M = [
    null,
    [26, 10, 1, 16, 0, 0, []],
    [44, 16, 1, 28, 0, 0, [6, 18]],
    [70, 26, 1, 44, 0, 0, [6, 22]],
    [100, 18, 2, 32, 0, 0, [6, 26]],
    [134, 24, 2, 43, 0, 0, [6, 30]],
    [172, 16, 4, 27, 0, 0, [6, 34]],
    [196, 18, 4, 31, 0, 0, [6, 22, 38]],
    [242, 22, 2, 38, 2, 39, [6, 24, 42]],
    [292, 22, 3, 36, 2, 37, [6, 26, 46]],
    [346, 26, 4, 43, 1, 44, [6, 28, 50]]
  ];

  // Format info strings for EC Level M (00) + Masks 0..7 (15 bits, already XORed with 0x5412)
  var FORMAT_M = [
    0x5412, 0x5125, 0x5E7C, 0x5B4B, 0x45F9, 0x40CE, 0x4F97, 0x4AA0
  ];

  // Version info bits for versions 7..10
  var VERSION_BITS = {
    7: 0x07C94,
    8: 0x085BC,
    9: 0x09A99,
    10: 0x0A4D3
  };

  function utf8Bytes(str) {
    var encoded = unescape(encodeURIComponent(str));
    var out = [];
    for (var i = 0; i < encoded.length; i++) {
      out.push(encoded.charCodeAt(i));
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (var v = 1; v <= 10; v++) {
      var spec = VER_M[v];
      var dataCap = spec[2] * spec[3] + spec[4] * spec[5];
      var headerBits = 4 + (v <= 9 ? 8 : 16);
      var maxBytes = Math.floor((dataCap * 8 - headerBits) / 8);
      if (byteLen <= maxBytes) return v;
    }
    return -1;
  }

  function pushBits(arr, val, len) {
    for (var i = len - 1; i >= 0; i--) {
      arr.push((val >>> i) & 1);
    }
  }

  function buildCodewords(bytes, version) {
    var spec = VER_M[version];
    var ecPerBlock = spec[1];
    var b1 = spec[2], d1 = spec[3], b2 = spec[4], d2 = spec[5];
    var totalData = b1 * d1 + b2 * d2;

    var bits = [];
    pushBits(bits, 0x4, 4); // Byte mode
    pushBits(bits, bytes.length, version <= 9 ? 8 : 16);
    for (var i = 0; i < bytes.length; i++) {
      pushBits(bits, bytes[i], 8);
    }
    var maxBits = totalData * 8;
    var term = Math.min(4, maxBits - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    var dataBytes = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byteVal = 0;
      for (var k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[b + k];
      dataBytes.push(byteVal);
    }
    var padToggle = true;
    while (dataBytes.length < totalData) {
      dataBytes.push(padToggle ? 0xEC : 0x11);
      padToggle = !padToggle;
    }

    // Split into blocks & compute EC
    var blocks = [];
    var ecBlocks = [];
    var offset = 0;
    for (var g1 = 0; g1 < b1; g1++) {
      var blk1 = dataBytes.slice(offset, offset + d1);
      offset += d1;
      blocks.push(blk1);
      ecBlocks.push(rsComputeEC(blk1, ecPerBlock));
    }
    for (var g2 = 0; g2 < b2; g2++) {
      var blk2 = dataBytes.slice(offset, offset + d2);
      offset += d2;
      blocks.push(blk2);
      ecBlocks.push(rsComputeEC(blk2, ecPerBlock));
    }

    var interleaved = [];
    var maxDataLen = Math.max(d1, d2);
    for (var di = 0; di < maxDataLen; di++) {
      for (var bi = 0; bi < blocks.length; bi++) {
        if (di < blocks[bi].length) interleaved.push(blocks[bi][di]);
      }
    }
    for (var ei = 0; ei < ecPerBlock; ei++) {
      for (var ebi = 0; ebi < ecBlocks.length; ebi++) {
        interleaved.push(ecBlocks[ebi][ei]);
      }
    }
    return interleaved;
  }

  function makeMatrix(version, codewords) {
    var size = version * 4 + 17;
    var mat = [];
    var isFunc = [];
    for (var r = 0; r < size; r++) {
      mat.push(new Array(size));
      isFunc.push(new Array(size));
      for (var c = 0; c < size; c++) {
        mat[r][c] = 0;
        isFunc[r][c] = false;
      }
    }

    function setFunc(r, c, val) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mat[r][c] = val ? 1 : 0;
      isFunc[r][c] = true;
    }

    function drawFinder(top, left) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var r = top + dr, c = left + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          var dark =
            (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
            (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          setFunc(r, c, dark);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    var coords = VER_M[version][6];
    for (var ai = 0; ai < coords.length; ai++) {
      for (var aj = 0; aj < coords.length; aj++) {
        var ar = coords[ai], ac = coords[aj];
        if (isFunc[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var d = Math.max(Math.abs(dr), Math.abs(dc));
            setFunc(ar + dr, ac + dc, d !== 1);
          }
        }
      }
    }

    // Reserve format info areas & dark module
    for (var fi = 0; fi <= 8; fi++) {
      if (!isFunc[8][fi]) setFunc(8, fi, false);
      if (!isFunc[fi][8]) setFunc(fi, 8, false);
    }
    for (var fj = 0; fj < 8; fj++) {
      setFunc(8, size - 1 - fj, false);
      setFunc(size - 1 - fj, 8, false);
    }
    setFunc(size - 8, 8, true);

    // Version info for >= 7
    if (version >= 7) {
      var vBits = VERSION_BITS[version];
      for (var vi = 0; vi < 18; vi++) {
        var bit = ((vBits >>> vi) & 1) === 1;
        var vr = Math.floor(vi / 3);
        var vc = size - 11 + (vi % 3);
        setFunc(vr, vc, bit);
        setFunc(vc, vr, bit);
      }
    }

    // Place data bits (zigzag upward/downward)
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    var upward = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (var step = 0; step < size; step++) {
        var row = upward ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc = col - dx;
          if (!isFunc[row][cc]) {
            var bVal = 0;
            if (bitIdx < totalBits) {
              bVal = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            // Apply mask 0: (row + col) % 2 === 0
            if ((row + cc) % 2 === 0) bVal ^= 1;
            mat[row][cc] = bVal;
          }
        }
      }
      upward = !upward;
    }

    // Write Format Info for EC Level M, Mask 0
    var fmt = FORMAT_M[0];
    var fCoords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    var fCoords2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    for (var m = 0; m < 15; m++) {
      var fBit = (fmt >>> (14 - m)) & 1;
      mat[fCoords1[m][0]][fCoords1[m][1]] = fBit;
      mat[fCoords2[m][0]][fCoords2[m][1]] = fBit;
    }

    return mat;
  }

  function renderToCanvas(canvas, text, options) {
    var opts = options || {};
    var bytes = utf8Bytes(String(text || ''));
    var version = pickVersion(bytes.length);
    if (version === -1) {
      throw new Error('الرابط طويل جداً لإنشاء باركود QR');
    }
    var codewords = buildCodewords(bytes, version);
    var mat = makeMatrix(version, codewords);
    var n = mat.length;
    var quiet = 4;
    var scale = opts.scale || 8;
    var totalPx = (n + quiet * 2) * scale;
    var footerH = opts.label ? 36 : 0;

    canvas.width = totalPx;
    canvas.height = totalPx + footerH;
    var ctx = canvas.getContext('2d');
    var fgColor = opts.fg || opts.dark || '#0F172A';
    var bgColor = opts.bg || opts.light || '#FFFFFF';

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = fgColor;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }

    if (opts.label) {
      ctx.fillStyle = fgColor;
      ctx.font = 'bold 14px Tahoma, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(opts.label, canvas.width / 2, totalPx + 22);
    }
  }

  global.AlWaseetQR = {
    renderToCanvas: renderToCanvas,
    drawToCanvas: renderToCanvas,
    makeMatrix: function (text) {
      var bytes = utf8Bytes(String(text || ''));
      var v = pickVersion(bytes.length);
      return makeMatrix(v, buildCodewords(bytes, v));
    }
  };
})(window);
