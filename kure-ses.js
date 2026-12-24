(function () {
  "use strict";
  var C = null, ana, yanki, kuru, SR, tampon = {}, sessiz = false;
  var katman = {}, calan = false, adim = 0, sonraki = 0, saat = null, bozuk = 0, HIZ = 0.3;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function dilim(f, sure) {
    var n = Math.floor(SR * sure), b = C.createBuffer(1, n, SR), d = b.getChannelData(0), k, i;
    var P = [[1, 1, 1.5], [2.0, 0.16, 0.9], [2.76, 0.22, 0.5], [5.4, 0.13, 0.22], [8.93, 0.06, 0.09]];
    for (k = 0; k < P.length; k++) {
      var w = 2 * Math.PI * f * P[k][0] / SR; if (f * P[k][0] > SR * 0.45) continue;
      var c = Math.exp(-1 / (SR * P[k][2] * Math.pow(440 / f, 0.35))), g = P[k][1], faz = k * 1.3;
      for (i = 0; i < n; i++) { d[i] += Math.sin(w * i + faz) * g; g *= c; }
    }
    for (i = 0; i < 140; i++) d[i] = d[i] * (i / 140) + (Math.random() - 0.5) * 0.16 * (1 - i / 140);
    for (i = 0; i < 2000; i++) d[n - 1 - i] *= i / 2000;
    return b;
  }
  function tel(f, sure, sonum, yumusak) {
    var n = Math.floor(SR * sure), b = C.createBuffer(1, n, SR), d = b.getChannelData(0), L = SR / f, N = Math.floor(L), kes = L - N, q = new Float32Array(N + 1), i, j = 0, son = 0;
    for (i = 0; i <= N; i++) { var r = Math.random() * 2 - 1; son += (r - son) * yumusak; q[i] = son; }
    for (i = 0; i < n; i++) {
      var a = q[j], e = q[(j + 1) % (N + 1)], y = (a * (1 - kes) + e * kes);
      d[i] = a; q[j] = ((a + y) * 0.5) * sonum; j = (j + 1) % (N + 1);
    }
    var tepe = 0; for (i = 0; i < n; i++) tepe = Math.max(tepe, Math.abs(d[i]));
    for (i = 0; i < n; i++) d[i] *= 0.8 / (tepe || 1) * (i < 60 ? i / 60 : 1) * (i > n - 3000 ? (n - i) / 3000 : 1);
    return b;
  }
  function gurultu(sure) { var n = Math.floor(SR * sure), b = C.createBuffer(1, n, SR), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function oda(sure) {
    var n = Math.floor(SR * sure), b = C.createBuffer(2, n, SR);
    for (var k = 0; k < 2; k++) { var d = b.getChannelData(k), s = 0; for (var i = 0; i < n; i++) { var t = i / n, y = 0.55 - 0.45 * t; s += ((Math.random() * 2 - 1) - s) * y; d[i] = s * Math.pow(1 - t, 2.6); } }
    return b;
  }
  function al(tur, m) {
    var k = tur + m; if (tampon[k]) return tampon[k];
    return (tampon[k] = tur === "k" ? dilim(hz(m), 2.6) : tur === "b" ? tel(hz(m), 1.8, 0.994, 0.25) : tel(hz(m), 1.6, 0.996, 0.7));
  }
  function cal(buf, t, ses, hiz, yer, kat) {
    var s = C.createBufferSource(), g = C.createGain(); s.buffer = buf; s.playbackRate.value = hiz || 1; g.gain.value = ses; s.connect(g);
    var u = g; if (C.createStereoPanner && yer) { u = C.createStereoPanner(); u.pan.value = yer; g.connect(u); }
    u.connect(kat ? katman[kat].g : kuru); if (!kat) u.connect(yanki);
    s.start(t);
  }
  function yay(m, t, sure, ses, kat) {
    var g = C.createGain(), f = C.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700 + m * 9; f.Q.value = 0.4;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + sure * 0.35); g.gain.linearRampToValueAtTime(ses * 0.7, t + sure * 0.8); g.gain.linearRampToValueAtTime(0, t + sure * 1.25);
    [-6, 0, 7].forEach(function (c) { var o = C.createOscillator(); o.type = c ? "sawtooth" : "triangle"; o.frequency.value = hz(m); o.detune.value = c; var a = C.createGain(); a.gain.value = c ? 0.3 : 0.8; o.connect(a); a.connect(f); o.start(t); o.stop(t + sure * 1.3); });
    f.connect(g); g.connect(katman[kat].g);
  }

  var AKOR = [[43, 59, 62, 67], [47, 59, 62, 66], [48, 60, 64, 67], [50, 57, 62, 66], [40, 59, 64, 67], [45, 60, 64, 69], [48, 60, 64, 67], [50, 60, 62, 66],
              [43, 59, 62, 67], [47, 62, 66, 69], [48, 64, 67, 71], [51, 60, 63, 67], [43, 62, 67, 71], [45, 60, 64, 67], [50, 60, 66, 69], [43, 59, 62, 67]];
  var EZGI = [
    [79, 0, 74, 0, 71, 0], [78, 0, 0, 74, 0, 0], [76, 0, 72, 0, 76, 79], [78, 0, 0, 0, 74, 0],
    [79, 0, 76, 0, 71, 0], [72, 0, 76, 0, 81, 0], [79, 0, 0, 76, 74, 72], [74, 0, 0, 0, 0, 0],
    [83, 0, 79, 0, 74, 0], [81, 0, 0, 78, 0, 74], [83, 0, 79, 0, 76, 79], [80, 0, 0, 79, 75, 0],
    [79, 0, 74, 0, 83, 0], [84, 0, 81, 0, 76, 0], [78, 0, 81, 0, 84, 81], [79, 0, 0, 0, 0, 0]];
  function olcu(a, t) {
    var o = Math.floor(a / 6) % 16, v = a % 6, A = AKOR[o], m = EZGI[o][v], ins = (Math.random() - 0.5) * 0.012;
    if (m) cal(al("k", m), t + ins, 0.3, 1, 0.12, 0);
    if (v === 0) cal(al("b", A[0]), t, 0.62, 1, -0.1, 1);
    if (v === 2 || v === 4) cal(al("t", A[1 + (v / 2 - 1)] + 12), t + ins, 0.17, 1, -0.35, 2);
    if (v === 0) { yay(A[1], t, HIZ * 6, 0.05, 3); yay(A[3], t, HIZ * 6, 0.045, 3); }
    if (v === 1 || v === 3 || v === 5) cal(al("t", A[1 + ((v + o) % 3)] + 12), t + ins, 0.13, 1, 0.4, 4);
    if (v === 2 || v === 4 || (v === 5 && o % 4 === 3)) firca(t + ins, v === 4 ? 0.055 : 0.035, 5);
    if (m && v !== 3) cal(al("k", m + 12), t + ins + 0.01, 0.09, 1, -0.3, 6);
    if (v === 0 && o % 2 === 0) { yay(A[2] + 12, t, HIZ * 12, 0.03, 7); yay(A[3] + 12, t, HIZ * 12, 0.026, 7); }
  }
  function firca(t, ses, kat) {
    var s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = tampon.g; f.type = "bandpass"; f.frequency.value = 6500; f.Q.value = 0.7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.16); s.connect(f); f.connect(g); g.connect(katman[kat].g); s.start(t, Math.random()); s.stop(t + 0.2);
  }
  function dongu() {
    if (!C) return;
    while (calan && sonraki < C.currentTime + 0.35) { olcu(adim++, Math.max(sonraki, C.currentTime + 0.02)); sonraki += HIZ * (adim % 6 === 0 ? 1.04 : 1); }
    if (bozuk && C.currentTime > bozuk) {
      var i = K.bi++, L = [79, 74, 71, 78, 74, 76, 72, 76, 79, 78, 74, 79, 76, 71], yavas = 1 + i * 0.13;
      if (i < 26) { cal(al("k", L[i % L.length]), C.currentTime + 0.03, 0.26, 0.985 - i * 0.0052 + Math.sin(i * 2.1) * 0.006, 0.1); bozuk = C.currentTime + 0.42 * yavas; } else bozuk = 0;
    }
  }
  function sup(f0, f1, sure, ses, tip) { var t = C.currentTime, o = C.createOscillator(), g = C.createGain(); o.type = tip || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sure); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t + sure); o.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); o.stop(t + sure + 0.05); }
  function hisir(f0, f1, sure, ses, q, tip) { var t = C.currentTime, s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = tampon.g; s.loop = true; f.type = tip || "bandpass"; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sure); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + sure * 0.18); g.gain.exponentialRampToValueAtTime(0.0004, t + sure); s.connect(f); f.connect(g); g.connect(kuru); g.connect(yanki); s.start(t, Math.random()); s.stop(t + sure + 0.05); }
  function miyav() {
    var t = C.currentTime, o = C.createOscillator(), v = C.createOscillator(), vg = C.createGain(), f1 = C.createBiquadFilter(), f2 = C.createBiquadFilter(), g = C.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(430, t); o.frequency.linearRampToValueAtTime(690, t + 0.16); o.frequency.linearRampToValueAtTime(610, t + 0.34); o.frequency.linearRampToValueAtTime(380, t + 0.62);
    v.frequency.value = 27; vg.gain.value = 9; v.connect(vg); vg.connect(o.frequency);
    f1.type = "bandpass"; f1.Q.value = 5; f1.frequency.setValueAtTime(650, t); f1.frequency.linearRampToValueAtTime(1250, t + 0.24); f1.frequency.linearRampToValueAtTime(620, t + 0.6);
    f2.type = "bandpass"; f2.Q.value = 7; f2.frequency.setValueAtTime(2300, t); f2.frequency.linearRampToValueAtTime(1700, t + 0.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.34, t + 0.07); g.gain.linearRampToValueAtTime(0.22, t + 0.4); g.gain.linearRampToValueAtTime(0, t + 0.66);
    o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); v.start(t); o.stop(t + 0.7); v.stop(t + 0.7);
  }
  var EF = {
    yak: function (i) { hisir(3000, 900, 0.05, 0.4, 2); sup(1900, 700, 0.05, 0.12, "square"); [0, 4, 7, 12].forEach(function (d, k) { cal(al("k", 67 + d + (i % 3) * 2), C.currentTime + 0.06 + k * 0.07, 0.2, 1, (k - 1.5) * 0.25); }); },
    tik: function () { sup(900, 500, 0.05, 0.1); },
    salter: function () { sup(140, 48, 0.4, 0.55); hisir(1800, 200, 0.16, 0.5, 0.8); hisir(5200, 2500, 0.3, 0.06, 6); },
    sicrama: function () { hisir(900, 2600, 0.5, 0.26, 0.7); setTimeout(function () { if (C) { hisir(1500, 380, 0.7, 0.3, 0.6); sup(320, 900, 0.09, 0.08); } }, 720); },
    yunus: function () { [0, 0.09, 0.17, 0.3].forEach(function (d, i) { setTimeout(function () { if (C) sup(2100 + i * 260, 3600 - i * 200, 0.08, 0.045); }, d * 1000); }); },
    miyav: miyav,
    ucus: function () { hisir(220, 1100, 2.6, 0.22, 0.6); },
    salla: function () { hisir(2400, 5200, 0.8, 0.09, 0.8); [79, 83, 86, 91].forEach(function (m, k) { cal(al("k", m), C.currentTime + k * 0.05 + Math.random() * 0.02, 0.09, 1, Math.random() - 0.5); }); },
    kagit: function () { hisir(3200, 1700, 0.25, 0.14, 0.9); },
    patla: function () { hisir(700, 90, 0.7, 0.32, 0.5, "lowpass"); setTimeout(function () { if (C) hisir(5000, 7600, 0.8, 0.05, 1.4); }, 130); },
    hop: function () { sup(300, 520, 0.09, 0.05); }
  };
  var K = window.KureSes = {
    bi: 0,
    ac: function () {
      if (C) { C.resume && C.resume(); return; }
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { C = new A(); } catch (e) { return; }
      SR = C.sampleRate; ana = C.createGain(); ana.gain.value = sessiz ? 0 : 0.95;
      var s = C.createDynamicsCompressor(); s.threshold.value = -14; s.ratio.value = 3.5; s.attack.value = 0.006; s.release.value = 0.25; ana.connect(s); s.connect(C.destination);
      kuru = C.createGain(); kuru.gain.value = 0.85; kuru.connect(ana);
      yanki = C.createConvolver(); yanki.buffer = oda(2.8); var y = C.createGain(); y.gain.value = 0.42; yanki.connect(y); y.connect(ana);
      tampon.g = gurultu(1.4);
      for (var i = 0; i < 8; i++) { var g = C.createGain(); g.gain.value = 0; g.connect(kuru); var e = C.createGain(); e.gain.value = i === 1 || i === 5 ? 0.12 : 0.7; g.connect(e); e.connect(yanki); katman[i] = { g: g }; }
      saat = setInterval(dongu, 60); C.resume && C.resume();
    },
    bozukKutu: function () { if (C) { K.bi = 0; bozuk = C.currentTime + 0.2; } },
    sus: function () { bozuk = 0; },
    muzik: function () { if (!C || calan) return; bozuk = 0; calan = true; adim = 0; sonraki = C.currentTime + 0.25; },
    katman: function (i, ac) { if (!C || !katman[i]) return; var g = katman[i].g.gain, t = C.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(ac === false ? 0 : 1, t + 1.4); },
    ef: function (ad, x) { if (C && EF[ad]) try { EF[ad](x || 0); } catch (e) {} },
    sessiz: function (v) { if (v === undefined) return sessiz; sessiz = v; if (C) ana.gain.setTargetAtTime(v ? 0 : 0.95, C.currentTime, 0.05); return sessiz; },
    dur: function (v) { if (C) { if (v) C.suspend(); else C.resume(); } },
    _olcu: olcu
  };
})();
