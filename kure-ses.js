(function () {
  "use strict";
  var PARCA = [{ u: "kure-muzik.mp3?v=1023d", b: 96 }], EFEKT = "kure-efekt.wav?v=1023d";
  if (window.KURE_PARCA) PARCA = window.KURE_PARCA;
  if (window.KURE_EFEKT) EFEKT = window.KURE_EFEKT;
  var YER = { s0: [0.0, 0.169], s1: [0.219, 0.17], s2: [0.438, 0.177], s3: [0.665, 0.176], m0: [0.891, 1.232], m1: [2.172, 1.2], m2: [3.422, 1.2], p0: [4.672, 0.433], p1: [5.155, 1.113], k0: [6.318, 1.0], k1: [7.368, 1.3], a0: [8.718, 0.197], a1: [8.965, 0.204], a2: [9.219, 0.199], t0: [9.468, 0.104], t1: [9.621, 0.096], t2: [9.767, 0.137] };
  var C = null, ana, ef, mz, sz, kay = null, ruz = null, sessiz = false, hangi = 0, sira = 0, yanan = 0, istek = "", ham = {}, efB = null, gur = null, SES = 0.62, GENEL = 0.7;

  function coz(d) { return new Promise(function (ok, no) { var O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O(2, 44100, 44100), p = o.decodeAudioData(d, ok, no); if (p && p.then) p.then(ok, no); }); }
  function al(u) {
    if (u.slice(0, 5) === "data:") { var s = atob(u.slice(u.indexOf(",") + 1)), n = s.length, a = new Uint8Array(n); while (n--) a[n] = s.charCodeAt(n); return coz(a.buffer); }
    return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(coz);
  }
  function parca(i) { if (!ham[i]) ham[i] = al(PARCA[i].u).then(function (b) { PARCA[i].d = b; return b; }); return ham[i]; }
  function hazirla(cb) {
    var n = 2; function bir() { if (--n === 0 && cb) cb(); }
    al(EFEKT).then(function (b) { efB = b; bir(); }, bir);
    parca(0).then(function () { bir(); if (istek && C && !kay) cal(istek); }, bir);
  }
  function acikHz() { return istek === "uzak" ? 2600 : Math.min(17000, 3400 * Math.pow(2, yanan * 0.24)); }
  function acikSes() { return istek === "uzak" ? 0.42 : SES * (0.55 + 0.045 * yanan); }
  function ayarla(sure) { if (!C) return; var t = C.currentTime; sz.frequency.cancelScheduledValues(t); sz.frequency.setTargetAtTime(acikHz(), t, sure); mz.gain.cancelScheduledValues(t); mz.gain.setTargetAtTime(acikSes(), t, sure); }
  function cal(tur) {
    istek = tur; if (!C) return; var P = PARCA[hangi];
    if (kay) { ayarla(0.6); return; }
    if (!P.d) { parca(hangi).then(function () { if (istek && !kay) cal(istek); }, function () {}); return; }
    var s = C.createBufferSource(), g = C.createGain(), t = C.currentTime + 0.05; s.buffer = P.d; s.loop = true; s.loopStart = 0.5; s.loopEnd = 0.5 + P.b; s.connect(g); g.connect(sz); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (tur === "uzak" ? 1.6 : 0.5));
    mz.gain.setValueAtTime(acikSes(), t); sz.frequency.setValueAtTime(acikHz(), t); s.start(t, 0.5); kay = { s: s, g: g };
  }
  function kes() {
    if (!C || !kay) return; var k = kay, t = C.currentTime; kay = null; istek = "";
    k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(0, t + 0.25); k.s.stop(t + 0.3);
  }
  function ruzgar(ac) {
    if (!C) return; if (!ruz && ac) {
      var s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain(); s.buffer = gur; s.loop = true; f.type = "bandpass"; f.frequency.value = 240; f.Q.value = 0.8; l.frequency.value = 0.13; lg.gain.value = 90; l.connect(lg); lg.connect(f.frequency); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ana); s.start(); l.start(); ruz = g;
    }
    if (ruz) ruz.gain.setTargetAtTime(ac, C.currentTime, 1.2);
  }
  function vur(ad, ses, hiz, bek) { if (!C || !efB || !YER[ad]) return; var s = C.createBufferSource(), g = C.createGain(); s.buffer = efB; s.playbackRate.value = hiz || 1; g.gain.value = ses; s.connect(g); g.connect(ef); s.start(C.currentTime + (bek || 0), YER[ad][0], YER[ad][1]); }
  function hisir(f0, f1, sure, ses, tip, bek) {
    var t = C.currentTime + (bek || 0), s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = gur; s.loop = true; f.type = tip || "lowpass"; f.Q.value = 0.5; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + sure * 0.25); g.gain.linearRampToValueAtTime(0, t + sure); s.connect(f); f.connect(g); g.connect(ef); s.start(t, Math.random() * 2); s.stop(t + sure + 0.05);
  }
  function tok(f0, f1, sure, ses, bek) { var t = C.currentTime + (bek || 0), o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sure); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0006, t + sure); g.gain.linearRampToValueAtTime(0, t + sure + 0.02); o.connect(g); g.connect(ef); o.start(t); o.stop(t + sure + 0.04); }
  var my = 0;
  var EF = {
    yak: function (i) { vur("s" + (i % 3), 0.6, 0.94 + (i % 4) * 0.04); tok(95, 55, 0.14, 0.14); },
    salter: function () { vur("s3", 0.5, 0.8); tok(80, 42, 0.3, 0.14); },
    tik: function () { vur("t1", 0.35, 0.9); },
    ipucu: function (i) { vur(["t1", "t0", "t0", "k0"][i % 4], 0.55, 0.95); },
    paket: function () { vur("k1", 0.7, 0.95); vur("k0", 0.45, 1.05, 0.55); hisir(300, 1500, 1.1, 0.06, "lowpass", 0.1); },
    kagit: function () { vur("k0", 0.5, 1); },
    hop: function (i) { hisir(620 + i * 90, 260, 0.14, 0.05); },
    ucus: function () { hisir(160, 560, 2.8, 0.1); },
    salla: function () { hisir(420, 1500, 0.9, 0.08); vur("a1", 0.25, 0.7); },
    patla: function () { hisir(420, 80, 0.7, 0.16); tok(70, 38, 0.35, 0.16); },
    sicrama: function () { vur("p0", 0.4, 1); vur("p1", 0.55, 1, 0.95); tok(110, 50, 0.2, 0.1, 0.96); },
    yunus: function () { for (var i = 0; i < 9; i++) vur("t2", 0.12 + 0.03 * (i % 3), 2.4 + i * 0.07, i * 0.034); },
    miyav: function () { vur("m" + (my++ % 3), 0.38, 1.06); }
  };
  window.KureSes = {
    hazirla: hazirla,
    ac: function () {
      if (C) { C.resume && C.resume(); return; }
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { C = new A({ latencyHint: "playback" }); } catch (e) { try { C = new A(); } catch (e2) { return; } }
      ana = C.createGain(); ana.gain.value = sessiz ? 0 : GENEL; ana.connect(C.destination); ef = C.createGain(); ef.gain.value = 0.24; var yu = C.createBiquadFilter(); yu.type = "lowpass"; yu.frequency.value = 6500; yu.Q.value = 0.3; ef.connect(yu); yu.connect(ana);
      mz = C.createGain(); mz.gain.value = 0; mz.connect(ana); sz = C.createBiquadFilter(); sz.type = "lowpass"; sz.Q.value = 0.2; sz.frequency.value = 2600; sz.connect(mz);
      gur = C.createBuffer(1, C.sampleRate * 3, C.sampleRate); var d = gur.getChannelData(0), n = d.length, i, a = 0; for (i = 0; i < n; i++) { a += ((Math.random() * 2 - 1) - a) * 0.5; d[i] = a; } for (i = 0; i < 2000; i++) d[i] = d[i] * (i / 2000) + d[n - 2000 + i] * (1 - i / 2000);
      C.resume && C.resume();
    },
    uzaktan: function () { if (istek !== "yakin") cal("uzak"); ruzgar(0.03); },
    muzik: function () { cal("yakin"); ruzgar(0.01); },
    katman: function (i) { yanan = Math.max(yanan, i + 1); if (istek === "yakin") ayarla(0.9); },
    ef: function (ad, x) { if (C && EF[ad]) try { EF[ad](x || 0); } catch (e) {} },
    sessiz: function (v) { if (v === undefined) return sessiz; sessiz = v; if (C) ana.gain.setTargetAtTime(v ? 0 : GENEL, C.currentTime, 0.05); return sessiz; },
    dur: function (v) { if (C) { if (v) C.suspend(); else C.resume(); } },
    sec: function (i) { var t = istek || "yakin"; hangi = i % PARCA.length; if (kay) { kes(); cal(t); } return hangi; }
  };
})();
