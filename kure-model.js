window.KureModel = function (THREE) {
  "use strict";
  var V = THREE.Vector3;
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var R = rnd(4207);

  var YOK = [8, 1, 0], DK = null, KAR = [3, 0.33, 0.5], TAS = [1, 0.62, 1], TAHTA = [2, 1.25, 0.8], SIVA = [0, 0.75, 0.5], DOKUMA = [4, 1.6, 0.6], AHSAP = [7, 0.07, 0.8];
  var RENK = { 0xf4f7ff: KAR, 0xf1f5ff: KAR, 0xb98d5c: TAHTA, 0x8d673e: TAHTA, 0x6b4a34: TAHTA, 0x8a5a3a: TAHTA };
  function Yigin() { this.p = []; this.n = []; this.c = []; this.e = []; this.h = []; this.d = []; this.i = []; this.o = []; }
  var tmpC = new THREE.Color();
  Yigin.prototype.ekle = function (geo, m, renk, ev, isik, alt, dk) {
    var g = geo, P = g.attributes.position, N = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(m), v = new V(), n = new V(), b = this.p.length / 3, i, D = dk || DK || RENK[renk] || YOK;
    tmpC.set(renk); var r = tmpC.r, gg = tmpC.g, bb = tmpC.b, y0 = 1e9, y1 = -1e9, ys = [], cx = 0, cy = 0, cz = 0, i0 = this.i.length;
    for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); ys.push(v.y); if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; cx += v.x; cy += v.y; cz += v.z; this.p.push(v.x, v.y, v.z); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(n.x, n.y, n.z); }
    for (i = 0; i < P.count; i++) { var k = alt ? 1 - alt * (1 - (ys[i] - y0) / (y1 - y0 || 1)) : 1; this.c.push(r * k, gg * k, bb * k); this.e.push(isik || 0); this.h.push(ev); this.d.push(D[0], D[1], D[2]); }
    if (g.index) for (i = 0; i < g.index.count; i++) this.i.push(b + g.index.getX(i)); else for (i = 0; i < P.count; i++) this.i.push(b + i);
    this.o.push([b, P.count, cx / P.count, cy / P.count, cz / P.count, i0, this.i.length]);
  };
  Yigin.prototype.geo = function (S) {
    var g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute, C = new Uint8Array(this.c.length), N = new Int8Array(this.n.length), i, k;
    for (i = 0; i < C.length; i++) { C[i] = Math.max(0, Math.min(255, Math.round(this.c[i] * 255))); N[i] = Math.max(-127, Math.min(127, Math.round(this.n[i] * 127))); }
    g.setAttribute("position", new F(this.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3, true)); g.setAttribute("color", new THREE.BufferAttribute(C, 3, true)); g.setAttribute("aE", new F(this.e, 1)); g.setAttribute("aH", new F(this.h, 1)); g.setAttribute("aD", new F(this.d, 3));
    if (S) {
      var I = new Float32Array(this.p.length).fill(-1);
      this.o.forEach(function (o) { if (o.cok) return; var L = S.map(function (s, j) { var q = s.isik; return [j, Math.pow(q[0] - o[2], 2) + Math.pow(q[1] - o[3], 2) + Math.pow(q[2] - o[4], 2)]; }).sort(function (a, b) { return a[1] - b[1]; }); for (i = o[0]; i < o[0] + o[1]; i++) for (k = 0; k < 3; k++) I[i * 3 + k] = L[k][0]; });
      g.setAttribute("aI", new THREE.BufferAttribute(I, 3)); var eski = this.i, yeni = []; this.o.slice().sort(function (a, b) { return (a.cok ? 1 : 0) - (b.cok ? 1 : 0) || b[4] - a[4]; }).forEach(function (o) { for (i = o[5]; i < o[6]; i++) yeni.push(eski[i]); }); this.i = yeni;
    }
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g;
  };
  Yigin.prototype.ham = function (g, m, ev, isik, dk) {
    var b = this.p.length / 3, v = new V(), nm = new THREE.Matrix3().getNormalMatrix(m), i, D = dk || YOK, c = new V(0, 0, 0).applyMatrix4(m), i0 = this.i.length;
    for (i = 0; i < g.p.length; i += 3) { v.set(g.p[i], g.p[i + 1], g.p[i + 2]).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.set(g.n[i], g.n[i + 1], g.n[i + 2]).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(g.c[i], g.c[i + 1], g.c[i + 2]); this.e.push(isik || 0); this.h.push(ev); this.d.push(D[0], D[1], D[2]); }
    for (i = 0; i < g.i.length; i++) this.i.push(b + g.i[i]); this.o.push([b, g.p.length / 3, c.x, c.y, c.z, i0, this.i.length]);
  };
  function kay(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
  function oy(a, b, k) { return -kay(-a, -b, k); }
  function elip(x, y, z, cx, cy, cz, a, b, c) { x -= cx; y -= cy; z -= cz; var k0 = Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)), k1 = Math.sqrt(x * x / (a * a * a * a) + y * y / (b * b * b * b) + z * z / (c * c * c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; }
  function kap(x, y, z, ax, ay, az, bx, by, bz, r0, r1) { var px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))); px -= dx * t; py -= dy * t; pz -= dz * t; return Math.sqrt(px * px + py * py + pz * pz) - (r0 + (r1 - r0) * t); }
  function gec(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function yontu(f, renk, a, b, h) {
    var nx = Math.ceil((b[0] - a[0]) / h) + 1, ny = Math.ceil((b[1] - a[1]) / h) + 1, nz = Math.ceil((b[2] - a[2]) / h) + 1, D = new Float32Array(nx * ny * nz), I = new Int32Array(nx * ny * nz).fill(-1), o = { p: [], n: [], c: [], i: [] }, i, j, k, q = 0, e = h * 0.35, c = new THREE.Color(), su = nx, sz = nx * ny;
    for (k = 0; k < nz; k++) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) D[q++] = f(a[0] + i * h, a[1] + j * h, a[2] + k * h);
    var KO = [[0, 1], [0, su], [0, sz], [1, 1 + su], [1, 1 + sz], [su, su + 1], [su, su + sz], [sz, sz + 1], [sz, sz + su], [1 + su, 1 + su + sz], [1 + sz, 1 + su + sz], [su + sz, 1 + su + sz]];
    var KX = {}; [0, 1].forEach(function (x) { [0, 1].forEach(function (y) { [0, 1].forEach(function (z) { KX[x + y * su + z * sz] = [x, y, z]; }); }); });
    for (k = 0; k < nz - 1; k++) for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
      q = i + j * su + k * sz; var X = 0, Y = 0, Z = 0, n = 0;
      for (var m = 0; m < 12; m++) { var u = KO[m][0], v = KO[m][1], d0 = D[q + u], d1 = D[q + v]; if ((d0 < 0) === (d1 < 0)) continue; var t = d0 / (d0 - d1), A = KX[u], B = KX[v]; X += A[0] + (B[0] - A[0]) * t; Y += A[1] + (B[1] - A[1]) * t; Z += A[2] + (B[2] - A[2]) * t; n++; }
      if (!n) continue; X = a[0] + (i + X / n) * h; Y = a[1] + (j + Y / n) * h; Z = a[2] + (k + Z / n) * h;
      var gx = f(X + e, Y, Z) - f(X - e, Y, Z), gy = f(X, Y + e, Z) - f(X, Y - e, Z), gz = f(X, Y, Z + e) - f(X, Y, Z - e), L = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= L; gy /= L; gz /= L; var ds = f(X, Y, Z); X -= gx * ds; Y -= gy * ds; Z -= gz * ds;
      I[q] = o.p.length / 3; o.p.push(X, Y, Z); o.n.push(gx, gy, gz); renk(X, Y, Z, c); o.c.push(c.r, c.g, c.b);
    }
    function yuz(p0, p1, p2, p3, ters) { if (ters) o.i.push(p0, p2, p1, p0, p3, p2); else o.i.push(p0, p1, p2, p0, p2, p3); }
    for (k = 1; k < nz - 1; k++) for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) {
      q = i + j * su + k * sz; var s0 = D[q] < 0;
      if (s0 !== D[q + 1] < 0) yuz(I[q - su - sz], I[q - sz], I[q], I[q - su], !s0);
      if (s0 !== D[q + su] < 0) yuz(I[q - 1 - sz], I[q - 1], I[q], I[q - sz], !s0);
      if (s0 !== D[q + sz] < 0) yuz(I[q - 1 - su], I[q - su], I[q], I[q - 1], !s0);
    }
    return o;
  }
  var cA = new THREE.Color();
  function kar(c, renk, k) { if (k > 0.002) c.lerp(cA.set(renk), Math.min(1, k)); }
  var bardakG = {};
  function bardak(ince) {
    var h = ince ? 0.052 : 0.064; if (bardakG[h]) return bardakG[h];
    var H = 1.72, yol = new THREE.CatmullRomCurve3([new V(0.66, 1.4, 0), new V(1.02, 1.32, 0), new V(1.36, 1.1, 0), new V(1.64, 0.8, 0), new V(1.57, 0.56, 0), new V(1.25, 0.39, 0), new V(0.92, 0.33, 0), new V(0.6, 0.4, 0)]).getPoints(18), rr = yol.map(function (q, i) { var t = i / 18; return 0.135 + 0.10 * Math.pow(t, 3) + 0.05 * Math.pow(1 - t, 4) + 0.02 * Math.exp(-Math.pow((t - 0.5) * 6, 2)); });
    function yan(y) { var u = Math.max(0, Math.min(1, y / H)); return 1.0 - 0.11 * u * u; }
    function kup(q, y, a, alt, ust, R) { var dx = q - a + R, dy = Math.max(alt + R - y, y - ust); return y < alt + R ? Math.min(Math.max(dx, dy), 0) + Math.sqrt(Math.max(dx, 0) * Math.max(dx, 0) + dy * dy * (dy > 0 ? 1 : 0)) - R : Math.max(q - a, y - ust); }
    function f(x, y, z) {
      var q = Math.sqrt(x * x + z * z), a = yan(y), d = kup(q, y, a, 0, 5, 0.52), i, k = 9;
      if (x > 0) { for (i = 0; i < 18; i++) k = Math.min(k, kap(x, y, z * 0.86, yol[i].x, yol[i].y, 0, yol[i + 1].x, yol[i + 1].y, 0, rr[i], rr[i + 1])); d = kay(d, k, 0.2); }
      d = oy(d, y - H, 0.07); return oy(d, -kup(q, y, a - 0.1, 0.13, 5, 0.44), 0.075);
    }
    return (bardakG[h] = yontu(f, function (x, y, z, c) { c.set(0x1b5f76); }, [-1.1, -0.1, -1.1], [1.92, 1.86, 1.1], h));
  }
  function gozTop(Y, m, ev, hal) {
    var g = new THREE.SphereGeometry(1, 28, 26), P = g.attributes.position, b = Y.p.length / 3, i, c = new THREE.Color(); g.rotateX(Math.PI / 2); Y.ekle(g, m, 0xffffff, ev, -0.6);
    for (i = 0; i < P.count; i++) { var x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = Math.sqrt(x * x + y * y); if (z < 0) q = 2; c.set(hal[hal.length - 1][1]); for (var k = 0; k < hal.length; k++) if (q <= hal[k][0]) { c.set(hal[k][1]); if (hal[k][2]) c.lerp(new THREE.Color(hal[k][2]), Math.max(0, Math.min(1, 0.5 - y * 0.9))); break; } Y.c[(b + i) * 3] = c.r; Y.c[(b + i) * 3 + 1] = c.g; Y.c[(b + i) * 3 + 2] = c.b; }
  }
  function M(x, y, z, ry, sx, sy, sz, rx, rz) { var m = new THREE.Matrix4(); m.compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, "YXZ")), new V(sx || 1, sy || 1, sz || 1)); return m; }
  var onb = {};
  function pah(w, h, d, r) {
    var g = new THREE.BufferGeometry(), p = [], n = [], idx = [], a = [w / 2, h / 2, d / 2], i, e, s, t;
    function K(sx, sy, sz, ek) { var q = [sx, sy, sz], j; for (j = 0; j < 3; j++) { p.push(q[j] * (j === ek ? a[j] : a[j] - r)); n.push(j === ek ? q[j] : 0); } }
    for (i = 0; i < 8; i++) for (e = 0; e < 3; e++) K(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, e);
    function v(x, y, z, e) { return ((x > 0 ? 1 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 4 : 0)) * 3 + e; }
    function U(A, B, C) { var x = p, u = [x[B * 3] - x[A * 3], x[B * 3 + 1] - x[A * 3 + 1], x[B * 3 + 2] - x[A * 3 + 2]], w2 = [x[C * 3] - x[A * 3], x[C * 3 + 1] - x[A * 3 + 1], x[C * 3 + 2] - x[A * 3 + 2]], cr = [u[1] * w2[2] - u[2] * w2[1], u[2] * w2[0] - u[0] * w2[2], u[0] * w2[1] - u[1] * w2[0]]; if (cr[0] * (x[A * 3] + x[B * 3] + x[C * 3]) + cr[1] * (x[A * 3 + 1] + x[B * 3 + 1] + x[C * 3 + 1]) + cr[2] * (x[A * 3 + 2] + x[B * 3 + 2] + x[C * 3 + 2]) < 0) idx.push(A, C, B); else idx.push(A, B, C); }
    function D4(A, B, C, E) { U(A, B, C); U(A, C, E); }
    [-1, 1].forEach(function (s) { D4(v(s, -1, -1, 0), v(s, 1, -1, 0), v(s, 1, 1, 0), v(s, -1, 1, 0)); D4(v(-1, s, -1, 1), v(1, s, -1, 1), v(1, s, 1, 1), v(-1, s, 1, 1)); D4(v(-1, -1, s, 2), v(1, -1, s, 2), v(1, 1, s, 2), v(-1, 1, s, 2)); });
    [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) { D4(v(s, t, -1, 0), v(s, t, 1, 0), v(s, t, 1, 1), v(s, t, -1, 1)); D4(v(s, -1, t, 0), v(s, 1, t, 0), v(s, 1, t, 2), v(s, -1, t, 2)); D4(v(-1, s, t, 1), v(1, s, t, 1), v(1, s, t, 2), v(-1, s, t, 2)); }); });
    for (i = 0; i < 8; i++) U(i * 3, i * 3 + 1, i * 3 + 2);
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
  }
  function kutu(w, h, d, r) {
    var k = [w, h, d, r].map(function (x) { return x.toFixed(3); }).join(); if (onb[k]) return onb[k];
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); if (r <= 0.07 || Math.max(w, h, d) < 0.3) return (onb[k] = pah(w, h, d, r * 0.8));
    var s = 5, g = new THREE.BoxGeometry(2, 2, 2, s, s, s), P = g.attributes.position, N = g.attributes.normal, v = new V(), i;
    function es(t, H) { var j = Math.round((t + 1) / 2 * s), ic = H - r; return [-H, -ic - r * 0.45, -ic, ic, ic + r * 0.45, H][j]; }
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
  function cati(w, h, d, yum) {
    var k = "c" + [w, h, d, yum || 0].map(function (x) { return x.toFixed(3); }).join(); if (onb[k]) return onb[k];
    var a = w / 2, b = yum || 0.022, e = yum ? 0.34 : 0.1, N = yum ? 18 : 12, L = [], i, j, p = [], n = [], idx = [], bas = Math.sqrt(1 + e * e) - e;
    function Y(t) { return h * (1 - (Math.sqrt(t * t + e * e) - e) / bas); }
    for (i = 0; i <= N; i++) { var t = 1 - 2 * i / N; L.push([t * (a - b), Y(t) + b]); }
    for (i = 1; i < 5; i++) { var q = Math.PI / 2 + i / 5 * Math.PI; L.push([-(a - b) + Math.cos(q) * b, Y(1) + Math.sin(q) * b]); }
    if (yum) for (i = 0; i <= 8; i++) { t = -1 + 2 * i / 8; L.push([t * (a - b), Y(t) - b]); } else { L.push([-(a - b), -b]); L.push([a - b, -b]); }
    for (i = 1; i < 5; i++) { q = -Math.PI / 2 + i / 5 * Math.PI; L.push([a - b + Math.cos(q) * b, Y(1) + Math.sin(q) * b]); }
    var S = L.length, NN = L.map(function (o, i) { var A = L[(i + S - 1) % S], B = L[(i + 1) % S], x = B[0] - A[0], y = B[1] - A[1], m = Math.hypot(x, y) || 1; return [y / m, -x / m]; });
    var z0 = d / 2, K = [[-z0, 1, 0.98], [-z0 + b * 0.3, 0.3, 0.7], [-z0 + b, 0, 0], [z0 - b, 0, 0], [z0 - b * 0.3, 0.3, -0.7], [z0, 1, -0.98]], ic = Math.min(b, 0.055);
    K.forEach(function (o) { for (i = 0; i <= S; i++) { var g = i % S, x = -NN[g][0], y = -NN[g][1], m = Math.sqrt(1 - o[2] * o[2]); p.push(L[g][0] - x * o[1] * ic, L[g][1] - y * o[1] * ic, o[0]); n.push(x * m, y * m, -o[2]); } });
    for (j = 0; j < 5; j++) for (i = 0; i < S; i++) { var A = j * (S + 1) + i, B = A + S + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); }
    [[0, -1], [5, 1]].forEach(function (o) { var c = p.length / 3; p.push(0, h * 0.32, K[o[0]][0]); n.push(0, 0, o[1]); for (i = 0; i <= S; i++) { var u = (o[0] * (S + 1) + i) * 3; p.push(p[u], p[u + 1], p[u + 2]); n.push(0, 0, o[1]); } for (i = 0; i < S; i++) if (o[1] > 0) idx.push(c, c + 1 + i, c + 2 + i); else idx.push(c, c + 2 + i, c + 1 + i); });
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx); return (onb[k] = g);
  }

  var KAT = [
    { x: 0, z: -2.5, a: 9.2, b: 6.2, y0: -0.6, y: 0.35, f: 1 }, { x: 0, z: -3.6, a: 8.2, b: 5.0, y0: 0.35, y: 1.05, f: 2 }, { x: 0.3, z: -4.6, a: 6.9, b: 3.9, y0: 1.05, y: 1.9, f: 3 },
    { x: 0, z: -5.4, a: 5.2, b: 3.0, y0: 1.9, y: 2.85, f: 4 }, { x: 0, z: -6.0, a: 3.0, b: 2.0, y0: 2.85, y: 3.8, f: 5 }];
  function kenar(k, t, ek) { var w = 1 + 0.028 * Math.sin(t * 3 + k.f * 1.7) + 0.018 * Math.sin(t * 5 + k.f * 4.1); return [k.x + Math.cos(t) * (k.a * w + ek), k.z + Math.sin(t) * (k.b * w + ek)]; }
  function plaka(Y, k) {
    var S = 132, dizi = [[0.03, k.y0], [0, k.y - 0.17], [0, k.y - 0.17], [0.045, k.y - 0.155], [0.085, k.y - 0.1], [0.07, k.y - 0.035], [0.0, k.y - 0.003], [-0.1, k.y]], j, i, p = [], idx = [], col = [], dd = [], kar = new THREE.Color(0xe9eefc), tas = new THREE.Color(0xc2a988), koyu = new THREE.Color(0x9b8468);
    for (j = 0; j < dizi.length; j++) for (i = 0; i <= S; i++) { var q = kenar(k, i / S * Math.PI * 2, dizi[j][0]); p.push(q[0], dizi[j][1], q[1]); var c = j === 0 ? koyu : j === 1 ? tas : kar, dm = j < 2 ? TAS : KAR; col.push(c.r, c.g, c.b); dd.push(dm[0], dm[1], dm[2]); }
    for (j = 0; j < dizi.length - 1; j++) if (j !== 1) for (i = 0; i < S; i++) { var a = j * (S + 1) + i, b = a + S + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    var m0 = p.length / 3; p.push(k.x, k.y, k.z); col.push(kar.r, kar.g, kar.b); dd.push(KAR[0], KAR[1], KAR[2]); var son = (dizi.length - 1) * (S + 1); for (i = 0; i < S; i++) idx.push(m0, son + i + 1, son + i);
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
    var b0 = Y.p.length / 3, N = g.attributes.normal; for (i = 0; i < p.length / 3; i++) { Y.p.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); Y.n.push(N.getX(i), N.getY(i), N.getZ(i)); Y.c.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); Y.e.push(0); Y.h.push(-1); Y.d.push(dd[i * 3], dd[i * 3 + 1], dd[i * 3 + 2]); }
    var ob = [b0, p.length / 3, 0, 0, k.z, Y.i.length, Y.i.length + idx.length]; ob.cok = 1; Y.o.push(ob);
    idx.forEach(function (i) { Y.i.push(b0 + i); });
  }

  var parilti = [], fener = [];
  function pencere(Y, m, x, y, z, w, h, ev, yan, kemer) {
    var ry = yan ? Math.PI / 2 * yan : 0, o = new THREE.Matrix4().multiplyMatrices(m, M(x, y, z, ry));
    Y.ekle(kutu(w + 0.09, h + 0.09, 0.05, 0.015), o, 0xf3ead9, ev);
    Y.ekle(kutu(w, h, 0.05, 0.01), new THREE.Matrix4().multiplyMatrices(o, M(0, 0, 0.012)), 0x24304d, ev, 1);
    Y.ekle(kutu(0.022, h, 0.05, 0.004), new THREE.Matrix4().multiplyMatrices(o, M(0, 0, 0.022)), 0xf3ead9, ev);
    Y.ekle(kutu(w, 0.02, 0.05, 0.004), new THREE.Matrix4().multiplyMatrices(o, M(0, h * 0.14, 0.022)), 0xf3ead9, ev);
    Y.ekle(kutu(w + 0.14, 0.055, 0.11, 0.026), new THREE.Matrix4().multiplyMatrices(o, M(0, -h / 2 - 0.05, 0.04)), 0xf4f7ff, ev);
    var v = new V(0, 0, 0.09).applyMatrix4(o); parilti.push([v.x, v.y, v.z, 0.75 * Math.max(w, h) + 0.25, ev]);
  }
  function ev(Y, o) {
    var w = o.w, d = o.d, h = o.kat * 0.72 + 0.12, m = M(o.x, o.y, o.z, o.ry || 0), k, i, hid = o.ev, n = o.pen || 2;
    function E(g, mm, c, e, a, dk) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, mm), c, hid, e, a, dk); }
    E(kutu(w, h, d, 0.075), M(0, h / 2, 0), o.renk, 0, 0.24, SIVA);
    E(kutu(w + 0.06, 0.2, d + 0.06, 0.04), M(0, 0.08, 0), 0xa39788, 0, 0.2, TAS);
    for (k = 1; k < o.kat; k++) E(kutu(w + 0.05, 0.045, d + 0.05, 0.012), M(0, k * 0.72 + 0.1, 0), 0xf3ead9);
    E(kutu(w + 0.14, 0.07, d + 0.14, 0.02), M(0, h, 0), 0xf3ead9);
    if (o.cumba !== false && o.kat > 1) {
      var cw = w * (n > 2 ? 0.44 : 0.56), ch = (o.kat - 1) * 0.72 - 0.06, cy = 0.8 + ch / 2;
      E(kutu(cw, ch, 0.34, 0.045), M(0, cy, d / 2 + 0.15), o.renk2 || o.renk, 0, 0.12, SIVA); E(kutu(cw + 0.08, 0.06, 0.4, 0.015), M(0, cy - ch / 2, d / 2 + 0.15), 0xf3ead9);
      E(kutu(cw + 0.1, 0.1, 0.44, 0.045), M(0, cy + ch / 2 + 0.03, d / 2 + 0.16), 0xf4f7ff);
      [-0.3, 0.3].forEach(function (s) { E(kutu(0.05, 0.2, 0.2, 0.01), M(cw * s * 1.2, cy - ch / 2 - 0.1, d / 2 + 0.08, 0, 1, 1, 1, -0.5), 0xd9cdb8); });
      for (k = 1; k < o.kat; k++) { pencere(Y, m, -cw * 0.23, k * 0.72 + 0.47, d / 2 + 0.31, cw * 0.32, 0.4, hid); pencere(Y, m, cw * 0.23, k * 0.72 + 0.47, d / 2 + 0.31, cw * 0.32, 0.4, hid); }
      if (n > 2) for (k = 1; k < o.kat; k++) [-1, 1].forEach(function (s) { pencere(Y, m, s * (w / 2 - 0.22), k * 0.72 + 0.47, d / 2, 0.2, 0.4, hid); });
    } else for (k = 1; k < o.kat; k++) for (i = 0; i < n; i++) pencere(Y, m, (i - (n - 1) / 2) * (w / n), k * 0.72 + 0.47, d / 2, 0.26, 0.4, hid);
    for (k = 0; k < o.kat; k++) [-1, 1].forEach(function (s) { if (R() < 0.7) pencere(Y, m, s * w / 2, k * 0.72 + 0.47, (R() - 0.5) * d * 0.4, 0.24, 0.36, hid, s); });
    if (!o.dukkan) {
      E(kutu(0.42, 0.6, 0.05, 0.03), M(-w * 0.22, 0.37, d / 2), 0xf3ead9); E(kutu(0.33, 0.53, 0.07, 0.03), M(-w * 0.22, 0.35, d / 2 + 0.008), o.kapi || 0x6b2f3a, 0, 0, [2, 2.4, 0.7]); E(kure(1, 10), M(-w * 0.22 + 0.11, 0.33, d / 2 + 0.055, 0, 0.018, 0.018, 0.018), 0xf2c35b, -0.8); E(kutu(0.42, 0.07, 0.16, 0.03), M(-w * 0.22, 0.68, d / 2 + 0.05), 0xf4f7ff); E(kutu(0.46, 0.08, 0.24, 0.02), M(-w * 0.22, 0.04, d / 2 + 0.12), 0xd9d2c6);
      pencere(Y, m, w * 0.24, 0.42, d / 2, 0.28, 0.34, hid);
    }
    if (o.ustu === "sivri") {
      E(cati(w + 0.26, 0.5, d + 0.3), M(0, h + 0.03, 0), 0xb4583f, 0, 0, [2, 1.5, 0.7]);
      E(cati(w + 0.24, 0.5, d + 0.2, 0.07), M(0, h + 0.13, 0), 0xf1f5ff);
    } else E(kutu(w + 0.1, 0.23, d + 0.1, 0.112), M(0, h + 0.1, 0), 0xf4f7ff);
    var bx = w * (0.18 + R() * 0.14) * (R() < 0.5 ? -1 : 1);
    E(kutu(0.18, 0.42, 0.18, 0.025), M(bx, h + 0.3, -d * 0.2), 0xb06a52, 0, 0, [1, 1.5, 0.9]); E(kutu(0.25, 0.12, 0.25, 0.055), M(bx, h + 0.545, -d * 0.2), 0xf4f7ff);
    return { h: h, m: m, E: E };
  }
  function lamba(Y, x, y, z, hid, boy) {
    var h = boy || 1.05; Y.ekle(sil(0.035, 0.022, h, 8), M(x, y + h / 2, z), 0x2c3346, hid); Y.ekle(sil(0.075, 0.05, 0.1, 10), M(x, y + 0.05, z), 0x2c3346, hid);
    Y.ekle(sil(0.062, 0.095, 0.17, 14), M(x, y + h + 0.08, z), 0x3a4a70, hid, 1.5); Y.ekle(sil(0.105, 0.105, 0.025, 14), M(x, y + h + 0.172, z), 0x2c3346, hid); Y.ekle(kure(1, 14), M(x, y + h + 0.18, z, 0, 0.125, 0.07, 0.125), 0xf4f7ff, hid); fener.push([x, y + h + 0.08, z, 1.5, hid]);
  }
  var camG = null;
  function cam(Y, x, y, z, s, hid) {
    if (!camG) camG = [torna([[0.0, -0.02], [0.3, 0.0], [0.405, 0.035], [0.41, 0.07], [0.3, 0.2], [0.17, 0.36], [0.06, 0.48], [0, 0.5]], 18), torna([[0.33, 0.14], [0.335, 0.175], [0.26, 0.27], [0.15, 0.41], [0.06, 0.5], [0, 0.525]], 18)];
    Y.ekle(sil(0.06, 0.045, 0.3, 10), M(x, y + 0.12 * s, z, 0, s, s, s), 0x6b4a34, hid);
    for (var i = 0; i < 3; i++) { var q = 1 - i * 0.22, yy = y + (0.2 + i * 0.27) * s; Y.ekle(camG[0], M(x, yy, z, i, q * s, s * (1 - i * 0.05), q * s), 0x34775f, hid, 0, 0.4, [4, 2.2, 0.7]); Y.ekle(camG[1], M(x, yy + 0.012 * s, z, i, q * s, s * (1 - i * 0.05), q * s), 0xf1f5ff, hid); }
  }
  function maketAgac(Y, x, y, z, s, renk, hid) { Y.ekle(sil(0.03, 0.022, 0.5 * s, 6), M(x, y + 0.25 * s, z), 0x8a6848, hid); [[0, 0.62, 0, 0.26], [0.14, 0.5, 0.06, 0.18], [-0.13, 0.52, -0.05, 0.19], [0.03, 0.49, 0.13, 0.15]].forEach(function (q) { Y.ekle(kure(1, 16), M(x + q[0] * s, y + q[1] * s, z + q[2] * s, 0, q[3] * s, q[3] * s, q[3] * s), renk, hid, 0, 0.25, [0, 1.6, 0.9]); }); Y.ekle(kure(1, 16), M(x, y + 0.745 * s, z, 0, 0.215 * s, 0.14 * s, 0.215 * s), 0xf4f7ff, hid); }
  function merdiven(Y, x, z, ry, y0, y1, w) { var n = Math.round((y1 - y0) / 0.115), i; for (i = 0; i < n; i++) { var yy = y0 + (i + 1) * (y1 - y0) / n, zz = -i * 0.15; Y.ekle(kutu(w, yy - y0 + 0.1, 0.16, 0.015), new THREE.Matrix4().multiplyMatrices(M(x, 0, z, ry), M(0, (yy + y0 - 0.1) / 2, zz)), i % 2 ? 0xe8edf9 : 0xd9dfee, -1, 0, 0, KAR); } }
  function meyve(Y, t, x, y, z, r, hid) {
    var C = { karpuz: 0x4c9b52, nar: 0xc23b4b, uzum: 0xb9d67a, cilek: 0xe34a55, nektarin: 0xf29b57, yaban: 0x5a6bc4, kiraz: 0xb52545 }[t];
    Y.ekle(kure(1, 20), M(x, y, z, 0, r, r * (t === "karpuz" ? 0.94 : 1), r), C, hid, -0.8, 0.2);
    if (t === "karpuz") for (var i = 0; i < 6; i++) Y.ekle(new THREE.TorusGeometry(1.0, 0.03, 6, 30), M(x, y, z, i * Math.PI / 6, r, r * 0.94, r), 0x2c6a39, hid);
    else { Y.ekle(sil(0.02, 0.014, 0.16, 5), M(x, y + r + 0.04, z, 0, 1, 1, 1, 0, 0.3), 0x6b4a34, hid); if (t === "cilek" || t === "nar") Y.ekle(new THREE.ConeGeometry(r * 0.42, r * 0.28, 5), M(x, y + r * 0.92, z), t === "nar" ? 0xd9604f : 0x5fae58, hid); }
  }

  function mahalle() {
    var Y = new Yigin(), S = [], e, i;
    KAT.forEach(function (k) { plaka(Y, k); });
    for (i = 0; i < 34; i++) { var t = 0.32 + i / 33 * (Math.PI - 0.64), q = kenar(KAT[0], t, -0.12); if (i % 3 === 0) { Y.ekle(sil(0.055, 0.06, 0.24, 14), M(q[0], 0.45, q[1]), 0x343b52, -1); Y.ekle(kure(1, 12), M(q[0], 0.575, q[1], 0, 0.08, 0.05, 0.08), 0xf4f7ff, -1); } }

    e = ev(Y, { x: -5.0, y: 0.35, z: 1.25, w: 1.9, d: 1.35, kat: 2, renk: 0xe8857a, renk2: 0xf09c8d, ev: 0, dukkan: true, pen: 3, ry: 0.28 });
    (function () {
      var E = e.E, d = 1.35 / 2; E(kutu(1.5, 0.52, 0.06, 0.01), M(0, 0.36, d + 0.0), 0x24304d, 1); [-0.75, 0, 0.75].forEach(function (x) { E(kutu(0.06, 0.6, 0.09, 0.01), M(x, 0.36, d + 0.02), 0xf3ead9); });
      for (var k = 0; k < 8; k++) E(kutu(0.235, 0.035, 0.52, 0.012), M(-0.825 + k * 0.236, 0.72, d + 0.26, 0, 1, 1, 1, 0.42), k % 2 ? 0xfff6ec : 0xd9485f, 0, 0, DOKUMA);
      [[-0.5, 0xe34a55], [0.05, 0xf29b57], [0.55, 0x5a6bc4]].forEach(function (q) { E(kutu(0.46, 0.2, 0.3, 0.015), M(q[0], 0.14, d + 0.36, 0, 1, 1, 1, 0.25), 0xb98d5c); for (var j = 0; j < 9; j++) E(kure(1, 12), M(q[0] - 0.15 + (j % 3) * 0.15, 0.27, d + 0.27 + Math.floor(j / 3) * 0.08, 0, 0.07, 0.07, 0.07), q[1], -0.6); });
      var y = e.h + 0.2, w = new V(0, y, 0).applyMatrix4(e.m);
      E(torna([[0, 0], [0.36, 0], [0.4, 0.05], [0.62, 0.2], [0.82, 0.5], [0.88, 0.72], [0.82, 0.72], [0.74, 0.5], [0.5, 0.24], [0, 0.14]], 36), M(0, y, 0), 0xfff3e2, 0, 0.15);
      [["karpuz", -0.22, 0.92, 0.05, 0.47], ["nar", 0.42, 0.78, 0.22, 0.27], ["nektarin", 0.34, 0.76, -0.32, 0.25], ["cilek", 0.16, 1.2, 0.2, 0.2], ["yaban", 0.1, 0.72, 0.56, 0.15], ["kiraz", -0.5, 0.74, 0.45, 0.16], ["uzum", 0.62, 0.98, 0.0, 0.15]].forEach(function (q) { meyve(Y, q[0], w.x + q[1], w.y + q[2], w.z + q[3], q[4], 0); });
      S.push({ x: w.x, y: 1.6, z: w.z, ust: w.y + 1.7, isik: [w.x + 0.25, 1.15, w.z + 1.25] });
    })();
    lamba(Y, -3.55, 0.35, 2.25, 0);

    e = ev(Y, { x: 5.0, y: 0.35, z: 1.2, w: 1.95, d: 1.35, kat: 2, renk: 0x7f9fcf, renk2: 0x93b1dc, ev: 1, dukkan: true, pen: 3, ry: -0.3 });
    (function () {
      var E = e.E, d = 1.35 / 2, k; E(kutu(1.1, 0.5, 0.06, 0.01), M(0.3, 0.38, d), 0x24304d, 1); [-0.25, 0.3, 0.85].forEach(function (x) { E(kutu(0.05, 0.6, 0.09, 0.01), M(x, 0.38, d + 0.02), 0xf3ead9); }); E(kutu(0.36, 0.56, 0.07, 0.02), M(-0.58, 0.36, d), 0x33507f);
      for (k = 0; k < 8; k++) E(kutu(0.24, 0.035, 0.5, 0.012), M(-0.845 + k * 0.241, 0.72, d + 0.25, 0, 1, 1, 1, 0.42), k % 2 ? 0xfff6ec : 0x33507f, 0, 0, DOKUMA);
      var y = e.h + 0.2; Y.ham(bardak(), new THREE.Matrix4().multiplyMatrices(e.m, M(-0.12, y + 0.05, 0, -0.35, 0.62, 0.62, 0.62)), 1, -0.6); E(torna([[0, 0], [0.42, 0], [0.8, 0.07], [0.84, 0.11], [0.78, 0.11], [0.5, 0.05], [0, 0.05]], 40), M(-0.12, y, 0), 0x1b5f76, -0.6); E(sil(0.5, 0.5, 0.03, 30), M(-0.12, y + 0.95, 0), 0x3a1f14);
      var w = new V(0, y, 0).applyMatrix4(e.m);
      [[-0.9, 1.35], [0.25, 1.55]].forEach(function (q) { E(sil(0.2, 0.2, 0.03, 16), M(q[0], 0.36, q[1]), 0xfff6ec); E(sil(0.02, 0.02, 0.34, 6), M(q[0], 0.18, q[1]), 0x2c3346); [-0.3, 0.3].forEach(function (s) { E(sil(0.1, 0.1, 0.03, 12), M(q[0] + s, 0.22, q[1]), 0xd9485f); E(sil(0.015, 0.015, 0.2, 5), M(q[0] + s, 0.1, q[1]), 0x2c3346); }); E(sil(0.045, 0.045, 0.075, 14), M(q[0] + 0.05, 0.41, q[1]), 0x1b5f76); E(new THREE.TorusGeometry(0.026, 0.009, 6, 12), M(q[0] + 0.1, 0.41, q[1]), 0x1b5f76); });
      S.push({ x: w.x, y: 1.6, z: w.z, ust: w.y + 1.5, isik: [w.x - 0.25, 1.15, w.z + 1.25], buhar: [w.x, w.y + 1.0, w.z] });
    })();
    lamba(Y, 3.5, 0.35, 2.3, 1);

    (function () {
      var x0 = 0, z0 = 2.0, y = 0.35, k = 0.3, a, b; Y.ekle(kutu(2.75, 0.18, 2.75, 0.06), M(x0, y + 0.03, z0, 0.16), 0x8d673e, 2);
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
      var x = 0.1, z = -5.6, y = 3.8; var k; Y.ekle(sil(0.86, 0.77, 2.3, 48), M(x, y + 1.15, z), 0xdcbd96, 6, 0, 0.25, [1.5, 0.8, 1.1]); Y.ekle(new THREE.TorusGeometry(0.8, 0.035, 8, 48), M(x, y + 1.42, z, 0, 1, 1, 1, Math.PI / 2), 0xf3ead9, 6); Y.ekle(torna([[0.98, 0], [0.99, 0.05], [0.93, 0.13], [0.84, 0.17]], 40), M(x, y - 0.01, z), 0xf4f7ff, 6);
      Y.ekle(sil(0.9, 0.9, 0.1, 40), M(x, y + 2.34, z), 0xf3ead9, 6); Y.ekle(sil(0.7, 0.7, 0.62, 40), M(x, y + 2.7, z), 0xe6c9a3, 6, 0, 0, [1.5, 0.8, 0.9]);
      for (k = 0; k < 10; k++) { var a = k / 10 * Math.PI * 2, m = M(x + Math.sin(a) * 0.69, y + 2.68, z + Math.cos(a) * 0.69, a); Y.ekle(kutu(0.2, 0.4, 0.05, 0.01), m, 0x24304d, 6, 1); if (k < 3 || k > 7) parilti.push([x + Math.sin(a) * 0.78, y + 2.68, z + Math.cos(a) * 0.78, 0.6, 6]); var b = a + 0.31; Y.ekle(sil(0.02, 0.02, 0.22, 5), M(x + Math.sin(b) * 0.86, y + 2.48, z + Math.cos(b) * 0.86), 0x2c3346, 6); }
      Y.ekle(new THREE.TorusGeometry(0.86, 0.018, 5, 30), M(x, y + 2.59, z, 0, 1, 1, 1, Math.PI / 2), 0x2c3346, 6);
      Y.ekle(torna([[0, 0], [0.86, 0], [0.91, 0.03], [0.88, 0.07], [0.42, 0.72], [0.05, 1.26], [0, 1.27]], 44), M(x, y + 2.98, z), 0x5f7096, 6); Y.ekle(torna([[0.79, 0.0], [0.835, 0.03], [0.81, 0.1], [0.43, 0.63], [0.1, 1.1], [0, 1.15]], 44), M(x, y + 3.11, z), 0xf1f5ff, 6); Y.ekle(sil(0.02, 0.012, 0.5, 6), M(x, y + 4.4, z), 0xf2c35b, 6); Y.ekle(kure(1, 8), M(x, y + 4.62, z, 0, 0.07, 0.07, 0.07), 0xf2c35b, 6, 0.6);
      for (k = 0; k < 7; k++) { var c = (k - 3) * 0.5, mk = M(x + Math.sin(c) * 0.77, y + 1.72, z + Math.cos(c) * 0.77, c); Y.ekle(kutu(0.22, 0.36, 0.05, 0.02), mk, 0xf3ead9, 6); Y.ekle(sil(0.11, 0.11, 0.05, 16), new THREE.Matrix4().multiplyMatrices(mk, M(0, 0.18, 0, 0, 1, 1, 1, Math.PI / 2)), 0xf3ead9, 6); Y.ekle(kutu(0.15, 0.34, 0.06, 0.02), new THREE.Matrix4().multiplyMatrices(mk, M(0, 0, 0.012)), 0x24304d, 6, 1); Y.ekle(sil(0.075, 0.075, 0.06, 16), new THREE.Matrix4().multiplyMatrices(mk, M(0, 0.17, 0.012, 0, 1, 1, 1, Math.PI / 2)), 0x24304d, 6, 1); if (k % 2) parilti.push([x + Math.sin(c) * 0.86, y + 1.76, z + Math.cos(c) * 0.86, 0.5, 6]); }
      [-0.42, 0.42].forEach(function (c) { pencere(Y, M(x, y, z, c), 0, 0.98, 0.815, 0.12, 0.24, 6); });
      Y.ekle(kutu(0.36, 0.56, 0.12, 0.05), M(x, y + 0.3, z + 0.83), 0x6b4a34, 6); Y.ekle(kutu(0.48, 0.08, 0.16, 0.03), M(x, y + 0.61, z + 0.86), 0xf4f7ff, 6);
      for (k = 0; k < 28; k++) { var t = k / 28 * 6.283; Y.ekle(kutu(0.07, 0.09, 0.09, 0.02), M(x + Math.sin(t) * 0.83, y + 2.25, z + Math.cos(t) * 0.83, t), 0xf3ead9, 6); }
      S.push({ x: x, y: 5.6, z: z, ust: 8.6, isik: [x, 5.4, z + 2.0], tepe: [x, y + 4.62, z] });
    })();

    (function () {
      var x = -4.6, z = 6.6, i; var kaya = [0, 1, 2].map(function (q) { var g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position; for (var j = 0; j < P.count; j++) { var X = P.getX(j), Yy = P.getY(j), Z = P.getZ(j), b = 1 + 0.13 * Math.sin(X * 2.7 + q * 2) * Math.cos(Z * 2.3 + q) + 0.09 * Math.sin(Yy * 4 + X * 3 + q * 5); P.setXYZ(j, X * b, Yy * b, Z * b); } g.deleteAttribute("uv"); g.computeVertexNormals(); var N = g.attributes.normal, H = {}, j2, kk; for (j = 0; j < P.count; j++) { kk = [P.getX(j), P.getY(j), P.getZ(j)].map(function (t) { return t.toFixed(3); }).join(); (H[kk] = H[kk] || [0, 0, 0, []]); H[kk][0] += N.getX(j); H[kk][1] += N.getY(j); H[kk][2] += N.getZ(j); H[kk][3].push(j); } for (kk in H) { var L = Math.hypot(H[kk][0], H[kk][1], H[kk][2]) || 1; for (j2 = 0; j2 < H[kk][3].length; j2++) N.setXYZ(H[kk][3][j2], H[kk][0] / L, H[kk][1] / L, H[kk][2] / L); } return g; });
      for (i = 0; i < 10; i++) { var a = i / 10 * 6.283, bo = 0.44 + R() * 0.2; Y.ekle(kaya[i % 3], M(x + Math.cos(a) * 0.86, -0.1, z + Math.sin(a) * 0.76, R() * 6, bo, bo * 0.82, bo), 0x8d879c, 7, 0, 0.3, [0, 0.42, 0.9]); }
      Y.ekle(sil(1.05, 0.99, 0.42, 40), M(x, 0.17, z), 0xcfc4b3, 7, 0, 0.2, TAS); Y.ekle(torna([[1.0, 0], [1.02, 0.035], [0.97, 0.085], [0.8, 0.1], [0, 0.1]], 40), M(x, 0.37, z), 0xf4f7ff, 7);
      var w = kutu(1.1, 0.62, 0.85, 0.02); Y.ekle(w, M(x + 0.05, 0.72, z, 0.2), 0xfaf1e2, 7, 0, 0.2); Y.ekle(cati(1.3, 0.34, 1.08), M(x + 0.05, 1.03, z, 0.2), 0xb4583f, 7); Y.ekle(cati(1.29, 0.35, 0.98, 0.06), M(x + 0.05, 1.1, z, 0.2), 0xf1f5ff, 7);
      var m = M(x + 0.05, 0.72, z, 0.2); [-0.33, 0, 0.33].forEach(function (q) { pencere(Y, m, q, 0, 0.42, 0.16, 0.3, 7); });
      var tx = x - 0.32, tz = z - 0.2; Y.ekle(sil(0.33, 0.29, 1.9, 26), M(tx, 1.35, tz), 0xfaf1e2, 7, 0, 0.2, [0, 0.7, 0.28]); Y.ekle(sil(0.4, 0.4, 0.07, 26), M(tx, 2.32, tz), 0xf3ead9, 7); Y.ekle(sil(0.24, 0.24, 0.4, 20), M(tx, 2.55, tz), 0x24304d, 7, 1.6); for (i = 0; i < 8; i++) { var b = i / 8 * 6.283; Y.ekle(sil(0.018, 0.018, 0.42, 4), M(tx + Math.cos(b) * 0.27, 2.55, tz + Math.sin(b) * 0.27), 0xf3ead9, 7); }
      Y.ekle(sil(0.36, 0.32, 0.06, 26), M(tx, 2.78, tz), 0xf3ead9, 7); Y.ekle(torna([[0.33, 0], [0.3, 0.14], [0.16, 0.34], [0.05, 0.48], [0.03, 0.8], [0, 0.82]], 26), M(tx, 2.8, tz), 0x6d7fa8, 7); Y.ekle(torna([[0.26, 0.16], [0.17, 0.35], [0.06, 0.5], [0, 0.52]], 26), M(tx, 2.83, tz), 0xf4f7ff, 7);
      fener.push([tx, 2.55, tz, 3.0, 7]); S.push({ x: x, y: 1.6, z: z, ust: 4.1, isik: [tx + 0.4, 2.7, tz + 0.9], fener: [tx, 2.55, tz] });
    })();

    [[-6.0, 1.05, -2.2, 1.25, 1.1, 2, 0xd98fa8, 3, 0.45, "sivri"], [6.05, 1.05, -2.2, 1.3, 1.1, 2, 0xf0a868, 4, -0.45, "sivri"], [1.75, 1.05, 0.05, 1.15, 0.95, 2, 0xf7e3bf, 4, -0.05], [-0.95, 1.05, 0.1, 1.05, 0.9, 1, 0xc98a6b, 3, 0.04, "sivri"],
     [-3.55, 1.9, -2.5, 1.2, 1.05, 3, 0x86a9d6, 5, 0.2, "sivri"], [1.55, 1.9, -1.95, 1.3, 1.05, 3, 0xe0776f, 8, -0.06], [3.35, 1.9, -2.45, 1.35, 1.1, 2, 0x7fbfa6, 5, -0.24, "sivri"], [5.0, 1.9, -3.5, 1.1, 1.0, 2, 0xf2c25e, 4, -0.4, "sivri"], [-5.1, 1.9, -3.9, 1.1, 1.0, 2, 0xb59ad8, 3, 0.4],
     [-1.75, 2.85, -3.7, 1.5, 1.0, 2, 0xf09c8d, 9, 0.1], [1.75, 2.85, -3.75, 1.25, 1.0, 2, 0xd9c089, 6, -0.12, "sivri"], [-3.5, 2.85, -4.9, 1.05, 0.95, 2, 0x8fbf86, 6, 0.3], [3.5, 2.85, -4.9, 1.1, 0.95, 2, 0xd98fa8, 6, -0.3]].forEach(function (q) {
      var e = ev(Y, { x: q[0], y: q[1], z: q[2], w: q[3], d: q[4], kat: q[5], renk: q[6], ev: q[7], ry: q[8], ustu: q[9], cumba: q[5] > 2 || R() < 0.5 }), E = e.E, h = e.h, k; if (q[7] < 8) return;
      if (q[7] === 8) { E(kutu(1.36, 0.62, 0.12, 0.05), M(0, h + 0.62, 0.4), 0x2c2550); E(kutu(1.46, 0.08, 0.2, 0.03), M(0, h + 0.95, 0.4), 0xf4f7ff); [-0.5, 0.5].forEach(function (x) { E(kutu(0.06, 0.4, 0.06, 0.01), M(x, h + 0.2, 0.38), 0x2c3346); }); S[8] = { x: q[0], y: 3.2, z: q[2], ust: q[1] + h + 1.0, isik: [q[0], 3.1, q[2] + 1.15], tabela: new THREE.Matrix4().multiplyMatrices(e.m, M(0, h + 0.62, 0.475)) }; return; }
      E(kutu(1.5, 0.66, 0.1, 0.04), M(0, h + 0.66, 0.1), 0x355f52); E(kutu(1.6, 0.07, 0.14, 0.025), M(0, h + 0.33, 0.1), 0xb98d5c); E(kutu(1.6, 0.07, 0.16, 0.025), M(0, h + 1.0, 0.1), 0xf4f7ff); [-0.55, 0.55].forEach(function (x) { E(kutu(0.06, 0.34, 0.06, 0.01), M(x, h + 0.16, 0.08), 0xb98d5c); });
      function U(a, b, r, c) { var A = new V(a[0], a[1], a[2]), B = new V(b[0], b[1], b[2]), d = B.clone().sub(A), m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()), new V(1, 1, 1)); E(sil(r, r, d.length(), 8), m, c); E(kure(1, 8), M(b[0], b[1], b[2], 0, r, r, r), c); }
      var K = 0xfbfdf6, x0 = 0.5, y0 = h + 0.235, z0 = 0.5; E(kure(1, 22), M(x0, y0 + 0.56, z0, 0, 0.145, 0.145, 0.12), K, 0, 0, YOK); U([x0, y0, z0], [x0, y0 + 0.43, z0], 0.026, K); U([x0, y0, z0], [x0 - 0.1, y0 + 0.0, z0 + 0.19], 0.026, K); U([x0 - 0.1, y0 + 0.0, z0 + 0.19], [x0 - 0.13, y0 - 0.25, z0 + 0.22], 0.026, K); U([x0, y0, z0], [x0 + 0.1, y0 + 0.0, z0 + 0.19], 0.026, K); U([x0 + 0.1, y0 + 0.0, z0 + 0.19], [x0 + 0.15, y0 - 0.23, z0 + 0.24], 0.026, K);
      U([x0, y0 + 0.31, z0], [x0 - 0.15, y0 + 0.17, z0 + 0.08], 0.024, K); U([x0 - 0.15, y0 + 0.17, z0 + 0.08], [x0 - 0.2, y0 + 0.31, z0 + 0.15], 0.024, K); U([x0, y0 + 0.31, z0], [x0 + 0.17, y0 + 0.4, z0 + 0.02], 0.024, K); U([x0 + 0.17, y0 + 0.4, z0 + 0.02], [x0 + 0.25, y0 + 0.58, z0 + 0.03], 0.024, K);
      E(torna([[0, 0], [0.032, 0.004], [0.04, 0.035], [0.03, 0.07], [0.042, 0.11], [0.035, 0.108], [0, 0.09]], 18), M(x0 - 0.21, y0 + 0.32, z0 + 0.16), 0xc8472f, -0.8); E(sil(0.055, 0.06, 0.012, 18), M(x0 - 0.21, y0 + 0.315, z0 + 0.16), 0xfffaf2, -0.5); [-0.05, 0.05].forEach(function (x) { E(kure(1, 12), M(x0 + x, y0 + 0.585, z0 + 0.112, 0, 0.018, 0.018, 0.012), 0x23303a); }); E(new THREE.TorusGeometry(0.055, 0.0095, 6, 16, Math.PI * 0.7), M(x0, y0 + 0.55, z0 + 0.115, 0, 1, 0.75, 1, 0, Math.PI * 1.15), 0x23303a);
      S[9] = { x: q[0], y: 4.0, z: q[2], ust: q[1] + h + 1.0, isik: [q[0], 4.0, q[2] + 1.15], tahta: new THREE.Matrix4().multiplyMatrices(e.m, M(-0.17, h + 0.67, 0.155)), adam: new V(x0 - 0.21, y0 + 0.4, z0 + 0.15).applyMatrix4(e.m).toArray() };
    });

    merdiven(Y, -2.35, 1.5, 0, 0.35, 1.05, 0.85); merdiven(Y, 2.75, 1.45, 0, 0.35, 1.05, 0.7); merdiven(Y, 0.4, -0.45, 0, 1.05, 1.9, 0.7); merdiven(Y, 0.1, -2.15, 0, 1.9, 2.85, 0.75); merdiven(Y, 0.1, -3.85, 0, 2.85, 3.8, 0.85);
    lamba(Y, 0.75, 2.85, -3.35, 6); lamba(Y, -0.6, 3.8, -4.45, 6);
    [[-7.3, 0.35, 0.1, 1.1, 0], [-6.9, 0.35, 0.9, 0.8, 0], [7.2, 0.35, 0.2, 1.1, 1], [6.9, 0.35, 1.1, 0.75, 1], [-2.4, 1.9, -3.1, 0.8, 5], [-7.0, 1.05, -3.6, 1.1, 3], [7.1, 1.05, -3.7, 1.0, 4], [2.5, 2.85, -5.0, 0.8, 6], [-2.4, 2.85, -5.4, 0.9, 6], [4.6, 1.9, -5.0, 0.9, 4], [-4.7, 1.9, -5.2, 0.9, 3], [1.5, 3.8, -6.2, 0.75, 6], [-1.4, 3.8, -6.4, 0.85, 6]].forEach(function (q) { cam(Y, q[0], q[1], q[2], q[3], q[4]); });
    [[-2.9, 0.35, 2.75, 0.95, 0xf3a9c4, 0], [3.0, 0.35, 2.75, 0.9, 0xf3a9c4, 1], [-5.1, 1.05, 0.75, 0.8, 0xd9b7e8, 3], [5.15, 1.05, 0.6, 0.85, 0xd9b7e8, 4], [2.5, 1.9, -1.2, 0.8, 0xf3a9c4, 5]].forEach(function (q) { maketAgac(Y, q[0], q[1], q[2], q[3], q[4], q[5]); });
    [[1.05, 0.35, 3.35, -0.1, 2], [-1.35, 0.35, 3.3, 0.2, 2]].forEach(function (q) { var m = M(q[0], q[1], q[2], q[3]); function B(g, a, c) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, a), c, q[4]); } [-0.28, 0.28].forEach(function (x) { B(kutu(0.04, 0.2, 0.22, 0.01), M(x, 0.1, 0), 0x2c3346); }); B(kutu(0.74, 0.04, 0.24, 0.012), M(0, 0.21, 0), 0xb98d5c); B(kutu(0.74, 0.16, 0.03, 0.01), M(0, 0.36, -0.12, 0, 1, 1, 1, -0.15), 0xb98d5c); B(kutu(0.7, 0.05, 0.2, 0.024), M(0, 0.25, 0), 0xf4f7ff); });
    (function () { var m = M(3.9, 0.02, 6.4, -0.55); function B(g, a, c) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, a), c, 1, 0, 0.1); } var g = new THREE.SphereGeometry(1, 20, 10, 0, 6.283, Math.PI / 2, Math.PI / 2); B(g, M(0, 0.24, 0, 0, 0.95, 0.36, 0.36), 0xd9485f); B(new THREE.TorusGeometry(1, 0.05, 6, 30), M(0, 0.24, 0, 0, 0.95, 0.36, 1, Math.PI / 2), 0xfffaf2); [-0.35, 0.25].forEach(function (x) { B(kutu(0.14, 0.03, 0.6, 0.01), M(x, 0.2, 0), 0xb98d5c); }); B(kutu(0.5, 0.06, 0.3, 0.028), M(-0.05, 0.25, 0), 0xf4f7ff); })();
    return { geo: Y.geo(S), S: S };
  }

  function parca(f) { var Y = new Yigin(); f(function (g, m, c, e, a) { Y.ekle(g, m, c, -3, e, a); }); return Y.geo(); }
  var kediG = null, KT = 0xf2a35c, KK = 0xc9702f, KB = 0xfff4e4;
  function kedi() {
    if (kediG) return kediG; var P = 0xf2a0aa, S = 0x1d1724, k = {}, Y;
    function gf(x, y, z) {
      var a = Math.abs(x), d = kap(x, y, z, 0, 0.205, -0.055, 0, 0.44, 0.035, 0.21, 0.128); d = kay(d, elip(x, y, z, 0, 0.35, 0.095, 0.125, 0.16, 0.1), 0.09); d = kay(d, elip(a, y, z, 0.142, 0.148, 0.005, 0.098, 0.142, 0.165), 0.06);
      d = kay(d, kap(a, y, z, 0.165, 0.044, 0.03, 0.172, 0.04, 0.15, 0.05, 0.047), 0.03); d = kay(d, kap(a, y, z, 0.076, 0.33, 0.1, 0.066, 0.07, 0.175, 0.066, 0.047), 0.05); d = kay(d, elip(a, y, z, 0.066, 0.04, 0.2, 0.054, 0.041, 0.064), 0.03);
      [-0.018, 0.018].forEach(function (o) { d = oy(d, -kap(a, y, z, 0.066 + o, 0.055, 0.262, 0.066 + o, 0.02, 0.268, 0.0055, 0.0055), 0.012); }); return oy(d, -y, 0.012);
    }
    k.govde = (Y = new Yigin(), Y.ham(yontu(gf, function (x, y, z, c) {
      c.set(KT); var a = Math.abs(x), se = Math.sin(y * 44 + a * 10 + Math.sin(z * 12) * 0.8); kar(c, KK, gec(0.25, 0.75, se) * gec(0.05, -0.04, z - a * 0.12) * 0.7); kar(c, KB, gec(1.2, 0.75, Math.sqrt(x * x / 0.0135 + Math.pow(y - 0.34, 2) / 0.04)) * gec(0.06, 0.13, z)); kar(c, KB, gec(0.11, 0.07, y) * gec(0.02, 0.09, z)); c.multiplyScalar(0.8 + 0.2 * gec(0, 0.2, y));
    }, [-0.29, -0.03, -0.31], [0.29, 0.6, 0.3], 0.0185), M(0, 0, 0), -3), Y.geo());
    function bf(x, y, z) {
      var a = Math.abs(x), d = elip(x, y, z, 0, 0.024, -0.005, 0.212, 0.18, 0.17); d = kay(d, elip(a, y, z, 0.108, -0.055, 0.04, 0.112, 0.088, 0.105), 0.08); d = kay(d, elip(a, y, z, 0.028, -0.072, 0.15, 0.038, 0.029, 0.03), 0.04); d = kay(d, elip(x, y, z, 0, -0.106, 0.12, 0.044, 0.028, 0.038), 0.035); d = kay(d, elip(x, y, z, 0, -0.02, 0.148, 0.032, 0.03, 0.03), 0.05);
      d = oy(d, -elip(a, y, z, 0.091, -0.012, 0.176, 0.046, 0.048, 0.03), 0.03);
      var ku = kap(a, y, (z + 0.012) * 1.75, 0.122, 0.105, 0, 0.17, 0.222, 0, 0.09, 0.03) * 0.74; return kay(d, ku, 0.04);
    }
    k.bas = (Y = new Yigin(), Y.ham(yontu(bf, function (x, y, z, c) {
      c.set(KT); var a = Math.abs(x); kar(c, KB, gec(1.2, 0.8, Math.sqrt(Math.pow((a - 0.026) / 0.056, 2) + Math.pow((y + 0.08) / 0.046, 2))) * gec(0.08, 0.12, z)); kar(c, KB, gec(-0.085, -0.12, y) * gec(0.0, 0.08, z)); kar(c, KB, gec(0.024, 0.006, a - Math.max(0, 0.05 - y) * 0.12) * gec(0.075, 0.02, y) * gec(0.1, 0.13, z)); kar(c, 0xffdcae, gec(1.5, 0.95, Math.sqrt(Math.pow((a - 0.09) / 0.053, 2) + Math.pow((y + 0.006) / 0.058, 2))) * gec(0.08, 0.12, z) * 0.75);
      kar(c, KK, gec(0.2, 0.85, Math.cos(x * 82)) * gec(0.085, 0.11, y) * gec(0.09, 0.065, a) * gec(0.02, 0.07, z) * 0.85); kar(c, KK, gec(0.3, 0.85, Math.sin(y * 82 + 1.6)) * gec(0.135, 0.17, a) * gec(-0.11, -0.085, y) * gec(0.045, 0.015, y) * 0.75); kar(c, 0xf4a08c, gec(0.05, 0.012, Math.sqrt(Math.pow(a - 0.138, 2) + Math.pow((y + 0.072) * 1.35, 2))) * gec(0.06, 0.1, z) * 0.75);
      kar(c, KK, gec(0.215, 0.245, y) * 0.5);
    }, [-0.25, -0.18, -0.2], [0.25, 0.29, 0.22], 0.0122), M(0, 0, 0), -3), (function () {
      var E = function (g, m, c, e) { Y.ekle(g, m, c, -3, e); }; [-1, 1].forEach(function (s) { E(kure(1, 18), M(s * 0.15, 0.166, 0.026, s * 0.3, 0.03, 0.047, 0.012, -0.12, -s * 0.33), 0xf3a9ae); }); E(kure(1, 16), M(0, -0.046, 0.177, 0, 0.0145, 0.0098, 0.0095), 0xe07c8c, -0.5); 
      [-1, 1].forEach(function (s) { E(new THREE.TorusGeometry(0.0125, 0.0024, 6, 14, Math.PI * 0.92), M(s * 0.0125, -0.0625, 0.1795, s * 0.25, 1, 1, 1, 0, Math.PI + 0.2), 0x8f5348); for (var i = 0; i < 3; i++) E(sil(0.0017, 0.0005, 0.12, 4), M(s * 0.165, -0.066 + (i - 1) * 0.015, 0.13, -s * 0.3, 1, 1, 1, 0, s * (-Math.PI / 2 + (i - 1) * 0.15)), 0xffffff); });
    })(), Y.geo());
    k.goz = (function () { var EY = new Yigin(); function E(g, m, c, e) { EY.ekle(g, m, c, -3, e); } [-1, 1].forEach(function (s) { var m = M(s * 0.09, -0.012, 0.13, s * 0.36, 1, 1, 1, -0.02); function K(g, a, c, e) { E(g, new THREE.Matrix4().multiplyMatrices(m, a), c, e); } gozTop(EY, new THREE.Matrix4().multiplyMatrices(m, M(0, 0, 0, -s * 0.05, 0.049, 0.053, 0.031)), -3, [[0.5, 0x120e16], [0.93, 0x1a1218, 0x7a4a26], [2, 0x1d1418]]); K(kure(1, 12), M(0.013, 0.019, 0.0275, 0, 0.0145, 0.0155, 0.0045), 0xffffff, 0.95); K(kure(1, 8), M(-0.014, -0.018, 0.0285, 0, 0.0068, 0.0068, 0.003), 0xffffff, 0.7); });  return EY.geo(); })();
    k.kapali = parca(function (E) { [-1, 1].forEach(function (s) { var m = M(s * 0.09, -0.012, 0.13, s * 0.36); E(kure(1, 20), new THREE.Matrix4().multiplyMatrices(m, M(0, 0, 0, 0, 0.0495, 0.0535, 0.0305)), 0xf0a868); E(new THREE.TorusGeometry(0.032, 0.0048, 6, 18, Math.PI), new THREE.Matrix4().multiplyMatrices(m, M(0, -0.012, 0.0285)), S); }); });
    Y = new Yigin(); var e = new THREE.CatmullRomCurve3([new V(0, 0, 0.04), new V(0.02, -0.055, -0.12), new V(0.13, -0.075, -0.24), new V(0.26, -0.03, -0.2), new V(0.31, 0.1, -0.12), new V(0.27, 0.2, -0.11)]), pts = e.getSpacedPoints(11);
    Y.ham(yontu(function (x, y, z) { var d = 9; for (var i = 0; i < 11; i++) d = Math.min(d, kap(x, y, z, pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z, 0.046 - Math.abs(i - 6) * 0.0006, 0.046 - Math.abs(i - 5) * 0.0006)); return d; }, function (x, y, z, c) { c.set(KT); var en = 9, u = 0; pts.forEach(function (p, i) { var d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) + (p.z - z) * (p.z - z); if (d < en) { en = d; u = i; } }); kar(c, KK, u % 3 === 2 && u < 9 ? 0.75 : 0); kar(c, KB, u > 9 ? 1 : 0); }, [-0.08, -0.14, -0.33], [0.38, 0.28, 0.11], 0.02), M(0, 0, 0), -3); k.kuyruk = Y.geo();
    k.kap = parca(function (E) { E(torna([[0, 0], [0.13, 0], [0.145, 0.015], [0.12, 0.075], [0.108, 0.08], [0.098, 0.07], [0.09, 0.045], [0, 0.04]], 30), M(0, 0, 0), 0xd43f55, -0.6); for (var i = 0; i < 26; i++) { var a = i * 2.4, q = Math.sqrt(i / 26) * 0.085; E(kure(1, 7), M(Math.cos(a) * q, 0.066 + (1 - i / 26) * 0.028, Math.sin(a) * q, a, 0.02, 0.013, 0.017), i % 3 ? 0xa8683a : 0xc98a4e); } });
    Y = new Yigin(); var hal = []; for (var ai = 0; ai <= 22; ai++) { var an = ai / 22 * 6.2832; hal.push([Math.sin(an) * 0.142, 0.449 - Math.cos(an) * 0.034, 0.04 + Math.cos(an) * 0.13]); }
    function at(x, y, z) { var d = 9, i; for (i = 0; i < 22; i++) d = Math.min(d, kap(x, y * 0.8, z, hal[i][0], hal[i][1] * 0.8, hal[i][2], hal[i + 1][0], hal[i + 1][1] * 0.8, hal[i + 1][2], 0.034, 0.034)); d = kay(d, elip(x, y, z, 0.064, 0.425, 0.178, 0.036, 0.036, 0.026), 0.02); var u = Math.max(0, Math.min(1, (0.44 - y) / 0.2)), cx2 = 0.066 + u * 0.018, cz2 = 0.18 + Math.sin(u * 2.4) * 0.014, qx = Math.max(Math.abs(x - cx2) - 0.022, 0), qy = Math.max(Math.abs(y - 0.335) - 0.082, 0), qz = Math.max(Math.abs(z - cz2) - 0.002, 0); return kay(d, Math.sqrt(qx * qx + qy * qy + qz * qz) - 0.013, 0.015); }
    Y.ham(yontu(at, function (x, y, z, c) { var a = Math.atan2(x, z - 0.045) / 6.2832 + 0.5, t = y < 0.41 && z > 0.13 && x > 0.02 ? (y - 0.24) * 21 : a * 14; c.set(0xd43f55); kar(c, 0xfff8ee, gec(0.38, 0.5, Math.abs((t % 2 + 2) % 2 - 1))); }, [-0.225, 0.2, -0.18], [0.225, 0.6, 0.27], 0.0125), M(0, 0, 0), -3, -0.02, [5, 3.2, 0.55]); k.atki = Y.geo();
    return (kediG = k);
  }
  function yunus() {
    var P = [[0.98, -0.062, 0.034], [0.93, -0.062, 0.05], [0.84, -0.056, 0.062], [0.76, -0.04, 0.08], [0.68, -0.005, 0.128], [0.58, 0.022, 0.185], [0.42, 0.032, 0.232], [0.2, 0.034, 0.256], [-0.06, 0.032, 0.24], [-0.34, 0.026, 0.182], [-0.62, 0.012, 0.108], [-0.86, 0.002, 0.06], [-1.06, 0, 0.04]], Y = new Yigin();
    function ara(z, k) { var i = 0, n = P.length; z = Math.max(P[n - 1][0], Math.min(P[0][0], z)); while (i < n - 2 && z < P[i + 1][0]) i++; var a = P[i], b = P[i + 1], u = (a[0] - z) / (a[0] - b[0]), h = a[0] - b[0], m0 = i ? (b[k] - P[i - 1][k]) / (P[i - 1][0] - b[0]) : (b[k] - a[k]) / h, m1 = i < n - 2 ? (P[i + 2][k] - a[k]) / (a[0] - P[i + 2][0]) : (b[k] - a[k]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 * h + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1 * h; }
    function yass(p, q, w, ra, rb, x, y, z, e) { return kap(x * e, y, z, p[0], p[1], p[2], q[0], q[1], q[2], ra, rb) / e * w; }
    function f(x, y, z) {
      var a = Math.abs(x), ek = Math.max(0, z - 0.98, -1.06 - z), q = Math.sqrt(x * x * 1.08 + Math.pow(y - ara(z, 1), 2) + ek * ek), d = (q - ara(z, 2)) * 0.86, e;
      e = kay(kap(x * 2.6, y, z, 0, 0.18, 0.13, 0, 0.34, -0.04, 0.15, 0.09), kap(x * 2.6, y, z, 0, 0.34, -0.04, 0, 0.45, -0.22, 0.09, 0.055), 0.07) * 0.5; d = kay(d, e, 0.1);
      var yy = (y + 0.1 + (a - 0.15) * 0.75) * 2.2; e = kay(kap(a, yy, z, 0.12, 0, 0.34, 0.31, 0, 0.19, 0.1, 0.075), kap(a, yy, z, 0.31, 0, 0.19, 0.44, 0, -0.02, 0.078, 0.056), 0.06) * 0.5; d = kay(d, e, 0.08);
      e = kay(kap(a, y * 2.3, z, 0, 0, -0.98, 0.19, 0, -1.12, 0.09, 0.08), kap(a, y * 2.3, z, 0.19, 0, -1.12, 0.4, 0, -1.31, 0.08, 0.056), 0.06) * 0.5; return kay(d, e, 0.08);
    }
    Y.ham(yontu(f, function (x, y, z, c) {
      var a = Math.abs(x), g = gec(0.27, 0.2, a), h = z > 0.55 ? -0.088 + 0.03 * gec(0.76, 0.6, z) : -0.05 + 0.05 * Math.sin(z * 4.2 + 0.9); c.set(0x4f86bd); kar(c, 0x386798, gec(0.06, 0.27, y)); kar(c, 0x8bb8de, gec(h + 0.15, h + 0.03, y) * gec(-0.9, -0.4, z) * 0.85 * g); kar(c, 0xf6faff, gec(h + 0.045, h - 0.035, y) * gec(-0.85, -0.4, z) * g); kar(c, 0xf4a4b2, gec(0.062, 0.015, Math.sqrt(Math.pow(z - 0.5, 2) + Math.pow(y + 0.05, 2))) * gec(0.09, 0.13, a) * 0.6);
    }, [-0.52, -0.5, -1.4], [0.52, 0.55, 1.14], 0.03), M(0, 0, 0), -4, -0.55);
    function yuzey(y, z) { var x = 0.5, i; for (i = 0; i < 40; i++) x -= f(x, y, z); return x; }
    [-1, 1].forEach(function (s) {
      var pt = []; for (var i = 0; i <= 16; i++) { var t = i / 16, z = 0.972 - t * 0.367, y = -0.082 - 0.012 * Math.sin(t * 3.14) + 0.062 * Math.pow(t, 5); pt.push(new V(s * (yuzey(y, z) - 0.001), y, z)); }
      Y.ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), 40, 0.0062, 8), M(0, 0, 0), 0x24415f, -4); Y.ekle(kure(1, 10), M(pt[16].x, pt[16].y, pt[16].z, 0, 0.0085, 0.0085, 0.0085), 0x24415f, -4);
      var ey = 0.047, ez = 0.555, ex = yuzey(ey, ez), n = new V((f(ex + 0.01, ey, ez) - f(ex - 0.01, ey, ez)) * s, (f(ex, ey + 0.01, ez) - f(ex, ey - 0.01, ez)) * 0.4, f(ex, ey, ez + 0.01) - f(ex, ey, ez - 0.01)).normalize(), m = new THREE.Matrix4().compose(new V(s * (ex - 0.008), ey, ez), new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), n), new V(1, 1, 1));
      function K(g, a, c, e) { Y.ekle(g, new THREE.Matrix4().multiplyMatrices(m, a), c, -4, e); }
      gozTop(Y, new THREE.Matrix4().multiplyMatrices(m, M(0, 0, 0, 0, 0.041, 0.047, 0.022)), -4, [[0.6, 0x120f1a], [0.85, 0x25364f, 0x4d7aa6], [2, 0xf3f8ff]]); K(kure(1, 12), M(0.011, 0.015, 0.0205, 0, 0.0098, 0.0108, 0.004), 0xffffff, 0.95); K(kure(1, 8), M(-0.01, -0.013, 0.0212, 0, 0.0045, 0.0045, 0.003), 0xffffff, 0.7);
      Y.ekle(new THREE.TorusGeometry(0.036, 0.0045, 6, 16, 1.7), new THREE.Matrix4().multiplyMatrices(m, M(0, 0.036, 0.008, 0, 1, 0.6, 1, 0, 0.72)), 0x274766, -4);
    });
    return Y.geo();
  }
  function paket() {
    var Y = new Yigin(), A = 72, B = [[0, 1.12], [0.12, 1.07], [0.5, 1.03], [1.3, 1.0], [2.2, 1.02], [2.75, 1.0], [3.1, 0.97], [3.7, 0.6], [4.15, 0.26], [4.35, 0.17], [4.5, 0.2]], i, q;
    function R(i, a) { return B[i][1] * (1 + 0.028 * Math.sin(a * 11 + i * 0.4) * (i > 5 ? 1.8 : 1)); }
    function ser(a0, a1, n, ek, renk, par, i0, i1) { var p = [], idx = [], w = n + 1, i, j; for (i = i0; i <= i1; i++) for (j = 0; j <= n; j++) { var a = a0 + (a1 - a0) * j / n, r = R(i, a) + ek; p.push(Math.sin(a) * r, B[i][0], Math.cos(a) * r); } for (i = 0; i < i1 - i0; i++) for (j = 0; j < n; j++) { var o = i * w + j, b = o + w; idx.push(o, o + 1, b, o + 1, b + 1, b); } var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); Y.ekle(g, M(0, 0, 0), renk, -3, par); }
    ser(0, 6.2832, A, 0, 0xc23350, -0.35, 0, B.length - 1); [0, 1, 2, 3].forEach(function (q) { ser(q * 1.5708 - 0.13, q * 1.5708 + 0.13, 5, 0.035, 0xf0c25a, -0.6, 0, B.length - 1); }); B.push([1.42, 1.0], [1.68, 1.0]); ser(0, 6.2832, A, 0.045, 0xf0c25a, -0.6, B.length - 2, B.length - 1);
    [0, 1, 2, 3].forEach(function (q) { var m = M(0, 4.42, 0, q * 1.5708 + 0.785); Y.ekle(new THREE.TorusGeometry(0.27, 0.07, 10, 26), new THREE.Matrix4().multiplyMatrices(m, M(0.27, 0.13, 0, 0, 1, 0.72, 1.5, 0, 0.4)), 0xf0c25a, -3, -0.6); Y.ekle(kutu(0.5, 0.045, 0.16, 0.02), new THREE.Matrix4().multiplyMatrices(M(0, 4.42, 0, q * 1.5708), M(0.3, -0.12, 0, 0, 1, 1, 1, 0, -0.75)), 0xe3b04a, -3, -0.6); }); Y.ekle(kure(1, 16), M(0, 4.5, 0, 0, 0.16, 0.13, 0.16), 0xe3b04a, -3, -0.6);
    return Y.geo();
  }

  function masa() {
    var Z = -5.2, Y = new Yigin(), par = {};
    function E(g, m, c, e, a, dk) { Y.ekle(g, m, c, -2, e, a, dk); }
    function yeni(ad, x, y, z, ry, f) { var on = Y; Y = new Yigin(); f(); par[ad] = { geo: Y.geo(), p: [x, y, z], ry: ry || 0 }; Y = on; }
    E(torna([[0, -0.02], [9.6, -0.02], [9.9, 0.1], [10.02, 0.42], [9.7, 0.78], [9.1, 0.96], [8.92, 1.25], [8.82, 2.4], [8.88, 3.6], [9.1, 3.9], [9.5, 4.05], [9.62, 4.36], [9.4, 4.7]], 96), M(0, Z, 0), 0x8a5230, -0.35, 0.3, AHSAP);
    [[9.98, 0.45], [9.6, 4.28]].forEach(function (q) { E(new THREE.TorusGeometry(q[0], 0.1, 10, 96), M(0, Z + q[1], 0, 0, 1, 1, 1, Math.PI / 2), 0xe0ab48, -0.9); });
    var mx = -14.5, mz = -10, i; E(sil(3.4, 4.9, 5.2, 36), M(mx, Z + 2.6, mz), 0x9a663f); for (i = 0; i < 30; i++) { var a = i / 30 * 6.283; E(sil(0.2, 0.3, 5.3, 8), M(mx + Math.cos(a) * 4.15, Z + 2.6, mz + Math.sin(a) * 4.15, -a, 1, 1, 1, 0, -0.28), i % 2 ? 0xb07a50 : 0x8a5a38); }
    var kek = new THREE.SphereGeometry(1, 44, 30), P = kek.attributes.position; for (i = 0; i < P.count; i++) { var X = P.getX(i), Q = P.getY(i), T = P.getZ(i), b = 1 + 0.035 * Math.sin(X * 6 + T * 4) + 0.03 * Math.sin(T * 9 - Q * 5) + (Q < 0 ? 0.03 * Math.sin(Math.atan2(X, T) * 9) : 0); P.setXYZ(i, X * b, Q * b, T * b); } kek.computeVertexNormals();
    E(kek, M(mx, Z + 5.3, mz, 0, 5.7, 3.5, 5.7), 0xe8b878, 0, 0.35, [0, 0.16, 1.6]); [[0.2, 0.4], [1.3, 0.6], [2.5, 0.45], [3.4, 0.75], [4.4, 0.5], [5.3, 0.8], [0.9, 0.95], [2.9, 0.98], [4.9, 0.2], [6, 0.62], [1.9, 0.18]].forEach(function (q) { var f = q[1] * 1.25, x = Math.cos(q[0]) * Math.sin(f), z = Math.sin(q[0]) * Math.sin(f), y = Math.cos(f); E(kure(1, 18), M(mx + x * 5.55, Z + 5.3 + y * 3.4, mz + z * 5.55, 0, 0.95, 0.8, 0.95), 0x474291, -0.45); });
    (function () { var m = M(19, Z + 0.55, -4, 0.5); [[sil(0.55, 0.55, 15, 6), M(0, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xe0a23c], [sil(0.55, 0.16, 1.8, 6), M(-8.4, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xe9c79a], [sil(0.16, 0.02, 0.6, 6), M(-9.6, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0x2b2630], [sil(0.58, 0.58, 0.9, 12), M(7.9, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xd9a441], [sil(0.52, 0.52, 1, 12), M(8.8, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), 0xe58a9a]].forEach(function (q) { E(q[0], new THREE.Matrix4().multiplyMatrices(m, q[1]), q[2], -0.2); }); })();
    [[-21, -24, 0.18, 0xfaf6ec], [-19.5, -20, 0.1, 0x9fb9dd]].forEach(function (q) { var m = new THREE.Matrix4().multiplyMatrices(M(q[0] + 12, Z + 1.8, q[1], q[2]), M(0, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2)); E(new THREE.CylinderGeometry(1.8, 1.8, 40, 26, 1, true), m, q[3]); E(new THREE.TorusGeometry(1.82, 0.12, 6, 26), new THREE.Matrix4().multiplyMatrices(m, M(0, 6, 0, 0, 1, 1, 1, Math.PI / 2)), 0xd9485f); });
    var KX = 8.4, KZ = 16.4, KR = -0.16, KAP = 0x33405f, bez = [4, 0.3, 0.45];
    yeni("kitap", KX, Z, KZ, KR, function () {
      E(kutu(12.6, 0.26, 9.2, 0.1), M(0, 0.15, 0), KAP, 0, 0, bez); E(kutu(12.15, 1.42, 8.7, 0.06), M(0.1, 0.98, -0.1), 0xf7edd9); for (var y = 0; y < 7; y++) E(kutu(12.17, 0.03, 8.72, 0.005), M(0.1, 0.42 + y * 0.19, -0.1), 0xdccdb0); E(kutu(12.6, 0.26, 9.2, 0.1), M(0, 1.82, 0), KAP, 0, 0, bez);
      E(kutu(12.6, 1.94, 0.62, 0.28), M(0, 0.985, 4.5), KAP, 0, 0, bez); [-5.2, 5.2].forEach(function (x) { E(kutu(0.16, 1.8, 0.05, 0.02), M(x, 0.985, 4.8), 0xd9b463, -0.6); });
      var kr = new THREE.CatmullRomCurve3([new V(-6.0, 0.62, 2.6), new V(-6.5, 0.6, 2.6), new V(-7.0, 0.3, 2.7), new V(-8.1, 0.05, 2.9)]).getPoints(12), pz = [], ix = []; kr.forEach(function (q, j) { pz.push(q.x, q.y, q.z - 0.26, q.x, q.y, q.z + 0.26); if (j) ix.push(j * 2 - 2, j * 2 - 1, j * 2, j * 2 - 1, j * 2 + 1, j * 2, j * 2 - 2, j * 2, j * 2 - 1, j * 2 - 1, j * 2, j * 2 + 1); }); var rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pz, 3)); var nz = []; kr.forEach(function (q, j) { var t = kr[Math.min(12, j + 1)].clone().sub(kr[Math.max(0, j - 1)]).normalize(); nz.push(t.y, -t.x, 0, t.y, -t.x, 0); }); rg.setAttribute("normal", new THREE.Float32BufferAttribute(nz, 3)); rg.setIndex(ix); E(rg, M(0, 0, 0), 0xd1475f);
    });
    yeni("bardak", KX - 1.2, Z + 1.96, KZ - 0.5, -0.62, function () { Y.ham(bardak(1), M(0, 0, 0, 0, 3.4, 3.4, 3.4), -2, -0.7, [0, 0.5, 0.25]); E(sil(2.9, 2.9, 0.08, 48), M(0, 4.86, 0), 0x4a2613, -0.12); });
    yeni("pil", -8.0, Z, 16.0, 0.26, function () {
      function dik(w, d, q) { var s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b); return s; }
      var g = new THREE.ExtrudeGeometry(dik(8.0, 4.0, 0.75), { depth: 0.46, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 5, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.2, 0); E(g, M(0, 0, 0), 0xf49dbb, -0.75);
      g = new THREE.ExtrudeGeometry(dik(7.3, 3.3, 0.55), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.85, 0); E(g, M(0, 0, 0), 0xf9b4cb, -0.5);
      E(kutu(0.2, 0.2, 0.85, 0.08), M(4.17, 0.43, -0.9), 0x6a5a66); E(kutu(0.75, 0.34, 1.0, 0.12), M(4.6, 0.43, 0.75), 0xfffaf2, -0.4); E(sil(0.17, 0.17, 0.5, 12), M(5.15, 0.43, 0.75, 0, 1, 1, 1, 0, Math.PI / 2), 0xe9e2d8);
    });
    var pm = M(-8.0, Z, 16.0, 0.26), kb = [new V(5.3, 0.43, 0.75), new V(6.3, 0.34, 0.55), new V(7.0, 0.18, -0.9), new V(6.2, 0.16, -2.8), new V(4.4, 0.16, -3.6), new V(3.4, 0.2, -5.2), new V(4.0, 0.42, -7.0)].map(function (v) { return v.applyMatrix4(pm); }); yeni("kablo", 0, 0, 0, 0, function () { E(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kb), 60, 0.15, 10), M(0, 0, 0), 0xfffaf2, -0.3); });
    return { geo: Y.geo(), Z: Z, par: par, kb: kb };
  }
  return { mahalle: mahalle, kedi: kedi, yunus: yunus, masa: masa, bardak: bardak, paket: paket, parilti: parilti, fener: fener, KAT: KAT, M: M };
};
