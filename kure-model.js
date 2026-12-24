window.KureModel = function (THREE) {
  "use strict";
  var V = THREE.Vector3;
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var R = rnd(4207);

  function Yigin() { this.p = []; this.n = []; this.c = []; this.e = []; this.h = []; this.i = []; }
  var tmpC = new THREE.Color();
  Yigin.prototype.ekle = function (geo, m, renk, ev, isik, alt) {
    var g = geo, P = g.attributes.position, N = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(m), v = new V(), n = new V(), b = this.p.length / 3, i;
    tmpC.set(renk); var r = tmpC.r, gg = tmpC.g, bb = tmpC.b, y0 = 1e9, y1 = -1e9, ys = [];
    for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); ys.push(v.y); if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; this.p.push(v.x, v.y, v.z); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(n.x, n.y, n.z); }
    for (i = 0; i < P.count; i++) { var k = alt ? 1 - alt * (1 - (ys[i] - y0) / (y1 - y0 || 1)) : 1; this.c.push(r * k, gg * k, bb * k); this.e.push(isik || 0); this.h.push(ev); }
    if (g.index) for (i = 0; i < g.index.count; i++) this.i.push(b + g.index.getX(i)); else for (i = 0; i < P.count; i++) this.i.push(b + i);
  };
  Yigin.prototype.geo = function () {
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(this.e, 1)); g.setAttribute("aH", new THREE.Float32BufferAttribute(this.h, 1));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g;
  };
  function M(x, y, z, ry, sx, sy, sz, rx, rz) { var m = new THREE.Matrix4(); m.compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, "YXZ")), new V(sx || 1, sy || 1, sz || 1)); return m; }
  var onb = {};
  function kutu(w, h, d, r) {
    var k = [w, h, d, r].map(function (x) { return x.toFixed(3); }).join(); if (onb[k]) return onb[k];
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    var s = r > 0.05 ? 5 : 3, g = new THREE.BoxGeometry(2, 2, 2, s, s, s), P = g.attributes.position, N = g.attributes.normal, v = new V(), i;
    function es(t, H) { var j = Math.round((t + 1) / 2 * s), ic = H - r; if (s === 3) return [-H, -ic, ic, H][j]; return [-H, -ic - r * 0.45, -ic, ic, ic + r * 0.45, H][j]; }
    for (i = 0; i < P.count; i++) {
      v.set(es(P.getX(i), w / 2), es(P.getY(i), h / 2), es(P.getZ(i), d / 2));
      var cx = Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), cy = Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), cz = Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z));
      var dx = v.x - cx, dy = v.y - cy, dz = v.z - cz, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= L; dy /= L; dz /= L;
      P.setXYZ(i, cx + dx * r, cy + dy * r, cz + dz * r); N.setXYZ(i, dx, dy, dz);
    }
    return (onb[k] = g);
  }
  function sil(r0, r1, h, s) { var k = "s" + [r0, r1, h, s]; return onb[k] || (onb[k] = new THREE.CylinderGeometry(r1, r0, h, s || 20)); }
  function kure(r, s) { var k = "k" + r + "," + s; return onb[k] || (onb[k] = new THREE.SphereGeometry(r, s || 14, Math.round((s || 14) * 0.7))); }
  function torna(pts, s) { return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), s || 40); }
  function cati(w, h, d) {
    var a = w / 2, b = d / 2, p = [[-a, 0, b], [a, 0, b], [0, h, b], [-a, 0, -b], [a, 0, -b], [0, h, -b]], f = [[0, 1, 2], [4, 3, 5], [1, 4, 5], [1, 5, 2], [3, 0, 2], [3, 2, 5]], q = [];
    f.forEach(function (t) { t.forEach(function (i) { q.push(p[i][0], p[i][1], p[i][2]); }); });
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return g;
  }

  var KAT = [
    { x: 0, z: -2.5, a: 9.2, b: 6.2, y0: -0.6, y: 0.35, f: 1 }, { x: 0, z: -3.6, a: 8.2, b: 5.0, y0: 0.35, y: 1.05, f: 2 }, { x: 0.3, z: -4.6, a: 6.9, b: 3.9, y0: 1.05, y: 1.9, f: 3 },
    { x: 0, z: -5.4, a: 5.2, b: 3.0, y0: 1.9, y: 2.85, f: 4 }, { x: 0, z: -6.0, a: 3.0, b: 2.0, y0: 2.85, y: 3.8, f: 5 }];
  function kenar(k, t, ek) { var w = 1 + 0.028 * Math.sin(t * 3 + k.f * 1.7) + 0.018 * Math.sin(t * 5 + k.f * 4.1); return [k.x + Math.cos(t) * (k.a * w + ek), k.z + Math.sin(t) * (k.b * w + ek)]; }
  function plaka(Y, k) {
    var S = 120, dizi = [[0, k.y0], [0, k.y - 0.16], [0.02, k.y - 0.15], [0.05, k.y - 0.09], [0.03, k.y - 0.03], [-0.07, k.y]], j, i, p = [], idx = [], col = [], kar = new THREE.Color(0xe9eefc), tahta = new THREE.Color(0xb98d5c), koyu = new THREE.Color(0x8d673e);
    for (j = 0; j < dizi.length; j++) for (i = 0; i <= S; i++) { var q = kenar(k, i / S * Math.PI * 2, dizi[j][0]); p.push(q[0], dizi[j][1], q[1]); var c = j === 0 ? koyu : j === 1 ? tahta : kar; col.push(c.r, c.g, c.b); }
    for (j = 0; j < dizi.length - 1; j++) for (i = 0; i < S; i++) { var a = j * (S + 1) + i, b = a + S + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    var m0 = p.length / 3; p.push(k.x, k.y, k.z); col.push(kar.r, kar.g, kar.b); var son = (dizi.length - 1) * (S + 1); for (i = 0; i < S; i++) idx.push(m0, son + i + 1, son + i);
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
    var b0 = Y.p.length / 3, N = g.attributes.normal; for (i = 0; i < p.length / 3; i++) { Y.p.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); Y.n.push(N.getX(i), N.getY(i), N.getZ(i)); Y.c.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); Y.e.push(0); Y.h.push(-1); }
    idx.forEach(function (i) { Y.i.push(b0 + i); });
  }

  var parilti = [], fener = [];
  function pencere(Y, m, x, y, z, w, h, ev, yan, kemer) {
    var ry = yan ? Math.PI / 2 * yan : 0, o = new THREE.Matrix4().multiplyMatrices(m, M(x, y, z, ry));
    Y.ekle(kutu(w + 0.09, h + 0.09, 0.05, 0.015), o, 0xf3ead9, ev);
    Y.ekle(kutu(w, h, 0.05, 0.01), new THREE.Matrix4().multiplyMatrices(o, M(0, 0, 0.012)), 0x24304d, ev, 1);
    Y.ekle(kutu(0.022, h, 0.05, 0.004), new THREE.Matrix4().multiplyMatrices(o, M(0, 0, 0.022)), 0xf3ead9, ev);
    Y.ekle(kutu(w, 0.02, 0.05, 0.004), new THREE.Matrix4().multiplyMatrices(o, M(0, h * 0.14, 0.022)), 0xf3ead9, ev);
    Y.ekle(kutu(w + 0.14, 0.05, 0.11, 0.02), new THREE.Matrix4().multiplyMatrices(o, M(0, -h / 2 - 0.05, 0.04)), 0xf4f7ff, ev);
    var v = new V(0, 0, 0.09).applyMatrix4(o); parilti.push([v.x, v.y, v.z, 0.75 * Math.max(w, h) + 0.25, ev]);
  }
  function ev(Y, o) {
    var w = o.w, d = o.d, h = o.kat * 0.72 + 0.12, m = M(o.x, o.y, o.z, o.ry || 0), k, i, hid = o.ev, n = o.pen || 2;
    function E(g, mm, c, e, a) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, mm), c, hid, e, a); }
    E(kutu(w, h, d, 0.03), M(0, h / 2, 0), o.renk, 0, 0.28);
    E(kutu(w + 0.05, 0.14, d + 0.05, 0.02), M(0, 0.07, 0), 0x8a8078, 0, 0.2);
    for (k = 1; k < o.kat; k++) E(kutu(w + 0.05, 0.045, d + 0.05, 0.012), M(0, k * 0.72 + 0.1, 0), 0xf3ead9);
    E(kutu(w + 0.14, 0.07, d + 0.14, 0.02), M(0, h, 0), 0xf3ead9);
    if (o.cumba !== false && o.kat > 1) {
      var cw = w * (n > 2 ? 0.44 : 0.56), ch = (o.kat - 1) * 0.72 - 0.06, cy = 0.8 + ch / 2;
      E(kutu(cw, ch, 0.34, 0.02), M(0, cy, d / 2 + 0.15), o.renk2 || o.renk, 0, 0.12); E(kutu(cw + 0.08, 0.06, 0.4, 0.015), M(0, cy - ch / 2, d / 2 + 0.15), 0xf3ead9);
      E(kutu(cw + 0.1, 0.1, 0.44, 0.045), M(0, cy + ch / 2 + 0.03, d / 2 + 0.16), 0xf4f7ff);
      [-0.3, 0.3].forEach(function (s) { E(kutu(0.05, 0.2, 0.2, 0.01), M(cw * s * 1.2, cy - ch / 2 - 0.1, d / 2 + 0.08, 0, 1, 1, 1, -0.5), 0xd9cdb8); });
      for (k = 1; k < o.kat; k++) { pencere(Y, m, -cw * 0.23, k * 0.72 + 0.47, d / 2 + 0.31, cw * 0.32, 0.4, hid); pencere(Y, m, cw * 0.23, k * 0.72 + 0.47, d / 2 + 0.31, cw * 0.32, 0.4, hid); }
      if (n > 2) for (k = 1; k < o.kat; k++) [-1, 1].forEach(function (s) { pencere(Y, m, s * (w / 2 - 0.22), k * 0.72 + 0.47, d / 2, 0.2, 0.4, hid); });
    } else for (k = 1; k < o.kat; k++) for (i = 0; i < n; i++) pencere(Y, m, (i - (n - 1) / 2) * (w / n), k * 0.72 + 0.47, d / 2, 0.26, 0.4, hid);
    for (k = 0; k < o.kat; k++) [-1, 1].forEach(function (s) { if (R() < 0.7) pencere(Y, m, s * w / 2, k * 0.72 + 0.47, (R() - 0.5) * d * 0.4, 0.24, 0.36, hid, s); });
    if (!o.dukkan) {
      E(kutu(0.34, 0.52, 0.06, 0.02), M(-w * 0.22, 0.36, d / 2), o.kapi || 0x6b2f3a); E(kutu(0.42, 0.07, 0.16, 0.03), M(-w * 0.22, 0.68, d / 2 + 0.05), 0xf4f7ff); E(kutu(0.46, 0.08, 0.24, 0.02), M(-w * 0.22, 0.04, d / 2 + 0.12), 0xd9d2c6);
      pencere(Y, m, w * 0.24, 0.42, d / 2, 0.28, 0.34, hid);
    }
    if (o.ustu === "sivri") {
      E(cati(w + 0.26, 0.5, d + 0.26), M(0, h + 0.03, 0), 0xa4513c);
      E(cati(w + 0.16, 0.5, d + 0.3), M(0, h + 0.1, 0), 0xf1f5ff);
    } else E(kutu(w + 0.04, 0.17, d + 0.04, 0.08), M(0, h + 0.09, 0), 0xf4f7ff);
    var bx = w * (0.18 + R() * 0.14) * (R() < 0.5 ? -1 : 1);
    E(kutu(0.17, 0.42, 0.17, 0.015), M(bx, h + 0.3, -d * 0.2), 0x9c5b47); E(kutu(0.23, 0.09, 0.23, 0.04), M(bx, h + 0.53, -d * 0.2), 0xf4f7ff);
    return { h: h, m: m, E: E };
  }
  function lamba(Y, x, y, z, hid, boy) {
    var h = boy || 1.05; Y.ekle(sil(0.035, 0.022, h, 8), M(x, y + h / 2, z), 0x2c3346, hid); Y.ekle(sil(0.075, 0.05, 0.1, 10), M(x, y + 0.05, z), 0x2c3346, hid);
    Y.ekle(sil(0.06, 0.095, 0.17, 6), M(x, y + h + 0.08, z), 0x3a4a70, hid, 1.5); Y.ekle(new THREE.ConeGeometry(0.14, 0.1, 6), M(x, y + h + 0.21, z), 0xf4f7ff, hid); fener.push([x, y + h + 0.08, z, 1.5, hid]);
  }
  function cam(Y, x, y, z, s, hid) {
    Y.ekle(sil(0.05, 0.04, 0.3, 6), M(x, y + 0.12 * s, z, 0, s, s, s), 0x6b4a34, hid);
    for (var i = 0; i < 3; i++) { var r = (0.42 - i * 0.1) * s, h = 0.46 * s, yy = y + (0.4 + i * 0.27) * s; Y.ekle(new THREE.ConeGeometry(r, h, 10), M(x, yy, z, i), 0x2f6b56, hid, 0, 0.35); Y.ekle(new THREE.ConeGeometry(r * 0.74, h * 0.72, 10), M(x, yy + h * 0.16, z, i), 0xf1f5ff, hid); }
  }
  function maketAgac(Y, x, y, z, s, renk, hid) { Y.ekle(sil(0.03, 0.022, 0.5 * s, 6), M(x, y + 0.25 * s, z), 0x8a6848, hid); [[0, 0.62, 0, 0.26], [0.14, 0.5, 0.06, 0.18], [-0.13, 0.52, -0.05, 0.19]].forEach(function (q) { Y.ekle(kure(1, 10), M(x + q[0] * s, y + q[1] * s, z + q[2] * s, 0, q[3] * s, q[3] * s, q[3] * s), renk, hid, 0, 0.25); }); Y.ekle(kure(1, 10), M(x, y + 0.74 * s, z, 0, 0.21 * s, 0.13 * s, 0.21 * s), 0xf4f7ff, hid); }
  function merdiven(Y, x, z, ry, y0, y1, w) { var n = Math.round((y1 - y0) / 0.115), i; for (i = 0; i < n; i++) { var yy = y0 + (i + 1) * (y1 - y0) / n, zz = -i * 0.15; Y.ekle(kutu(w, yy - y0 + 0.1, 0.16, 0.015), new THREE.Matrix4().multiplyMatrices(M(x, 0, z, ry), M(0, (yy + y0 - 0.1) / 2, zz)), i % 2 ? 0xe8edf9 : 0xd9dfee, -1); } }
  function meyve(Y, t, x, y, z, r, hid) {
    var C = { karpuz: 0x4c9b52, nar: 0xc23b4b, uzum: 0xb9d67a, cilek: 0xe34a55, nektarin: 0xf29b57, yaban: 0x5a6bc4, kiraz: 0xb52545 }[t];
    Y.ekle(kure(1, 20), M(x, y, z, 0, r, r * (t === "karpuz" ? 0.94 : 1), r), C, hid, 0, 0.2);
    if (t === "karpuz") for (var i = 0; i < 6; i++) Y.ekle(new THREE.TorusGeometry(1.004, 0.035, 5, 28), M(x, y, z, i * Math.PI / 6, r, r * 0.94, r), 0x2c6a39, hid);
    else { Y.ekle(sil(0.02, 0.014, 0.16, 5), M(x, y + r + 0.04, z, 0, 1, 1, 1, 0, 0.3), 0x6b4a34, hid); if (t === "cilek" || t === "nar") Y.ekle(new THREE.ConeGeometry(r * 0.42, r * 0.28, 5), M(x, y + r * 0.92, z), t === "nar" ? 0xd9604f : 0x5fae58, hid); }
  }

  function mahalle() {
    var Y = new Yigin(), S = [], e, i;
    KAT.forEach(function (k) { plaka(Y, k); });
    for (i = 0; i < 34; i++) { var t = 0.32 + i / 33 * (Math.PI - 0.64), q = kenar(KAT[0], t, -0.12); if (i % 3 === 0) { Y.ekle(sil(0.05, 0.06, 0.22, 8), M(q[0], 0.44, q[1]), 0x343b52, -1); Y.ekle(kure(1, 8), M(q[0], 0.57, q[1], 0, 0.08, 0.05, 0.08), 0xf4f7ff, -1); } }

    e = ev(Y, { x: -5.0, y: 0.35, z: 1.25, w: 1.9, d: 1.35, kat: 2, renk: 0xe8857a, renk2: 0xf09c8d, ev: 0, dukkan: true, pen: 3, ry: 0.28 });
    (function () {
      var E = e.E, d = 1.35 / 2; E(kutu(1.5, 0.52, 0.06, 0.01), M(0, 0.36, d + 0.0), 0x24304d, 1); [-0.75, 0, 0.75].forEach(function (x) { E(kutu(0.06, 0.6, 0.09, 0.01), M(x, 0.36, d + 0.02), 0xf3ead9); });
      for (var k = 0; k < 8; k++) E(kutu(0.235, 0.035, 0.52, 0.012), M(-0.825 + k * 0.236, 0.72, d + 0.26, 0, 1, 1, 1, 0.42), k % 2 ? 0xfff6ec : 0xd9485f);
      [[-0.5, 0xe34a55], [0.05, 0xf29b57], [0.55, 0x5a6bc4]].forEach(function (q) { E(kutu(0.46, 0.2, 0.3, 0.015), M(q[0], 0.14, d + 0.36, 0, 1, 1, 1, 0.25), 0xb98d5c); for (var j = 0; j < 9; j++) E(kure(1, 8), M(q[0] - 0.15 + (j % 3) * 0.15, 0.27, d + 0.27 + Math.floor(j / 3) * 0.08, 0, 0.07, 0.07, 0.07), q[1]); });
      var y = e.h + 0.2, w = new V(0, y, 0).applyMatrix4(e.m);
      E(torna([[0, 0], [0.36, 0], [0.4, 0.05], [0.62, 0.2], [0.82, 0.5], [0.88, 0.72], [0.82, 0.72], [0.74, 0.5], [0.5, 0.24], [0, 0.14]], 36), M(0, y, 0), 0xfff3e2, 0, 0.15);
      [["karpuz", -0.22, 0.92, 0.05, 0.47], ["nar", 0.42, 0.78, 0.22, 0.27], ["nektarin", 0.34, 0.76, -0.32, 0.25], ["cilek", 0.16, 1.2, 0.2, 0.2], ["yaban", 0.1, 0.72, 0.56, 0.15], ["kiraz", -0.5, 0.74, 0.45, 0.16], ["uzum", 0.62, 0.98, 0.0, 0.15]].forEach(function (q) { meyve(Y, q[0], w.x + q[1], w.y + q[2], w.z + q[3], q[4], 0); });
      S.push({ x: w.x, y: 1.6, z: w.z, ust: w.y + 1.7, isik: [w.x + 0.25, 1.15, w.z + 1.25] });
    })();
    lamba(Y, -3.55, 0.35, 2.25, 0);

    e = ev(Y, { x: 5.0, y: 0.35, z: 1.2, w: 1.95, d: 1.35, kat: 2, renk: 0x7f9fcf, renk2: 0x93b1dc, ev: 1, dukkan: true, pen: 3, ry: -0.3 });
    (function () {
      var E = e.E, d = 1.35 / 2, k; E(kutu(1.1, 0.5, 0.06, 0.01), M(0.3, 0.38, d), 0x24304d, 1); [-0.25, 0.3, 0.85].forEach(function (x) { E(kutu(0.05, 0.6, 0.09, 0.01), M(x, 0.38, d + 0.02), 0xf3ead9); }); E(kutu(0.36, 0.56, 0.07, 0.02), M(-0.58, 0.36, d), 0x33507f);
      for (k = 0; k < 8; k++) E(kutu(0.24, 0.035, 0.5, 0.012), M(-0.845 + k * 0.241, 0.72, d + 0.25, 0, 1, 1, 1, 0.42), k % 2 ? 0xfff6ec : 0x33507f);
      var y = e.h + 0.2; E(torna([[0, 0], [0.34, 0], [0.37, 0.04], [0.46, 0.95], [0.5, 1.0], [0.44, 1.0], [0.41, 0.9], [0, 0.88]], 30), M(0, y, 0), 0xfffaf2, 0, 0.1); E(sil(0.41, 0.41, 0.03, 26), M(0, y + 0.88, 0), 0x3a1f14); E(new THREE.TorusGeometry(0.24, 0.065, 8, 20, Math.PI * 1.15), M(0.46, y + 0.52, 0, 0, 1, 1, 1, 0, -1.75), 0xfffaf2); E(sil(0.425, 0.44, 0.24, 30), M(0, y + 0.5, 0), 0x33507f);
      var w = new V(0, y, 0).applyMatrix4(e.m);
      [[-0.9, 1.35], [0.25, 1.55]].forEach(function (q) { E(sil(0.2, 0.2, 0.03, 16), M(q[0], 0.36, q[1]), 0xfff6ec); E(sil(0.02, 0.02, 0.34, 6), M(q[0], 0.18, q[1]), 0x2c3346); [-0.3, 0.3].forEach(function (s) { E(sil(0.1, 0.1, 0.03, 12), M(q[0] + s, 0.22, q[1]), 0xd9485f); E(sil(0.015, 0.015, 0.2, 5), M(q[0] + s, 0.1, q[1]), 0x2c3346); }); E(sil(0.03, 0.04, 0.07, 10), M(q[0] + 0.05, 0.41, q[1]), 0xfffaf2); });
      S.push({ x: w.x, y: 1.6, z: w.z, ust: w.y + 1.5, isik: [w.x - 0.25, 1.15, w.z + 1.25], buhar: [w.x, w.y + 1.0, w.z] });
    })();
    lamba(Y, 3.5, 0.35, 2.3, 1);

    (function () {
      var x0 = 0, z0 = 2.0, y = 0.35, k = 0.3, a, b; Y.ekle(kutu(2.75, 0.16, 2.75, 0.04), M(x0, y + 0.04, z0, 0.16), 0x8d673e, 2);
      function K(g, i, j, yy, c, s) { var m = new THREE.Matrix4().multiplyMatrices(M(x0, y + 0.12, z0, 0.16), M((i - 3.5) * k, yy, (j - 3.5) * k, 0, s, s, s)); Y.ekle(g, m, c, 2, 0, 0.15); }
      for (a = 0; a < 8; a++) for (b = 0; b < 8; b++) K(kutu(k * 0.985, 0.05, k * 0.985, 0.008), a, b, 0.02, (a + b) % 2 ? 0x5b4a86 : 0xfff3e2, 1);
      var P = { p: [[0, 0], [0.42, 0], [0.42, 0.1], [0.3, 0.18], [0.15, 0.55], [0.24, 0.6], [0.12, 0.66]], v: [[0, 0], [0.48, 0], [0.48, 0.12], [0.33, 0.22], [0.2, 1.0], [0.34, 1.1], [0.2, 1.16], [0.36, 1.55], [0.2, 1.5], [0, 1.52]], k: [[0, 0], [0.45, 0], [0.45, 0.12], [0.32, 0.2], [0.28, 0.72], [0.4, 0.78], [0.4, 1.0], [0.28, 1.0], [0.28, 0.9], [0, 0.9]], f: [[0, 0], [0.44, 0], [0.44, 0.1], [0.3, 0.2], [0.16, 0.8], [0.28, 0.86], [0.24, 1.1], [0, 1.36]] }, G = {};
      Object.keys(P).forEach(function (h) { G[h] = torna(P[h], 16); });
      function T(t, i, j, c) { K(G[t], i, j, 0.045, c, 0.36); if (t === "p") K(kure(1, 10), i, j, 0.045 + 0.3, c, 0.075); if (t === "v") K(kure(1, 8), i, j, 0.045 + 0.6, c, 0.045); }
      var bz = 0xfffaf0, sy = 0x3b2f63; [[0, "k"], [2, "f"], [3, "v"], [5, "f"], [6, "k"]].forEach(function (q) { T(q[1], q[0], 7, bz); T(q[1], q[0], 0, sy); });
      [0, 1, 2, 5, 6, 7].forEach(function (i) { T("p", i, 6, bz); }); [0, 1, 3, 5, 6, 7].forEach(function (i) { T("p", i, 1, sy); }); T("p", 4, 4, bz); T("p", 3, 5, bz); T("p", 4, 3, sy); T("p", 2, 2, sy);
      S.push({ x: x0, y: 1.0, z: z0, ust: 1.9, isik: [x0, 1.9, z0 + 0.4] });
    })();
    lamba(Y, -1.55, 0.35, 1.05, 2, 1.3); lamba(Y, 1.6, 0.35, 0.95, 2, 1.3);

    e = ev(Y, { x: -3.7, y: 1.05, z: -0.45, w: 1.65, d: 1.2, kat: 3, renk: 0xf2c25e, renk2: 0xf7d17c, ev: 3, ustu: "sivri", ry: 0.18, kapi: 0x7a3f6a });
    (function () { var w = new V(0, 0, 0).applyMatrix4(e.m); S.push({ x: w.x, y: 2.2, z: w.z, ust: 1.05 + e.h + 0.9, isik: [w.x + 0.2, 1.9, w.z + 1.2], m: e.m, h: e.h }); })();
    lamba(Y, -2.3, 1.05, 0.55, 3);

    e = ev(Y, { x: 3.75, y: 1.05, z: -0.45, w: 1.6, d: 1.2, kat: 3, renk: 0x9a7cc8, renk2: 0xae93d6, ev: 4, ry: -0.2, kapi: 0x2f4f7f });
    (function () {
      var E = e.E, y = e.h + 0.2, R4 = [0xe5484d, 0xf4b63f, 0x46a758, 0x3f7fe0, 0xe5484d, 0xf4b63f, 0x3f7fe0];
      R4.forEach(function (c, k) { var r = (k % 2 ? 0.16 : -0.2) + k * 0.05; E(kutu(0.98, 0.1, 0.68, 0.045), M(Math.sin(k * 2.1) * 0.09, y + 0.06 + k * 0.115, Math.cos(k * 1.7) * 0.05, r), 0xfffaf2); E(kutu(0.86, 0.105, 0.56, 0.045), M(Math.sin(k * 2.1) * 0.09, y + 0.063 + k * 0.115, Math.cos(k * 1.7) * 0.05, r), c); });
      E(kutu(0.72, 1.06, 0.07, 0.03), M(0.02, y + 0.8 + 0.5, 0.02, 0.1, 1, 1, 1, 0, 0.1), 0xfffaf2);
      var w = new V(0, 0, 0).applyMatrix4(e.m), km = new THREE.Matrix4().multiplyMatrices(e.m, M(0.02, y + 1.3, 0.06, 0.1, 1, 1, 1, 0, 0.1)); S.push({ x: w.x, y: 2.2, z: w.z, ust: 1.05 + y + 2, isik: [w.x - 0.2, 1.9, w.z + 1.2], kart: km });
    })();
    lamba(Y, 2.35, 1.05, 0.5, 4);

    e = ev(Y, { x: -1.35, y: 1.9, z: -1.85, w: 2.0, d: 1.15, kat: 2, renk: 0x6fb39a, renk2: 0x86c4ae, ev: 5, pen: 3, cumba: false, kapi: 0x8a4a2f });
    (function () { var E = e.E, w = new V(0, 0, 0).applyMatrix4(e.m); E(kutu(2.1, 0.5, 0.09, 0.03), M(0, e.h + 0.42, 0.42), 0x3a2b52); [-0.9, 0.9].forEach(function (x) { E(kutu(0.05, 0.36, 0.05, 0.01), M(x, e.h + 0.14, 0.4), 0x2c3346); }); S.push({ x: w.x, y: 3.0, z: w.z, ust: 1.9 + e.h + 1.0, isik: [w.x, 2.6, w.z + 1.15], harf: new THREE.Matrix4().multiplyMatrices(e.m, M(0, e.h + 0.42, 0.475)) }); })();
    lamba(Y, 0.15, 1.9, -1.35, 5);

    (function () {
      var x = 0.1, z = -5.6, y = 3.8; Y.ekle(sil(0.86, 0.76, 2.3, 28), M(x, y + 1.15, z), 0xd8b48a, 6, 0, 0.3); for (var k = 0; k < 9; k++) Y.ekle(new THREE.TorusGeometry(0.853 - k * 0.0105, 0.012, 4, 28), M(x, y + 0.2 + k * 0.25, z, 0, 1, 1, 1, Math.PI / 2), 0xb98d5c, 6);
      Y.ekle(sil(0.9, 0.9, 0.1, 28), M(x, y + 2.34, z), 0xf3ead9, 6); Y.ekle(sil(0.7, 0.7, 0.62, 24), M(x, y + 2.7, z), 0xe6c9a3, 6);
      for (k = 0; k < 10; k++) { var a = k / 10 * Math.PI * 2, m = M(x + Math.sin(a) * 0.69, y + 2.68, z + Math.cos(a) * 0.69, a); Y.ekle(kutu(0.2, 0.4, 0.05, 0.01), m, 0x24304d, 6, 1); if (k < 3 || k > 7) parilti.push([x + Math.sin(a) * 0.78, y + 2.68, z + Math.cos(a) * 0.78, 0.6, 6]); var b = a + 0.31; Y.ekle(sil(0.02, 0.02, 0.22, 5), M(x + Math.sin(b) * 0.86, y + 2.48, z + Math.cos(b) * 0.86), 0x2c3346, 6); }
      Y.ekle(new THREE.TorusGeometry(0.86, 0.018, 5, 30), M(x, y + 2.59, z, 0, 1, 1, 1, Math.PI / 2), 0x2c3346, 6);
      Y.ekle(new THREE.ConeGeometry(0.88, 1.25, 28), M(x, y + 3.6, z), 0x6d7fa8, 6); Y.ekle(new THREE.ConeGeometry(0.72, 1.06, 28), M(x, y + 3.78, z), 0xf1f5ff, 6); Y.ekle(sil(0.02, 0.012, 0.5, 6), M(x, y + 4.4, z), 0xf2c35b, 6); Y.ekle(kure(1, 8), M(x, y + 4.62, z, 0, 0.07, 0.07, 0.07), 0xf2c35b, 6, 0.6);
      Y.ekle(sil(0.52, 0.52, 0.1, 32), M(x, y + 1.45, z + 0.8, 0, 1, 1, 1, Math.PI / 2), 0xf2c35b, 6); Y.ekle(sil(0.46, 0.46, 0.11, 32), M(x, y + 1.45, z + 0.81, 0, 1, 1, 1, Math.PI / 2), 0xfff6e4, 6, 0.35);
      for (k = 0; k < 12; k++) { var c = k / 12 * Math.PI * 2; Y.ekle(kutu(0.03, k % 3 ? 0.06 : 0.1, 0.02, 0.004), M(x + Math.sin(c) * 0.38, y + 1.45 + Math.cos(c) * 0.38, z + 0.872, 0, 1, 1, 1, 0, -c), 0x3a2b52, 6); }
      S.push({ x: x, y: 5.6, z: z, ust: 8.6, isik: [x, 5.4, z + 2.0], saat: [x, y + 1.45, z + 0.885], tepe: [x, y + 4.62, z] });
    })();

    (function () {
      var x = -4.6, z = 6.6, i; for (i = 0; i < 9; i++) { var a = i / 9 * 6.28; Y.ekle(new THREE.DodecahedronGeometry(0.5 + R() * 0.25, 0), M(x + Math.cos(a) * 0.85, -0.12, z + Math.sin(a) * 0.72, R() * 6, 1, 0.8, 1), 0x7a7688, 7, 0, 0.3); }
      Y.ekle(sil(1.05, 0.98, 0.4, 22), M(x, 0.18, z), 0xcfc4b3, 7); Y.ekle(sil(0.98, 0.9, 0.08, 22), M(x, 0.41, z), 0xf4f7ff, 7);
      var w = kutu(1.1, 0.62, 0.85, 0.02); Y.ekle(w, M(x + 0.05, 0.72, z, 0.2), 0xfaf1e2, 7, 0, 0.2); Y.ekle(cati(1.3, 0.34, 1.02), M(x + 0.05, 1.03, z, 0.2), 0xa4513c, 7); Y.ekle(cati(1.2, 0.34, 1.05), M(x + 0.05, 1.08, z, 0.2), 0xf1f5ff, 7);
      var m = M(x + 0.05, 0.72, z, 0.2); [-0.33, 0, 0.33].forEach(function (q) { pencere(Y, m, q, 0, 0.42, 0.16, 0.3, 7); });
      var tx = x - 0.32, tz = z - 0.2; Y.ekle(sil(0.33, 0.3, 1.9, 8), M(tx, 1.35, tz), 0xfaf1e2, 7, 0, 0.2); Y.ekle(sil(0.4, 0.4, 0.07, 8), M(tx, 2.32, tz), 0xf3ead9, 7); Y.ekle(sil(0.24, 0.24, 0.4, 8), M(tx, 2.55, tz), 0x24304d, 7, 1.6); for (i = 0; i < 8; i++) { var b = i / 8 * 6.283; Y.ekle(sil(0.018, 0.018, 0.42, 4), M(tx + Math.cos(b) * 0.27, 2.55, tz + Math.sin(b) * 0.27), 0xf3ead9, 7); }
      Y.ekle(sil(0.36, 0.3, 0.06, 8), M(tx, 2.78, tz), 0xf3ead9, 7); Y.ekle(torna([[0.33, 0], [0.3, 0.14], [0.16, 0.34], [0.05, 0.48], [0.03, 0.8], [0, 0.82]], 16), M(tx, 2.8, tz), 0x6d7fa8, 7); Y.ekle(torna([[0.26, 0.16], [0.17, 0.35], [0.06, 0.5], [0, 0.52]], 16), M(tx, 2.83, tz), 0xf4f7ff, 7);
      fener.push([tx, 2.55, tz, 3.0, 7]); S.push({ x: x, y: 1.6, z: z, ust: 4.1, isik: [tx + 0.4, 2.7, tz + 0.9], fener: [tx, 2.55, tz] });
    })();

    [[-6.0, 1.05, -2.2, 1.25, 1.1, 2, 0xd98fa8, 3, 0.45, "sivri"], [6.05, 1.05, -2.2, 1.3, 1.1, 2, 0xf0a868, 4, -0.45, "sivri"], [1.75, 1.05, 0.05, 1.15, 0.95, 2, 0xf7e3bf, 4, -0.05], [-0.95, 1.05, 0.1, 1.05, 0.9, 1, 0xc98a6b, 3, 0.04, "sivri"],
     [-3.55, 1.9, -2.5, 1.2, 1.05, 3, 0x86a9d6, 5, 0.2, "sivri"], [1.55, 1.9, -1.95, 1.25, 1.05, 3, 0xe0776f, 5, -0.06], [3.35, 1.9, -2.45, 1.35, 1.1, 2, 0x7fbfa6, 5, -0.24, "sivri"], [5.0, 1.9, -3.5, 1.1, 1.0, 2, 0xf2c25e, 4, -0.4, "sivri"], [-5.1, 1.9, -3.9, 1.1, 1.0, 2, 0xb59ad8, 3, 0.4],
     [-1.7, 2.85, -3.7, 1.2, 1.0, 2, 0xf09c8d, 6, 0.12, "sivri"], [1.75, 2.85, -3.75, 1.25, 1.0, 2, 0xd9c089, 6, -0.12, "sivri"], [-3.5, 2.85, -4.9, 1.05, 0.95, 2, 0x8fbf86, 6, 0.3], [3.5, 2.85, -4.9, 1.1, 0.95, 2, 0xd98fa8, 6, -0.3]].forEach(function (q) { ev(Y, { x: q[0], y: q[1], z: q[2], w: q[3], d: q[4], kat: q[5], renk: q[6], ev: q[7], ry: q[8], ustu: q[9], cumba: q[5] > 2 || R() < 0.5 }); });

    merdiven(Y, -2.35, 1.5, 0, 0.35, 1.05, 0.85); merdiven(Y, 2.75, 1.45, 0, 0.35, 1.05, 0.7); merdiven(Y, 0.4, -0.45, 0, 1.05, 1.9, 0.7); merdiven(Y, 0.1, -2.15, 0, 1.9, 2.85, 0.75); merdiven(Y, 0.1, -3.85, 0, 2.85, 3.8, 0.85);
    lamba(Y, 0.75, 2.85, -3.35, 6); lamba(Y, -0.6, 3.8, -4.45, 6);
    [[-7.3, 0.35, 0.1, 1.1, 0], [-6.9, 0.35, 0.9, 0.8, 0], [7.2, 0.35, 0.2, 1.1, 1], [6.9, 0.35, 1.1, 0.75, 1], [-2.4, 1.9, -3.1, 0.8, 5], [-7.0, 1.05, -3.6, 1.1, 3], [7.1, 1.05, -3.7, 1.0, 4], [2.5, 2.85, -5.0, 0.8, 6], [-2.4, 2.85, -5.4, 0.9, 6], [4.6, 1.9, -5.0, 0.9, 4], [-4.7, 1.9, -5.2, 0.9, 3], [1.5, 3.8, -6.2, 0.75, 6], [-1.4, 3.8, -6.4, 0.85, 6]].forEach(function (q) { cam(Y, q[0], q[1], q[2], q[3], q[4]); });
    [[-2.9, 0.35, 2.75, 0.95, 0xf3a9c4, 0], [3.0, 0.35, 2.75, 0.9, 0xf3a9c4, 1], [-5.1, 1.05, 0.75, 0.8, 0xd9b7e8, 3], [5.15, 1.05, 0.6, 0.85, 0xd9b7e8, 4], [2.5, 1.9, -1.2, 0.8, 0xf3a9c4, 5]].forEach(function (q) { maketAgac(Y, q[0], q[1], q[2], q[3], q[4], q[5]); });
    [[1.05, 0.35, 3.35, -0.1, 2], [-1.35, 0.35, 3.3, 0.2, 2]].forEach(function (q) { var m = M(q[0], q[1], q[2], q[3]); function B(g, a, c) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, a), c, q[4]); } [-0.28, 0.28].forEach(function (x) { B(kutu(0.04, 0.2, 0.22, 0.01), M(x, 0.1, 0), 0x2c3346); }); B(kutu(0.74, 0.04, 0.24, 0.012), M(0, 0.21, 0), 0xb98d5c); B(kutu(0.74, 0.16, 0.03, 0.01), M(0, 0.36, -0.12, 0, 1, 1, 1, -0.15), 0xb98d5c); B(kutu(0.7, 0.05, 0.2, 0.024), M(0, 0.25, 0), 0xf4f7ff); });
    (function () { var m = M(3.9, 0.02, 6.4, -0.55); function B(g, a, c) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, a), c, 1, 0, 0.1); } var g = new THREE.SphereGeometry(1, 20, 10, 0, 6.283, Math.PI / 2, Math.PI / 2); B(g, M(0, 0.24, 0, 0, 0.95, 0.36, 0.36), 0xd9485f); B(new THREE.TorusGeometry(1, 0.05, 6, 30), M(0, 0.24, 0, 0, 0.95, 0.36, 1, Math.PI / 2), 0xfffaf2); [-0.35, 0.25].forEach(function (x) { B(kutu(0.14, 0.03, 0.6, 0.01), M(x, 0.2, 0), 0xb98d5c); }); B(kutu(0.5, 0.06, 0.3, 0.028), M(-0.05, 0.25, 0), 0xf4f7ff); })();
    return { geo: Y.geo(), S: S };
  }

  function parca(f) { var Y = new Yigin(); f(function (g, m, c, e, a) { Y.ekle(g, m, c, -3, e, a); }); return Y.geo(); }
  function kedi() {
    var T = 0xf0a05a, K = 0xd9803a, B = 0xfff3e2, P = 0xf3a0a8, S = 0x2a2030, k = {};
    k.govde = parca(function (E) {
      E(kure(1, 22), M(0, 0.3, -0.02, 0, 0.2, 0.27, 0.21, 0.22), T, 0, 0.12); E(kure(1, 18), M(0, 0.3, 0.1, 0, 0.13, 0.19, 0.12, 0.1), B); E(kure(1, 16), M(-0.12, 0.16, -0.05, 0, 0.13, 0.15, 0.17), T); E(kure(1, 16), M(0.12, 0.16, -0.05, 0, 0.13, 0.15, 0.17), T);
      [-0.075, 0.075].forEach(function (x) { E(sil(0.05, 0.055, 0.28, 12), M(x, 0.15, 0.13), T); E(kure(1, 12), M(x, 0.035, 0.16, 0, 0.06, 0.04, 0.08), B); }); [-0.15, 0.15].forEach(function (x) { E(kure(1, 12), M(x, 0.035, 0.06, 0, 0.06, 0.04, 0.1), B); });
      [0.38, 0.28, 0.18].forEach(function (y, i) { E(new THREE.TorusGeometry(0.2 + i * 0.012, 0.018, 6, 20, 2.2), M(0, y, -0.04, Math.PI, 1, 1, 1.02, Math.PI / 2, 0.45), K); });
    });
    k.bas = parca(function (E) {
      E(kure(1, 26), M(0, 0, 0, 0, 0.2, 0.17, 0.175), T); E(kure(1, 14), M(-0.045, -0.055, 0.13, 0, 0.065, 0.05, 0.055), B); E(kure(1, 14), M(0.045, -0.055, 0.13, 0, 0.065, 0.05, 0.055), B); E(kure(1, 10), M(0, -0.09, 0.12, 0, 0.05, 0.035, 0.045), B); E(kure(1, 8), M(0, -0.025, 0.18, 0, 0.022, 0.016, 0.014), P);
      [-1, 1].forEach(function (s) {
        E(new THREE.ConeGeometry(0.082, 0.17, 18), M(s * 0.132, 0.165, -0.01, 0, 1, 1, 0.55, 0, -s * 0.34), T); E(new THREE.ConeGeometry(0.052, 0.115, 14), M(s * 0.13, 0.155, 0.026, 0, 1, 1, 0.4, 0, -s * 0.34), P);
        for (var i = 0; i < 3; i++) E(sil(0.003, 0.002, 0.17, 3), M(s * 0.16, -0.05 + (i - 1) * 0.02, 0.13, 0, 1, 1, 1, 0, Math.PI / 2 + (i - 1) * 0.14 * s), 0xffffff);
        E(kutu(0.07, 0.018, 0.02, 0.006), M(s * 0.155, 0.0, 0.085, s * 1.1), K);
      });
      [-0.045, 0, 0.045].forEach(function (x) { E(kutu(0.02, 0.085, 0.02, 0.008), M(x, 0.135, 0.105, 0, 1, 1, 1, -0.85), K); });
    });
    k.goz = parca(function (E) { [-1, 1].forEach(function (s) { E(kure(1, 14), M(s * 0.078, 0.015, 0.147, s * 0.35, 0.036, 0.042, 0.02), S); E(kure(1, 8), M(s * 0.078 + 0.012, 0.032, 0.168, 0, 0.011, 0.011, 0.006), 0xffffff, 0.5); }); });
    k.kapali = parca(function (E) { [-1, 1].forEach(function (s) { E(new THREE.TorusGeometry(0.034, 0.008, 5, 12, Math.PI), M(s * 0.078, 0.0, 0.158, s * 0.35), S); }); });
    k.kuyruk = parca(function (E) { for (var i = 0; i < 1; i++) E(kure(1, 10), M(0, 0, 0), T); });
    var s = new THREE.CatmullRomCurve3([new V(0, 0, 0), new V(0.0, -0.02, -0.16), new V(0.08, 0.0, -0.3), new V(0.14, 0.12, -0.36), new V(0.12, 0.26, -0.34)]), Y = new Yigin(); Y.ekle(new THREE.TubeGeometry(s, 20, 0.042, 9), M(0, 0, 0), T, -3); Y.ekle(kure(1, 10), M(0.12, 0.26, -0.34, 0, 0.044, 0.06, 0.044), K, -3); k.kuyruk = Y.geo();
    k.berre = parca(function (E) { E(new THREE.ConeGeometry(0.078, 0.15, 20), M(0.015, 0.235, -0.01, 0, 1, 1, 1, 0, -0.16), 0xd9485f); E(new THREE.TorusGeometry(0.076, 0.021, 8, 22), M(0, 0.165, -0.005, 0, 1, 1, 1, Math.PI / 2), 0xfffaf2); E(kure(1, 10), M(0.03, 0.315, -0.01, 0, 0.032, 0.032, 0.032), 0xfffaf2); });
    return k;
  }
  function yunus() {
    var N = 34, A = 18, p = [], c = [], idx = [], i, j, ust = new THREE.Color(0x4f7fb8), al = new THREE.Color(0xeaf3ff);
    var P = [[0, 0.02], [0.03, 0.055], [0.1, 0.07], [0.16, 0.085], [0.19, 0.15], [0.26, 0.2], [0.4, 0.245], [0.55, 0.225], [0.72, 0.15], [0.88, 0.07], [0.97, 0.045], [1, 0.03]];
    function r(t) { for (var k = 0; k < P.length - 1; k++) if (t <= P[k + 1][0]) { var u = (t - P[k][0]) / (P[k + 1][0] - P[k][0]); u = u * u * (3 - 2 * u); return P[k][1] + (P[k + 1][1] - P[k][1]) * u; } return 0.03; }
    for (i = 0; i <= N; i++) for (j = 0; j <= A; j++) { var t = i / N, a = j / A * Math.PI * 2, q = r(t), y = Math.cos(a) * q, x = Math.sin(a) * q * 0.88, dy = t < 0.2 ? -0.045 * (1 - t / 0.2) : 0; p.push(x, y + dy, 1 - t * 2); var k = Math.max(0, Math.min(1, (-Math.cos(a) - 0.12) * 3)); if (t > 0.85) k *= Math.max(0, 1 - (t - 0.85) * 8); var cc = ust.clone().lerp(al, k); c.push(cc.r, cc.g, cc.b); }
    for (i = 0; i < N; i++) for (j = 0; j < A; j++) { var o = i * (A + 1) + j, b = o + A + 1; idx.push(o, o + 1, b, o + 1, b + 1, b); }
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
    var Y = new Yigin(); Y.ekle(g, M(0, 0, 0), 0xffffff, -4); for (i = 0; i < c.length; i++) Y.c[i] = c[i];
    function yuz(pts, kal, m, renk) { var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (var k = 1; k < pts.length; k++) { var q = pts[k]; if (q.length === 4) s.quadraticCurveTo(q[0], q[1], q[2], q[3]); else s.lineTo(q[0], q[1]); } var e = new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 2, curveSegments: 10 }); e.translate(0, 0, -kal / 2); Y.ekle(e, m, renk, -4); }
    yuz([[0.16, 0], [0.02, 0.1, -0.12, 0.27], [-0.1, 0.1, -0.2, 0]], 0.02, M(0, 0.2, 0.1, -Math.PI / 2), 0x3f6ea6);
    [-1, 1].forEach(function (s) { yuz([[0.1, 0], [0.0, 0.18, -0.16, 0.33], [-0.14, 0.12, -0.1, 0]], 0.02, new THREE.Matrix4().multiplyMatrices(M(s * 0.17, -0.1, 0.32, 0, 1, 1, 1, 0, -s * 2.1), M(0, 0, 0, -Math.PI / 2)), 0x3f6ea6); });
    yuz([[0.12, 0], [0.04, 0.2, -0.16, 0.34], [-0.1, 0.14, -0.05, 0], [-0.1, -0.14, -0.16, -0.34], [0.04, -0.2, 0.12, 0]], 0.02, M(0, 0, -1.0, -Math.PI / 2, 1, 1, 1, 0, 0).multiply(M(0, 0, 0, 0, 1, 1, 1, Math.PI / 2)), 0x3f6ea6);
    [-1, 1].forEach(function (s) { Y.ekle(kure(1, 10), M(s * 0.142, 0.035, 0.56, 0, 0.022, 0.028, 0.03), 0x1a1626, -4); Y.ekle(kure(1, 6), M(s * 0.158, 0.047, 0.572, 0, 0.007, 0.009, 0.009), 0xffffff, -4, 0.5); });
    return Y.geo();
  }

  function masa() {
    var Y = new Yigin(), Z = -5.2;
    function E(g, m, c, e, a) { Y.ekle(g, m, c, -2, e, a); }
    E(torna([[0, -0.02], [9.6, -0.02], [9.9, 0.1], [10.0, 0.45], [9.6, 0.8], [9.0, 0.95], [8.9, 1.25], [8.8, 3.6], [9.1, 3.9], [9.5, 4.05], [9.6, 4.4], [9.35, 4.7]], 90), M(0, Z, 0), 0x7a4a2c, 0, 0.35);
    [[9.98, 0.45], [9.58, 4.3]].forEach(function (q) { E(new THREE.TorusGeometry(q[0], 0.09, 8, 90), M(0, Z + q[1], 0, 0, 1, 1, 1, Math.PI / 2), 0xd9a441); });
    E(torna([[0, 0], [5.4, 0], [6.0, 0.25], [6.4, 1.2], [7.0, 13.5], [7.25, 14], [6.9, 14.1], [6.6, 13.6], [6.4, 12.6], [0, 12.6]], 56), M(15.5, Z, -13), 0xf6ede0, 0, 0.12); E(sil(6.5, 6.5, 0.08, 48), M(15.5, Z + 12.65, -13), 0x3b1d10); E(new THREE.TorusGeometry(3.5, 0.75, 12, 30, Math.PI * 1.1), M(21.8, Z + 7.6, -13, 0, 1, 1, 1, 0, -1.72), 0xf6ede0); E(sil(6.62, 6.78, 3.0, 56), M(15.5, Z + 6.4, -13), 0x46618f);
    var mx = -14.5, mz = -9; E(sil(3.4, 4.9, 5.2, 28), M(mx, Z + 2.6, mz), 0x8a5a3a); for (var i = 0; i < 28; i++) { var a = i / 28 * 6.283; E(sil(0.17, 0.25, 5.25, 5), M(mx + Math.cos(a) * 4.15, Z + 2.6, mz + Math.sin(a) * 4.15, -a, 1, 1, 1, 0, -0.28), i % 2 ? 0xa06c46 : 0x7a4d30); }
    E(kure(1, 30), M(mx, Z + 5.3, mz, 0, 5.7, 3.5, 5.7), 0xe2b071, 0, 0.35); [[0.2, 0.4], [1.3, 0.6], [2.5, 0.45], [3.4, 0.75], [4.4, 0.5], [5.3, 0.8], [0.9, 0.95], [2.9, 0.98], [4.9, 0.2], [6, 0.62], [1.9, 0.18]].forEach(function (q) { var f = q[1] * 1.25, x = Math.cos(q[0]) * Math.sin(f), z = Math.sin(q[0]) * Math.sin(f), y = Math.cos(f); E(kure(1, 12), M(mx + x * 5.55, Z + 5.3 + y * 3.4, mz + z * 5.55, 0, 0.95, 0.8, 0.95), 0x3f3a78); });
    function kalem(x, z, ry, c) { var m = M(x, Z + 0.55, z, ry); [[sil(0.55, 0.55, 15, 6), M(0, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), c], [sil(0.55, 0.16, 1.8, 6), M(-8.4, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xe9c79a], [sil(0.16, 0.02, 0.6, 6), M(-9.6, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0x2b2630], [sil(0.58, 0.58, 0.9, 12), M(7.9, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xd9a441], [sil(0.52, 0.52, 1, 12), M(8.8, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xe58a9a]].forEach(function (q) { E(q[0], new THREE.Matrix4().multiplyMatrices(m, q[1]), q[2]); }); }
    kalem(9.5, 12.5, 0.22, 0xd9485f);
    [[-21, -24, 0.18, 0xfaf6ec], [-19.5, -20, 0.1, 0x9fb9dd]].forEach(function (q) { var m = new THREE.Matrix4().multiplyMatrices(M(q[0] + 12, Z + 1.8, q[1], q[2]), M(0, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2)); E(new THREE.CylinderGeometry(1.8, 1.8, 40, 26, 1, true), m, q[3]); E(new THREE.TorusGeometry(1.82, 0.12, 6, 26), new THREE.Matrix4().multiplyMatrices(m, M(0, 6, 0, 0, 1, 1, 1, Math.PI / 2)), 0xd9485f); });
    return { geo: Y.geo(), Z: Z };
  }
  return { mahalle: mahalle, kedi: kedi, yunus: yunus, masa: masa, parilti: parilti, fener: fener, KAT: KAT, M: M };
};
