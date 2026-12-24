(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, S = window.KureSes, V = window.THREE && THREE.Vector3;
  var AZ = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, TEST = /#test/.test(location.hash);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function menu() { location.href = "oyunlar.html" + (/[?&]deneme/.test(location.search) ? "?deneme=1" : ""); }
  function pes() { document.body.className = "pes"; ls("kr_gor", "1"); }
  if (!window.THREE) { pes(); return; }

  var cv = $("cv"), ren;
  try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: TEST }); } catch (e) { pes(); return; }
  ren.outputEncoding = THREE.LinearEncoding; ren.autoClear = true;
  var sah = new THREE.Scene(), kam = new THREE.PerspectiveCamera(34, 1, 1, 900), KG = new THREE.Group(), MG = new THREE.Group(); sah.add(KG); sah.add(MG); MG.visible = false;
  var KM = window.KureModel(THREE), mh = KM.mahalle(), M = KM.M, YER = mh.S, GR = 12, GY = 4;
  function smooth(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var ay = new V(-0.55, 0.78, 0.42).normalize();
  function golge(boy, yon, r, uzak, ust) {
    var c = new THREE.OrthographicCamera(-r, r, r, -r, 0.1, uzak), rt = new THREE.WebGLRenderTarget(boy, boy, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    if (ust) c.up.set(0, 0, -1); c.position.copy(yon).multiplyScalar(uzak / 2); c.lookAt(0, 0, 0); c.updateMatrixWorld(); c.updateProjectionMatrix();
    var sc = new THREE.Scene(), m = new THREE.Mesh(mh.geo, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })); m.material.blending = THREE.NoBlending; m.frustumCulled = false; sc.add(m);
    ren.setClearColor(0xffffff, 1); ren.setRenderTarget(rt); ren.clear(); ren.render(sc, c); ren.setRenderTarget(null);
    return { t: rt.texture, m: new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse) };
  }
  var gA = golge(2048, ay, 12.5, 40), gU = golge(512, new V(0, 1, 0), 12.5, 40, true);
  ren.setClearColor(0x070a1c, 1);

  var U = {
    uT: { value: 0 }, uL: { value: YER.map(function (y) { return new V().fromArray(y.isik); }) }, uLit: { value: [0, 0, 0, 0, 0, 0, 0, 0] }, uStr: { value: [0, 0, 0, 0, 0, 0, 0, 0] },
    uA: { value: gA.t }, uAm: { value: gA.m }, uH: { value: gU.t }, uAy: { value: ay }, uOda: { value: 0 }, uTop: { value: 0 }, uInv: { value: new THREE.Matrix4() }, uKam: { value: new V() }, uSis: { value: new THREE.Vector2(30, 60) }, uPx: { value: 1 }, uAyK: { value: 1 }
  };
  var ORT = [
    "uniform float uT,uOda,uTop,uAyK;uniform vec3 uL[8];uniform float uLit[8];uniform sampler2D uA,uH;uniform mat4 uAm;uniform vec3 uAy,uKam;uniform vec2 uSis;",
    "float ac(vec4 v){return dot(v,vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.));}",
    "float kr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
    "float golge(vec3 p,vec3 n){vec4 s=uAm*vec4(p+n*.05,1.);vec3 q=s.xyz*.5+.5;float a=kr(gl_FragCoord.xy)*6.283,r=0.;for(int i=0;i<6;i++){float f=float(i);vec2 o=vec2(cos(a+f*2.4),sin(a+f*2.4))*sqrt((f+.5)/6.)*.0016;r+=step(q.z-.0018,ac(texture2D(uA,q.xy+o)));}return r/6.;}",
    "float yuk(vec2 u){return 20.-40.*ac(texture2D(uH,u));}",
    "float kuytu(vec3 p){vec2 u=vec2(p.x,-p.z)/25.+.5;float o=0.,a=kr(gl_FragCoord.xy+7.)*6.283;for(int i=0;i<6;i++){float f=float(i),r=.16+f*.17;vec2 d=vec2(cos(a+f*2.4),sin(a+f*2.4))*r;float h=yuk(u+d/25.)-p.y;o+=clamp((h-.04)/(r+.12),0.,1.6)/(1.+r*.7);}return clamp(1.-o*.2,.22,1.);}",
    "vec3 ev(vec3 p,vec3 n,float w){vec3 s=vec3(0.);for(int i=0;i<8;i++){if(uLit[i]<.001)continue;vec3 d=uL[i]-p;float m=dot(d,d);s+=uLit[i]*vec3(1.,.56,.24)*max(0.,(dot(n,d)/sqrt(m)+w)/(1.+w))/(1.+m*.36);}return s*2.35/(1.+uTop*1.15);}",
    "vec3 ton(vec3 c){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}"
  ].join("\n");
  function mat(tip) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uBuk: { value: 0 }, uKen: { value: 0 } }, U), defines: tip,
      vertexShader: "attribute vec3 color;attribute float aE,aH;uniform float uLit[8],uTop;uniform mat4 uInv;uniform float uBuk,uKen;varying vec3 vP,vN,vC,vV;varying float vE,vL,vD;void main(){vec3 p=position,n=normal;\n#ifdef YUNUS\np.y-=uBuk*p.z*p.z;if(p.z<0.)p.y+=uKen*p.z*p.z;n=normalize(n+vec3(0.,0.,2.*uBuk*p.z*n.y));\n#endif\nvec4 w=modelMatrix*vec4(p,1.);vP=(uInv*w).xyz;vN=normalize((uInv*modelMatrix*vec4(n,0.)).xyz);vC=color*color;vE=aE;float l=aH<-2.5?.78+.22*uTop:aH<-.5?uTop:0.;for(int i=0;i<8;i++){if(abs(aH-float(i))<.5)l=uLit[i];}vL=l;vec4 v=viewMatrix*w;vV=normalize((uInv*vec4(cameraPosition-w.xyz,0.)).xyz);vD=-v.z;gl_Position=projectionMatrix*v;}",
      fragmentShader: ORT + "varying vec3 vP,vN,vC,vV;varying float vE,vL,vD;void main(){vec3 n=normalize(vN);\n#ifdef YUNUS\nif(vP.y<-.03)discard;\n#endif\n#ifdef MASA\nvec3 k=normalize(vec3(-.55,.75,.6));float d=max(0.,dot(n,k)*.75+.25);vec3 c=vC*(vec3(1.05,.72,.46)*d*1.25+vec3(.10,.12,.20)*(.6+.4*n.y));float r=pow(1.-max(0.,dot(n,vV)),3.);c+=vec3(.25,.32,.55)*r*.35;vec3 g=vec3(0.,3.,0.)-vP;float m=length(g);c+=vC*vec3(1.,.6,.3)*uTop*max(0.,dot(n,g)/m*.7+.3)*22./(m*m*.12+20.);float s=pow(max(0.,dot(reflect(-k,n),vV)),40.);c+=vec3(1.,.8,.6)*s*.18;gl_FragColor=vec4(ton(c),uOda);\n#else\n" +
        "float g=dot(vC,vec3(.3,.55,.15));float renk=max(vL,uOda*.5);vec3 al=mix(mix(vC,vec3(g)*vec3(.92,.97,1.12),.72),vC,renk);float o=kuytu(vP),s=golge(vP,n);float d=max(0.,dot(n,uAy));vec3 c=al*(vec3(.36,.47,.86)*d*s*1.05*uAyK+vec3(.052,.068,.15)*(.65+.5*n.y)*o);c+=al*ev(vP,n,.35)*(.35+.65*o);c+=al*vec3(1.,.74,.5)*uOda*(max(0.,dot(n,normalize(vec3(-.4,.8,.5))))*.24*(.3+.7*s)+.03*o);" +
        "float r=pow(1.-max(0.,dot(n,vV)),4.);c+=vec3(.16,.24,.5)*r*.4*o;if(vE>.01){vec3 ka=vC*.35+vec3(.1,.15,.3)*r;float ti=.94+.06*sin(uT*2.3+vP.x*7.+vP.z*5.);c=mix(c*.5+ka*.25,vec3(1.,.56,.2)*(1.12*vE+.15)*ti,vL*min(1.,vE));}" +
        "float f=smoothstep(uSis.x,uSis.y,vD)*(1.-uOda);c=mix(c,vec3(.05,.07,.17),f*.75);gl_FragColor=vec4(ton(c),1.);\n#endif\n}"
    });
  }
  var mT = mat({}), mK = mat({}), mY = mat({ YUNUS: 1 }), mM = mat({ MASA: 1 }); mM.transparent = true;
  var sehir = new THREE.Mesh(mh.geo, mT); sehir.frustumCulled = false; KG.add(sehir);

  var su = new THREE.Mesh(new THREE.CircleGeometry(11.28, 90), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: "uniform mat4 uInv;varying vec3 vP,vV;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=(uInv*w).xyz;vV=(uInv*vec4(cameraPosition-w.xyz,0.)).xyz;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}",
    fragmentShader: ORT + "varying vec3 vP,vV;varying float vD;void main(){vec2 p=vP.xz;float t=uT;vec2 g=vec2(0.);g+=vec2(.9,.4)*cos(dot(p,vec2(.9,.4))*2.6+t*.9)*.05;g+=vec2(-.5,.85)*cos(dot(p,vec2(-.5,.85))*4.1+t*1.2)*.05;g+=vec2(.2,-1.)*cos(dot(p,vec2(.2,-1.))*7.3-t*1.5+sin(p.x*2.))*.04;g+=vec2(-.8,-.6)*cos(dot(p,vec2(-.8,-.6))*12.+t*2.1)*.03;vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(vV);float f=.03+.97*pow(1.-max(0.,dot(n,v)),5.);vec3 r=reflect(-v,n);" +
      "vec3 c=vec3(.012,.035,.085)+vec3(.0,.03,.05)*uTop;c=mix(c,mix(vec3(.07,.10,.24),vec3(.10,.12,.20),uOda),f*.8);c+=vec3(.55,.68,1.)*pow(max(0.,dot(r,uAy)),90.)*1.5*(1.-uOda);for(int i=0;i<8;i++){vec3 d=normalize(uL[i]-vP);float k=max(0.,dot(normalize(vec3(r.x,r.y*.42,r.z)),normalize(vec3(d.x,d.y*.42,d.z))));float m=length(uL[i]-vP);c+=uLit[i]*vec3(1.,.55,.22)*(pow(k,70.)*.8/(1.+m*.3)+.022/(1.+m*m*.12))/(1.+uTop*1.4);}" +
      "vec2 u=vec2(p.x,-p.y)/25.+.5;float h=0.;for(int i=0;i<6;i++){float a=float(i)*1.047;h+=step(-.2,yuk(u+vec2(cos(a),sin(a))*(.2+.05*sin(t*.8+p.x*2.+p.y))/25.));}float kp=smoothstep(0.,.5,h/6.)*(1.-step(5.5,h))*(.45+.55*sin(p.x*5.+sin(p.y*6.)+t));c+=vec3(.30,.38,.6)*max(0.,kp)*.35;c*=.75+.25*golge(vP,vec3(0.,1.,0.));gl_FragColor=vec4(ton(c),mix(1.-smoothstep(10.5,11.25,length(p)),1.,uOda));}" })); su.material.transparent = true; su.renderOrder = -6; su.rotation.x = -Math.PI / 2; KG.add(su);

  function yazi(w, h, f) { var c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
  function etiket(w, h, tex, hid, m4, k) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: Object.assign({ uM: { value: tex }, uI: { value: hid }, uK: { value: k || 1 } }, U), transparent: true, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: ORT + "uniform sampler2D uM;uniform float uI,uK;varying vec2 vU;void main(){vec4 t=texture2D(uM,vU);float l=0.;for(int i=0;i<8;i++){if(abs(uI-float(i))<.5)l=uLit[i];}if(uI<-1.)l=uOda;vec3 c=t.rgb*t.rgb;float g=dot(c,vec3(.33));c=mix(vec3(g)*vec3(.13,.16,.28),c*uK,l);gl_FragColor=vec4(ton(c),t.a);}" }));
    if (m4) { m4.decompose(m.position, m.quaternion, m.scale); } return m;
  }
  function yuvar(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function harfDok(ch, z, y) { return yazi(128, 160, function (x, w, h) { x.fillStyle = z; yuvar(x, 4, 4, w - 8, h - 8, 20); x.fill(); x.fillStyle = y; x.font = "900 104px Figtree,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, w / 2, h / 2 + 8); }); }
  var harfler = [], hg = new THREE.Group(); YER[5].harf.decompose(hg.position, hg.quaternion, hg.scale); KG.add(hg);
  "NERDE".split("").forEach(function (c, i) { var m = etiket(0.33, 0.4, harfDok(c, "#cfd6ea", "#2b2540"), 5); m.position.x = (i - 2) * 0.385; m.userData = { y: harfDok("GELDİ".charAt(i), "#4fae6c", "#ffffff"), d: false }; hg.add(m); harfler.push(m); });
  var es = [], eg = new THREE.Group(), em = new THREE.Matrix4().multiplyMatrices(YER[3].m, M(0, YER[3].h + 0.62, 0.66)); em.decompose(eg.position, eg.quaternion, eg.scale); KG.add(eg);
  function kart2(b) { return yazi(160, 220, function (x, w, h) { x.fillStyle = "#fffaf2"; yuvar(x, 2, 2, w - 4, h - 4, 24); x.fill(); x.fillStyle = b ? "#e0567a" : "#6a4fa3"; if (!b) { yuvar(x, 14, 14, w - 28, h - 28, 16); x.fill(); x.fillStyle = "#fffaf2"; x.font = "900 120px Figtree,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", w / 2, h / 2 + 8); return; } x.translate(w / 2, h / 2 - 6); x.beginPath(); x.moveTo(0, 50); x.bezierCurveTo(-90, -14, -44, -74, 0, -30); x.bezierCurveTo(44, -74, 90, -14, 0, 50); x.fill(); }); }
  [-1, 1].forEach(function (k) { var m = etiket(0.52, 0.72, kart2(false), 3); m.position.x = k * 0.33; m.rotation.z = -k * 0.1; m.userData = { y: kart2(true), d: false }; eg.add(m); es.push(m); });
  KG.add(etiket(0.6, 0.94, yazi(192, 300, function (x, w, h) { x.fillStyle = "#e5484d"; yuvar(x, 0, 0, w, h, 26); x.fill(); x.save(); x.translate(w / 2, h / 2); x.rotate(-0.5); x.scale(0.62, 1); x.fillStyle = "#fffaf2"; x.beginPath(); x.arc(0, 0, 122, 0, 7); x.fill(); x.restore(); x.fillStyle = "#e5484d"; x.font = "900 170px Figtree,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("1", w / 2, h / 2 + 8); x.fillStyle = "#fffaf2"; x.font = "900 44px Figtree,Arial,sans-serif"; x.fillText("1", 30, 36); x.fillText("1", w - 30, h - 32); }), 4, YER[4].kart, 1.1));
  var ibre = [0.3, 0.22].map(function (b, i) { var g = new THREE.BoxGeometry(i ? 0.045 : 0.032, b, 0.02); g.translate(0, b / 2 - 0.03, 0); var n = g.attributes.position.count; g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0.3), 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(new Float32Array(n), 1)); g.setAttribute("aH", new THREE.Float32BufferAttribute(new Float32Array(n).fill(6), 1)); var m = new THREE.Mesh(g, mK); m.position.fromArray(YER[6].saat); KG.add(m); return m; });
  ibre[0].rotation.z = -2.1; ibre[1].rotation.z = 0.9;

  var IP = [0, 1, 2, 3, 4, 5, 7], nok = { p: [], s: [], h: [], t: [], c: [] };
  function nokta(p, s, h, t, c) { nok.p.push(p[0], p[1], p[2]); nok.s.push(s); nok.h.push(h); nok.t.push(t); nok.c.push(c[0], c[1], c[2]); }
  KM.parilti.forEach(function (q) { nokta(q, q[3] * 1.5, q[4], 0, [0.26, 0.13, 0.045]); }); KM.fener.forEach(function (q) { nokta(q, q[3] * 1.35, q[4], 0, [0.62, 0.32, 0.11]); nokta(q, q[3] * 0.3, q[4], 0, [1, 0.8, 0.5]); });
  var tel = [], TP = YER[6].tepe, RN = [[1, 0.62, 0.25], [1, 0.42, 0.5], [0.55, 0.7, 1], [1, 0.82, 0.45]];
  IP.forEach(function (h) { var y = YER[h], a = new V(y.x, y.ust - (h === 7 ? 0.55 : h === 2 ? 0.1 : 0.35), y.z), b = new V().fromArray(TP), n = 34, o = null; if (h === 7) a.set(y.fener[0], 3.6, y.fener[2]); if (h === 2) a.set(1.6, 1.85, 0.95);
    for (var i = 0; i <= n; i++) { var t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * (0.5 + a.distanceTo(b) * 0.09); if (o) tel.push(o.x, o.y, o.z, p.x, p.y, p.z); o = p; if (i && i < n) { var c = RN[i % 4]; nokta([p.x, p.y - 0.05, p.z], 0.6, h, t, [c[0] * 0.75, c[1] * 0.75, c[2] * 0.75]); nokta([p.x, p.y - 0.05, p.z], 0.17, h, t, [1, 0.95, 0.85]); } } });
  var tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(tel, 3)); KG.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0x1b2340, transparent: true, opacity: 0.55 })));
  var ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.Float32BufferAttribute(nok.p, 3)); ng.setAttribute("aS", new THREE.Float32BufferAttribute(nok.s, 1)); ng.setAttribute("aH", new THREE.Float32BufferAttribute(nok.h, 1)); ng.setAttribute("aT", new THREE.Float32BufferAttribute(nok.t, 1)); ng.setAttribute("color", new THREE.Float32BufferAttribute(nok.c, 3));
  var np = new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float aS,aH,aT;attribute vec3 color;uniform float uLit[8],uStr[8],uPx,uT;varying vec3 vC;void main(){float l=0.,s=0.;for(int i=0;i<8;i++){if(abs(aH-float(i))<.5){l=uLit[i];s=uStr[i];}}if(aT>0.)l=smoothstep(0.,.04,s-aT)*(.72+.28*sin(uT*2.+aT*60.+aH*3.));vC=color*l;vec4 v=modelViewMatrix*vec4(position,1.);v.xyz+=normalize(-v.xyz)*.25;gl_Position=l<.003?vec4(2.,2.,2.,1.):projectionMatrix*v;gl_PointSize=max(2.,aS*uPx/-v.z);}",
    fragmentShader: "varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vC*(a*a*a*.9+smoothstep(.22,.0,d)*.35),1.);}" })); np.frustumCulled = false; KG.add(np);

  var isin = new THREE.Mesh((function () { var g = new THREE.CylinderGeometry(1.5, 0.06, 13, 28, 1, true); g.translate(0, 6.5, 0); g.rotateX(Math.PI / 2); return g; })(), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying float vZ,vF;void main(){vZ=position.z/13.;vec3 n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);vF=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}", fragmentShader: "uniform float uLit[8];varying float vZ,vF;void main(){float a=pow(1.-vZ,2.2)*vF*vF*uLit[7]*.42;gl_FragColor=vec4(vec3(1.,.8,.5)*a,1.);}" })); isin.position.fromArray(YER[7].fener); isin.rotation.order = "YXZ"; KG.add(isin);

  function buhar(x, y, z, w, h, g, hid) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: Object.assign({ uI: { value: hid } }, U), transparent: true, depthWrite: false, vertexShader: "varying vec2 vU;void main(){vU=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}", fragmentShader: "uniform float uT,uOda,uI,uLit[8];varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float l=uI<0.?uOda:uLit[1];vec2 u=vU;u.x+=(n(vec2(u.y*2.2-uT*.35,3.))-.5)*.5*u.y;float a=n(vec2(u.x*4.,u.y*2.6-uT*.55))*n(vec2(u.x*7.+4.,u.y*4.-uT*.8));a*=smoothstep(.5,.12,abs(u.x-.5))*smoothstep(0.,.16,u.y)*smoothstep(1.,.35,u.y);gl_FragColor=vec4(vec3(1.,.95,.92),a*.85*l);}" })); m.position.set(x, y + h / 2, z); g.add(m); return m; }
  buhar(YER[1].buhar[0], YER[1].buhar[1], YER[1].buhar[2], 0.9, 1.5, KG, 1);

  function Kedi(mt, g) {
    var k = KM.kedi(), o = new THREE.Group(), b = new THREE.Group(), self = { o: o, bas: b, don: 0, goz: 0, bk: 2 }; o.rotation.order = b.rotation.order = "YXZ"; o.add(new THREE.Mesh(k.govde, mt)); b.position.set(0, 0.6, 0.1); b.add(new THREE.Mesh(k.bas, mt)); self.g = new THREE.Mesh(k.goz, mt); self.k = new THREE.Mesh(k.kapali, mt); self.k.visible = false; b.add(self.g); b.add(self.k); b.add(new THREE.Mesh(k.berre, mt)); o.add(b); self.ku = new THREE.Mesh(k.kuyruk, mt); self.ku.position.set(0, 0.12, -0.18); o.add(self.ku); g.add(o);
    self.tik = function (t, dt) { self.bk -= dt; var kp = self.uyku || self.bk < 0.13; if (self.bk < 0) self.bk = 1.6 + Math.random() * 3.4; self.g.visible = !kp; self.k.visible = kp; self.ku.rotation.y = Math.sin(t * 1.7) * 0.35; self.ku.rotation.z = Math.sin(t * 1.1) * 0.12; b.rotation.z = Math.sin(t * 0.7) * 0.05; o.children[0].scale.y = 1 + Math.sin(t * 2.1) * 0.012; };
    return self;
  }
  var KY = { bas: [-1.95, 0.35, 3.05], 0: [-4.0, 0.35, 2.6], 1: [4.0, 0.35, 2.75], 2: [-1.8, 0.35, 2.35], 3: [-3.0, 1.05, 0.55], 4: [2.95, 1.05, 0.6], 5: [-0.4, 1.9, -1.1], 6: [0.95, 3.8, -4.5], 7: [-2.9, 0.35, 3.1] };
  var kedi = Kedi(mK, KG), KS = 1.15; kedi.o.scale.setScalar(KS); kedi.o.position.fromArray(KY.bas); kedi.o.rotation.y = 0.35; var hop = null;
  function kediGit(k) { var a = kedi.o.position.clone(), b = new V().fromArray(KY[k]), n = Math.max(2, Math.min(6, Math.round(a.distanceTo(b) / 1.5))); hop = { a: a, b: b, n: n, t: 0, s: n * 0.34, e: -1 }; }
  function kediTik(t, dt) {
    kedi.tik(t, dt); if (!hop) return; hop.t += dt; var u = Math.min(1, hop.t / hop.s), k = u * hop.n, i = Math.min(hop.n - 1, Math.floor(k)), f = k - i, e = f * f * (3 - 2 * f), p = kedi.o.position, w = (i + e) / hop.n; if (i !== hop.e) { hop.e = i; S.ef("hop"); }
    p.lerpVectors(hop.a, hop.b, w); p.y = lerp(hop.a.y, hop.b.y, smooth(0, 1, w)) + Math.sin(f * Math.PI) * 0.62; kedi.o.rotation.y = Math.atan2(hop.b.x - hop.a.x, hop.b.z - hop.a.z); var q = Math.sin(f * Math.PI); kedi.o.scale.set(KS * (1 - q * 0.08), KS * (1 + q * 0.14 - (f < 0.12 ? 0.12 : 0)), KS * (1 - q * 0.05)); kedi.o.rotation.x = (0.5 - f) * -0.5 * q;
    if (u >= 1) { hop = null; kedi.o.scale.setScalar(KS); kedi.o.rotation.x = 0; kedi.hedef = 0.2; }
  }

  var yu = new THREE.Mesh(KM.yunus(), mY); yu.scale.setScalar(0.82); yu.rotation.order = "YXZ"; yu.visible = false; yu.frustumCulled = false; KG.add(yu); var yh = null;
  function atla(x0, z0, x1, z1, y, s, bek) { yh = { m: "a", a: new V(x0, 0, z0), b: new V(x1, 0, z1), h: y, s: s || 1.5, t: -(bek || 0), c: 0 }; }
  function bak(x, z, s) { yh = { m: "b", a: new V(x, 0, z), s: s || 4, t: 0, c: 0 }; }
  function yunusTik(dt, t) {
    if (!yh) { yu.visible = false; return; } yh.t += dt; if (yh.t < 0) return; var u = yh.t / yh.s, p = yu.position; if (u >= 1) { yh = yh.son ? yh.son() : null; return; } yu.visible = true;
    if (yh.m === "a") {
      p.lerpVectors(yh.a, yh.b, u); var k = u * 2 - 1, H = yh.h + 1.1; p.y = H * (1 - k * k) - 1.1; var yy = Math.atan2(yh.b.x - yh.a.x, yh.b.z - yh.a.z), L = yh.a.distanceTo(yh.b); yu.rotation.y = yy; yu.rotation.x = Math.atan2(4 * H * k, L); yu.rotation.z = Math.sin(u * 3.14) * 0.25; mY.uniforms.uBuk.value = 0.22 * Math.sin(u * 3.14); mY.uniforms.uKen.value = Math.sin(yh.t * 13) * 0.12;
      if (!yh.c && p.y > -0.15) { yh.c = 1; S.ef("sicrama"); S.ef("yunus"); sicra(p.x, p.z, 26); } if (yh.c === 1 && u > 0.6 && p.y < 0.1) { yh.c = 2; sicra(p.x, p.z, 40); }
    } else { var g = smooth(0, 0.14, u) * (1 - smooth(0.86, 1, u)); p.set(yh.a.x, -1.3 + g * 1.02 + Math.sin(t * 2.2) * 0.05, yh.a.z); yu.rotation.set(-0.7, 0.95 * Math.cos(smooth(0.3, 0.72, u) * 3.1416), Math.sin(t * 1.3) * 0.1); mY.uniforms.uBuk.value = -0.1; mY.uniforms.uKen.value = 0; if (!yh.c && u > 0.05) { yh.c = 1; sicra(p.x, p.z, 10); S.ef("yunus"); } }
  }

  var KN = 1000, kp = new Float32Array(KN * 3), kv = new Float32Array(KN * 3), kb = new Float32Array(KN), firtina = 0;
  function karKoy(i, ust) { var a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 10.6, y = ust ? Math.sqrt(Math.max(0, GR * GR * 0.94 - r * r)) + GY - 0.2 : Math.random() * 15; var L = Math.sqrt(Math.max(0, GR * GR * 0.94 - r * r)) + GY - 0.2; kp[i * 3] = Math.cos(a) * r; kp[i * 3 + 1] = Math.min(y, L); kp[i * 3 + 2] = Math.sin(a) * r; kv[i * 3] = kv[i * 3 + 1] = kv[i * 3 + 2] = 0; }
  for (var qi = 0; qi < KN; qi++) { karKoy(qi); kb[qi] = 0.05 + Math.pow(Math.random(), 3) * 0.11; }
  var kg = new THREE.BufferGeometry(); kg.setAttribute("position", new THREE.BufferAttribute(kp, 3)); kg.setAttribute("aS", new THREE.BufferAttribute(kb, 1));
  var NOK_V = "attribute float aS;uniform float uPx;varying float vA;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float s=aS*uPx/-v.z;vA=min(1.,s/2.2);gl_PointSize=max(2.2,s);}";
  var karN = new THREE.Points(kg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: NOK_V, fragmentShader: "varying float vA;uniform float uTop;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(.72,.8,1.),vec3(1.,.96,.92),uTop),smoothstep(1.,.25,d)*vA*.85);}" })); karN.frustumCulled = false; KG.add(karN);
  function karTik(dt, t) {
    firtina = Math.max(0, firtina - dt * 0.32); var f = firtina * firtina, i, n = KN * 3, dg = Math.min(1, dt * 1.3);
    for (i = 0; i < n; i += 3) {
      var x = kp[i], y = kp[i + 1] - GY, z = kp[i + 2], j = i * 0.37, hx = Math.sin(t * 0.6 + j) * 0.24, hz = Math.cos(t * 0.5 + j * 1.3) * 0.24, hy = -0.5 - kb[i / 3] * 3.4;
      if (f > 0.002) { hx += (-z * 0.55 + Math.sin(y * 0.9 + t * 3 + j) * 3.2) * f; hz += (x * 0.55 + Math.cos(y * 0.8 + t * 2.6 + j) * 3.2) * f; hy += (Math.sin(x * 0.7 + t * 2.2 + j * 0.2) * 5 + 2.6) * f; }
      kv[i] += (hx - kv[i]) * dg; kv[i + 1] += (hy - kv[i + 1]) * dg; kv[i + 2] += (hz - kv[i + 2]) * dg; x += kv[i] * dt; y += kv[i + 1] * dt; z += kv[i + 2] * dt;
      var r = Math.sqrt(x * x + y * y + z * z), L = GR * 0.97; if (r > L) { var q = L / r; x *= q; y *= q; z *= q; kv[i] *= 0.4; kv[i + 1] *= 0.4; kv[i + 2] *= 0.4; }
      kp[i] = x; kp[i + 1] = y + GY; kp[i + 2] = z; if (kp[i + 1] < 0.05) { if (f > 0.05) { kv[i + 1] = 7 * f * Math.random(); kp[i + 1] = 0.1; } else karKoy(i / 3, true); }
    }
    kg.attributes.position.needsUpdate = true;
  }
  var DN = 320, dp = new Float32Array(DN * 3).fill(-50), dv = new Float32Array(DN * 3), dm = new Float32Array(DN), dc = new Float32Array(DN * 3), ds = new Float32Array(DN), di = 0, dg2 = new THREE.BufferGeometry(); dg2.setAttribute("position", new THREE.BufferAttribute(dp, 3)); dg2.setAttribute("aS", new THREE.BufferAttribute(ds, 1)); dg2.setAttribute("color", new THREE.BufferAttribute(dc, 3));
  var dN = new THREE.Points(dg2, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute vec3 color;varying vec3 vC;" + NOK_V.replace("void main(){", "void main(){vC=color;"), fragmentShader: "varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*smoothstep(1.,.1,d)*vA,1.);}" })); dN.frustumCulled = false; KG.add(dN);
  function zerre(x, y, z, vx, vy, vz, om, c, s) { var i = di * 3; di = (di + 1) % DN; dp[i] = x; dp[i + 1] = y; dp[i + 2] = z; dv[i] = vx; dv[i + 1] = vy; dv[i + 2] = vz; dm[i / 3] = om; ds[i / 3] = s; dc[i] = c[0]; dc[i + 1] = c[1]; dc[i + 2] = c[2]; }
  function sicra(x, z, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, h = Math.random(); zerre(x + Math.cos(a) * 0.25, 0.05, z + Math.sin(a) * 0.25, Math.cos(a) * (0.5 + h), 1.4 + Math.random() * 2.4, Math.sin(a) * (0.5 + h), 0.9, [0.45, 0.58, 0.8], 0.1 + Math.random() * 0.1); } }
  function kivilcim(p, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, r = 0.8 + Math.random() * 1.4; zerre(p.x, p.y, p.z, Math.cos(a) * r, 0.8 + Math.random() * 1.8, Math.sin(a) * r, 1.1, [1, 0.62, 0.25], 0.16); } }
  function havai() { var x = (Math.random() - 0.5) * 11, y = 9.5 + Math.random() * 3, z = -3 + Math.random() * 4, c = RN[Math.floor(Math.random() * 4)]; for (var i = 0; i < 80; i++) { var a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = 2.4 + Math.random() * 0.5; zerre(x, y, z, Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r + 0.5, Math.sin(b) * Math.sin(a) * r, 1.6, c, 0.22); } S.ef("patla"); }
  function zerreTik(dt) { for (var i = 0; i < DN; i++) { if (dm[i] <= 0) continue; dm[i] -= dt; var k = i * 3; dv[k + 1] -= 4.2 * dt; dp[k] += dv[k] * dt; dp[k + 1] += dv[k + 1] * dt; dp[k + 2] += dv[k + 2] * dt; if (dm[i] <= 0 || dp[k + 1] < -0.1) { dm[i] = 0; dp[k + 1] = -50; } if (dm[i] < 0.4) { dc[k] *= 0.93; dc[k + 1] *= 0.93; dc[k + 2] *= 0.93; } } dg2.attributes.position.needsUpdate = dg2.attributes.aS.needsUpdate = dg2.attributes.color.needsUpdate = true; }

  var gok = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform float uOda,uT,uTop;varying vec3 vD;float h(float n){return fract(sin(n*127.1)*43758.5);}float bx(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}void main(){vec3 d=normalize(vD);vec2 q=vec2(atan(d.x,-d.z),d.y/max(.2,length(d.xz)));" +
      "vec3 g=mix(vec3(.075,.09,.215),vec3(.018,.025,.08),smoothstep(-.02,.7,q.y));g+=vec3(.10,.065,.13)*exp(-abs(q.y)*7.)*(.6+uTop*.7);g=mix(g,vec3(.014,.026,.066),smoothstep(.0,-.12,q.y));" +
      "vec3 o=mix(vec3(.105,.06,.055),vec3(.20,.12,.10),smoothstep(-.5,.6,q.y+q.x*.25));q*=1.75;vec2 w=q-vec2(-.05,.36);float pn=bx(w,vec2(0.),vec2(.25,.33),.022);vec3 dis=mix(vec3(.16,.24,.45),vec3(.05,.08,.2),smoothstep(-.3,.35,w.y));for(int i=0;i<9;i++){float f=float(i);float e=bx(w,vec2(-.27+f*.066,-.33),vec2(.03,.05+.13*h(f+3.)),.012);dis=mix(dis,vec3(.035,.05,.12),e*.8);}for(int i=0;i<14;i++){float f=float(i);vec2 c=vec2(h(f)*.48-.24,mod(h(f+9.)*.7-uT*(.012+.012*h(f+4.)),.7)-.35);dis+=vec3(.5,.55,.65)*smoothstep(.012,.004,length(w-c))*.4;}for(int i=0;i<10;i++){float f=float(i);vec2 c=vec2(h(f+40.)*.46-.23,-.32+h(f+50.)*.15);dis+=vec3(.9,.55,.25)*smoothstep(.017,.012,length(w-c))*.22;}" +
      "float ce=max(bx(w,vec2(0.),vec2(.012,.36),.012),bx(w,vec2(0.,.07),vec2(.27,.011),.012));float cv=bx(w,vec2(0.),vec2(.275,.355),.02);o=mix(o,vec3(.30,.23,.19),cv);o=mix(o,dis,pn*(1.-ce));o+=vec3(.05,.08,.16)*exp(-length(w)*3.)*.5;" +
      "for(int i=0;i<26;i++){float f=float(i);float x=-.72+f*.06;vec2 c=vec2(x,.83-.13*abs(sin(f*.52+.4))+.02*h(f));float r=.016+.007*h(f+2.);vec3 k=mix(vec3(1.,.6,.25),vec3(1.,.4,.42),step(.6,h(f+7.)));float l=length(q-c);o+=k*(smoothstep(r,r*.72,l)*.5+.012/(.02+l*l*60.)*.10)*(.7+.3*sin(uT*1.4+f*2.));}" +
      "vec3 c=mix(g,o,uOda);gl_FragColor=vec4(pow(c,vec3(1./1.35)),1.);}" })); gok.renderOrder = -10; gok.frustumCulled = false; sah.add(gok);

  var ms = KM.masa(), mz = ms.Z, mm = new THREE.Mesh(ms.geo, mM); mm.frustumCulled = false; mm.renderOrder = -3; MG.add(mm);
  var plan = yazi(1024, 760, function (x, w, h) {
    x.fillStyle = "#2f5794"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(255,255,255,.13)"; x.lineWidth = 1; for (var i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (i = 0; i < h; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 4; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 2.5; KM.KAT.forEach(function (k) { x.beginPath(); x.ellipse(360 + k.x * 30, 340 + k.z * 30, k.a * 30, k.b * 30, 0, 0, 7); x.stroke(); }); YER.forEach(function (y) { x.strokeRect(360 + y.x * 30 - 22, 340 + y.z * 30 - 16, 44, 32); });
    x.fillStyle = "#2f5794"; x.fillRect(250, 456, 470, 276); x.strokeRect(250, 456, 470, 276); x.fillStyle = "#fff"; x.font = "700 35px Figtree,Arial"; ["PROJE  Queen Games Mah.", "ÇİZEN  Nunu", "KONTROL  Mimar Büş", "RUHSAT  yok", "ÖLÇEK  göz kararı"].forEach(function (s, i) { x.fillText(s, 270, 497 + i * 54, 432); if (i) { x.beginPath(); x.moveTo(250, 458 + i * 54); x.lineTo(720, 458 + i * 54); x.stroke(); } });
  });
  var mas = new THREE.Mesh(new THREE.PlaneGeometry(420, 260), new THREE.ShaderMaterial({ uniforms: Object.assign({ uM: { value: plan } }, U), vertexShader: "varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: ORT + "uniform sampler2D uM;varying vec3 vP;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kr(i),kr(i+vec2(1,0)),f.x),mix(kr(i+vec2(0,1)),kr(i+vec2(1,1)),f.x),f.y);}float gl(vec2 p,vec2 c,float r,float y){return 1.-y*(1.-smoothstep(r*.75,r*1.55,length(p-c)));}void main(){vec2 p=vP.xz;float tb=floor(p.y/13.+.3),dm=n(vec2(p.x*.045+tb*9.,p.y*1.7))*.6+n(vec2(p.x*.16+tb*5.,p.y*5.))*.4;vec3 a=mix(vec3(.17,.085,.045),vec3(.36,.2,.105),dm);a*=.55+.45*smoothstep(0.,.05,abs(fract(p.y/13.+.3)-.5)*-1.+.5);vec2 q=p-vec2(2.,15.5);float k=.13;q=vec2(cos(k)*q.x-sin(k)*q.y,sin(k)*q.x+cos(k)*q.y)/vec2(44.,32.)+.5;q.y=1.-q.y;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 t=texture2D(uM,q).rgb;a=t*t*.95;}" +
      "float s=gl(p,vec2(1.2,-1.),10.6,.8)*gl(p,vec2(16.8,-13.6),6.6,.75)*gl(p,vec2(-13.5,-9.6),5.2,.75)*gl(p,vec2(6.,-22.),9.,.6);float l=.24+.95*exp(-dot(p-vec2(-16.,4.),p-vec2(-16.,4.))*.0007);vec3 c=a*(vec3(1.05,.7,.43)*l*s+vec3(.05,.06,.1));float r=length(p);c+=a*vec3(1.,.55,.24)*uTop*1.5*smoothstep(34.,9.,r)*(.55+.45*s);gl_FragColor=vec4(ton(c),uOda);}" })); mas.material.transparent = true; mas.renderOrder = -4; mas.rotation.x = -Math.PI / 2; mas.position.set(0, mz, -40); MG.add(mas);
  var plk = new THREE.Mesh(new THREE.CylinderGeometry(9.02, 9.02, 1.75, 40, 1, true, -0.62, 1.24), new THREE.ShaderMaterial({ transparent: true, uniforms: Object.assign({ uM: { value: yazi(1024, 160, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#f3d489"); g.addColorStop(0.5, "#d9a845"); g.addColorStop(1, "#b98527"); x.fillStyle = g; yuvar(x, 4, 4, w - 8, h - 8, 30); x.fill(); x.strokeStyle = "#8a5f1c"; x.lineWidth = 4; yuvar(x, 18, 18, w - 36, h - 36, 20); x.stroke(); x.fillStyle = "#4d3208"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 62px 'Young Serif',Georgia,serif"; x.fillText("Queen Games Mahallesi · Nüfus 2", w / 2, h / 2 + 4, w - 90); }) } }, U), vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D uM;uniform float uOda;varying vec2 vU;void main(){vec4 t=texture2D(uM,vU);float k=.62+.5*exp(-pow((vU.x-.34)*4.,2.));gl_FragColor=vec4(t.rgb*k,t.a*uOda);}" })); plk.position.y = mz + 2.45; plk.renderOrder = -2; MG.add(plk);
  buhar(15.5, mz + 13, -13, 13, 20, MG, -2);
  var dev = Kedi(mM, MG), DS = 33; dev.o.scale.setScalar(DS); dev.o.position.set(5, mz - 34, -25); dev.o.rotation.y = -0.16; dev.o.traverse(function (o) { o.renderOrder = -3.5; }); dev.cik = 0;

  function cam(yuz) { return new THREE.Mesh(new THREE.SphereGeometry(GR, 64, 44), new THREE.ShaderMaterial({ uniforms: U, side: yuz, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "varying vec3 vN,vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: "uniform float uOda,uTop;varying vec3 vN,vV;float bx(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}void main(){vec3 n=normalize(vN),v=normalize(vV);" + (yuz === THREE.BackSide ? "n=-n;" : "") + "float f=pow(1.-max(0.,dot(n,v)),3.2);vec3 r=reflect(-v,n);vec2 q=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)));vec3 c=vec3(.42,.52,.78)*f*.75+vec3(1.,.62,.32)*pow(1.-max(0.,dot(n,v)),7.)*.55;" + (yuz === THREE.BackSide ? "c*=.45;" : "float p=bx(q,vec2(-.95,.62),vec2(.24,.3),.02)*(1.-max(bx(q,vec2(-.95,.62),vec2(.018,.4),.008),bx(q,vec2(-.95,.66),vec2(.3,.016),.008)));c+=vec3(1.,.86,.68)*p*.30;c+=vec3(.6,.75,1.)*bx(q,vec2(1.2,.5),vec2(.05,.42),.05)*.12;") + "float a=clamp(f*.32,0.,1.);gl_FragColor=vec4(c*uOda,a*uOda);}" })); }
  var c1 = cam(THREE.BackSide), c2 = cam(THREE.FrontSide); c1.position.y = c2.position.y = GY; c1.renderOrder = -5; c2.renderOrder = 20; MG.add(c1); MG.add(c2);

  var W = 1, H = 1, tavan = 2, durum = "bekle", T = 0, olcek = 1;
  function boyut() { W = innerWidth; H = innerHeight; var d = Math.min(window.devicePixelRatio || 1, tavan) * olcek; ren.setPixelRatio(d); ren.setSize(W, H, false); kam.aspect = W / H; kam.updateProjectionMatrix(); U.uPx.value = H * d / (2 * Math.tan(kam.fov * Math.PI / 360)); }
  addEventListener("resize", boyut); boyut();
  var ort = 17, yavas = 0, onceki = 0;
  function kare(t) { var d = t - onceki; onceki = t; if (d <= 0 || d > 250) return; ort += (d - ort) * 0.07; yavas = ort > 24 ? yavas + d : Math.max(0, yavas - d); if (yavas > 1300 && olcek > 0.5) { yavas = 0; ort = 17; olcek -= 0.18; boyut(); } }

  var KA = { t: new V(0, 1.6, -1), y: 0.1, e: 0.2, w: 11, h: 9, k: 0 }, sek = null, el = { y: 0, e: 0, vy: 0 }, sar = 0;
  function uzak(w, h) { var a = Math.tan(kam.fov * Math.PI / 360); return Math.max(w / (2 * a * kam.aspect), h / (2 * a)); }
  function git(s, sure, egri) { sek = { a: { t: KA.t.clone(), y: KA.y, e: KA.e, w: KA.w, h: KA.h, k: KA.k }, b: s, t: 0, s: sure || 1.4, eg: egri }; }
  function koy(s) { KA.t.set(s.t[0], s.t[1], s.t[2]); KA.y = s.y; KA.e = s.e; KA.w = s.w; KA.h = s.h; KA.k = s.k || 0; sek = null; }
  function kamTik(dt) {
    if (sek) { sek.t += dt; var u = Math.min(1, sek.t / sek.s), e = sek.eg === "duz" ? u : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = sek.a, b = sek.b; KA.t.set(lerp(a.t.x, b.t[0], e), lerp(a.t.y, b.t[1], e), lerp(a.t.z, b.t[2], e)); KA.y = lerp(a.y, b.y, e); KA.e = lerp(a.e, b.e, e); KA.w = a.w * Math.pow(b.w / a.w, e); KA.h = a.h * Math.pow(b.h / a.h, e); KA.k = lerp(a.k, b.k || 0, e); if (u >= 1) sek = null; }
    if (!surukle) { if (durum === "yak") { el.y *= Math.pow(0.25, dt); el.e *= Math.pow(0.2, dt); } }
    var d = uzak(KA.w, KA.h), y = KA.y + (durum === "kure" ? 0 : el.y) + Math.sin(T * 0.23) * 0.012, e = Math.max(0.03, Math.min(1.2, KA.e + el.e + Math.sin(T * 0.31) * 0.006)); kam.position.set(KA.t.x + Math.sin(y) * Math.cos(e) * d, KA.t.y + Math.sin(e) * d, KA.t.z + Math.cos(y) * Math.cos(e) * d); kam.lookAt(KA.t.x, KA.t.y + KA.k * d, KA.t.z); U.uSis.value.set(d + 7, d + 34);
  }

  var LIT = [0, 0, 0, 0, 0, 0, 0, 0], YAK = [];
  function yak(i, hemen) { if (LIT[i]) return; LIT[i] = 1; if (hemen) { U.uLit.value[i] = 1; U.uStr.value[i] = 1.1; } else YAK.push({ i: i, t: 0 }); }
  function isikTik(dt) {
    YAK = YAK.filter(function (y) { y.t += dt; var t = y.t, f = t < 0.08 ? 0.7 : t < 0.18 ? 0.1 : t < 0.26 ? 0.9 : t < 0.34 ? 0.35 : 1; U.uLit.value[y.i] = f * (t < 0.34 ? 1 : 1 + 0.35 * Math.exp(-(t - 0.34) * 3)); U.uStr.value[y.i] = Math.max(0, (t - 0.5) / 1.5) * 1.1; if (t > 2.6) { U.uLit.value[y.i] = 1; U.uStr.value[y.i] = 1.1; return false; } return true; });
    var s = 0; U.uLit.value.forEach(function (x) { s += Math.min(1, x); }); U.uTop.value = s / 8;
    if (LIT[6]) { ibre[0].rotation.z -= dt * (saatH > 0 ? 14 : 0.6); ibre[1].rotation.z -= dt * (saatH > 0 ? 1.2 : 0.05); saatH -= dt; }
    if (LIT[5]) harfler.forEach(function (m, i) { harfT += dt / 5; var u = Math.max(0, Math.min(1, (harfT - 0.45 - i * 0.16) / 0.42)); m.scale.y = Math.max(0.03, Math.abs(Math.cos(u * Math.PI))); if (u > 0.5 && !m.userData.d) { m.userData.d = true; m.material.uniforms.uM.value = m.userData.y; S.ef("tik"); } });
    if (LIT[3]) { esT += dt; es.forEach(function (m, i) { var u = Math.max(0, Math.min(1, (esT - 0.9 - i * 0.55) / 0.45)); m.scale.x = Math.max(0.03, Math.abs(Math.cos(u * Math.PI))); if (u > 0.5 && !m.userData.d) { m.userData.d = true; m.material.uniforms.uM.value = m.userData.y; S.ef("tik"); } }); }
    isin.rotation.y = T * 0.55 + 1.4; isin.rotation.x = -0.03;
  }
  var saatH = 0, harfT = 0, esT = 0;

  var yz = $("yazi"), yzT = 0;
  function soyle(a, b, sure) { yz.classList.remove("var"); clearTimeout(yzT); setTimeout(function () { yz.innerHTML = ""; var p = document.createElement("p"); p.textContent = a; yz.appendChild(p); if (b) { var s = document.createElement("small"); s.textContent = b; yz.appendChild(s); } yz.classList.add("var"); }, 140); if (sure) yzT = setTimeout(function () { yz.classList.remove("var"); }, sure * 1000); }
  function sus() { clearTimeout(yzT); yz.classList.remove("var"); }

  var FILM = [
    { s: 5.4, a: { t: [0.6, 0.7, 2.6], y: 0.75, e: 0.06, w: 6.6, h: 5.4 }, b: { t: [-0.4, 1.7, 0.6], y: 0.25, e: 0.13, w: 8.6, h: 8 }, f: function () { S.bozukKutu(); son(1.0, function () { soyle("Queen Games Mahallesi", "Nüfus: 2"); }); } },
    { s: 3.4, a: { t: [0.2, 2.2, -1.6], y: -0.45, e: 0.24, w: 6.4, h: 6 }, b: { t: [0.2, 2.5, -1.8], y: -0.3, e: 0.22, w: 5.8, h: 5.4 }, f: function () { soyle("Bir süredir: 0", ""); } },
    { s: 6.0, a: { t: [-1.95, 0.9, 3.05], y: 0.3, e: 0.1, w: 1.75, h: 1.7 }, b: { t: [-1.95, 0.88, 3.05], y: 0.34, e: 0.1, w: 1.55, h: 1.5 }, f: function () { kedi.hedef = 0.32; son(0.5, function () { soyle("Kedi bunu hiç kişisel algılamadı."); }); son(2.7, function () { S.sus(); kedi.hedef = 3.35; }); son(3.9, function () { S.ef("miyav"); }); } },
    { s: 4.6, a: { t: [-5.0, 2.5, 1.25], y: 0.62, e: 0.32, w: 2.7, h: 2.5 }, b: { t: [-5.0, 2.55, 1.25], y: 0.4, e: 0.36, w: 2.5, h: 2.3 }, f: function () { soyle("Meyveler kendi aralarında birleşmeyi denedi.", "Olmadı."); } },
    { s: 4.4, a: { t: [0.15, 0.62, 2.0], y: -0.5, e: 0.3, w: 1.9, h: 1.7 }, b: { t: [0.2, 0.62, 2.1], y: -0.3, e: 0.26, w: 1.6, h: 1.4 }, f: function () { soyle("Piyon hâlâ hamle bekliyor.", "Beklemiyormuş gibi yapıyor."); } },
    { s: 5.8, a: { t: [1.7, 0.35, 6.9], y: 0.1, e: 0.09, w: 2.9, h: 2.6 }, b: { t: [1.7, 0.35, 6.9], y: 0.2, e: 0.08, w: 2.6, h: 2.3 }, f: function () { bak(1.7, 6.9, 5.4); son(1.2, function () { soyle("Yunus iyi olduğunu söylüyor.", "Kimse inanmıyor."); }); } },
    { s: 6.4, a: { t: [0, 2.6, -0.6], y: -0.1, e: 0.2, w: 10.4, h: 9.5 }, b: { t: [0, 2.3, -0.4], y: 0, e: 0.3, w: 12.2, h: 11.5 }, f: function () { S.sus(); $("baslik").classList.add("var"); son(4.9, function () { $("baslik").classList.remove("var"); }); } }
  ];
  var GENEL = { t: [0, 2.15, 0.2], y: 0, e: 0.33, w: 12.4, h: 12.2 };
  var ISLER = [], fi = -1, ft = 0;
  function son(s, f) { ISLER.push({ t: T + s, f: f }); }
  function isTik() { for (var i = 0; i < ISLER.length; i++) if (ISLER[i].t <= T) { var f = ISLER.splice(i, 1)[0].f; i--; f(); } }
  function sahneGec() { fi++; if (fi >= FILM.length) { yakmaya(); return; } var s = FILM[fi]; ft = s.s; $("perde").classList.add("kes"); setTimeout(function () { $("perde").classList.remove("kes"); }, 170); sus(); koy(s.a); git(s.b, s.s + 0.4, "duz"); s.f(); }

  var SOZ = [
    ["Peki Madem", "Meyveler seni görünce toparlandı. Kâse artık resmen açık."],
    ["Kahveci", "Ocağı hiç kapatmamış. Americano sıcak, nasıl olduğunu sorma."],
    ["Satranç", "Piyon “hiç beklemedim” dedi. Şah arkadan güldü."],
    ["Hafıza Düellosu", "Seni unutmamış. Zaten tek işi bu."],
    ["UNO", "Elinde tek kart kalmış. Duyan olmayınca “uno” dememiş."],
    ["Günün Kelimesi", "Haftalardır NERDE yazıyormuş. Az önce değişti."],
    ["Sayı Düellosu", "Saat durmuştu, şimdi acele ediyor. Sayı da tutmuş, söylemiyor."],
    ["Kız Kulesi", "Fener yandı. Yunus’u tutana aşk olsun."]];
  var YAKIN = [{ t: [-5.0, 1.75, 1.6], y: 0.32, e: 0.2, w: 4.1, h: 4.4 }, { t: [5.0, 1.75, 1.6], y: -0.32, e: 0.2, w: 4.1, h: 4.4 }, { t: [0, 0.9, 2.1], y: 0.35, e: 0.42, w: 3.9, h: 3.4 }, { t: [-3.6, 2.4, 0], y: 0.24, e: 0.16, w: 4.1, h: 4.6 }, { t: [3.7, 2.9, 0], y: -0.24, e: 0.16, w: 4.2, h: 4.8 }, { t: [-1.35, 3.15, -1.6], y: 0.05, e: 0.17, w: 3.7, h: 4 }, { t: [0.1, 5.9, -5.4], y: 0.12, e: 0.14, w: 4.6, h: 6 }, { t: [-3.6, 1.5, 5.6], y: 0.28, e: 0.12, w: 7.6, h: 6.4 }];
  function sayi() { return LIT.reduce(function (a, b) { return a + b; }, 0); }
  function yakmaya() {
    durum = "yak"; fi = 99; ISLER = []; document.body.className = "yak"; $("baslik").classList.remove("var"); kedi.hedef = 0.35; git(GENEL, 2.4); S.ef("salter"); son(1.3, function () { soyle("Şalter sende.", "Evlere dokun, ışıkları tek tek yak."); }); isaretKur();
  }
  var isr = [];
  function isaretKur() { var k = $("isaret"); k.innerHTML = ""; isr = YER.map(function (y, i) { var b = document.createElement("button"); b.type = "button"; b.className = "nk"; b.setAttribute("aria-label", SOZ[i][0] + " ışığını yak"); b.innerHTML = "<i></i>"; b.onclick = function () { ac(i); }; k.appendChild(b); return b; }); sayacCiz(); }
  function sayacCiz() { var n = sayi(); $("sayac").innerHTML = YER.map(function (y, i) { return "<i" + (i < n ? ' class="on"' : "") + "></i>"; }).join(""); $("sayac").setAttribute("aria-label", n + " / 8 ışık yandı"); }
  var pv = V && new V();
  function ekranda(x, y, z) { pv.set(x, y, z).applyMatrix4(KG.matrixWorld).project(kam); return { x: (pv.x * 0.5 + 0.5) * W, y: (-pv.y * 0.5 + 0.5) * H, on: pv.z < 1 }; }
  function isaretTik() { if (durum !== "yak") return; isr.forEach(function (b, i) { var g = !LIT[i] && (i !== 7 || sayi() >= 7); b.classList.toggle("var", g); if (!g) return; var y = YER[i], p = ekranda(y.x, (y.y + y.ust) / 2, y.z), s = Math.max(27, Math.min(W - 27, p.x)); b.style.transform = "translate(" + s.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; }); }
  var son1 = 0;
  function ac(i) {
    if (durum !== "yak" || LIT[i] || (i === 7 && sayi() < 7)) return; var n = sayi(); if (!n) S.muzik(); S.ac(); yak(i); S.ef("yak", n); S.katman(n); var y = YER[i]; kivilcim(new V(y.isik[0], y.isik[1] + 0.6, y.isik[2]), 14); kediGit(i); if (i === 6) saatH = 2.6; sayacCiz(); document.body.classList.add("basladi"); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    var d = T; son1 = d; el.vy = 0; git(YAKIN[i], 1.25); soyle(SOZ[i][1], SOZ[i][0]); yz.classList.add("soz");
    if (i === 7) { atla(-2.7, 7.6, 1.6, 7.0, 2.6, 1.7, 1.5); son(5.4, buyuk); return; }
    son(3.9, function () { if (son1 !== d || durum !== "yak") return; if (sayi() === 7) { git({ t: [-1.2, 2.0, 2.0], y: 0.12, e: 0.27, w: 11.6, h: 11.4 }, 1.8); soyle("Bir tek fener kaldı."); } else { git(GENEL, 1.6); sus(); } });
  }
  var MASA = { t: [0, 3.4, 0], y: 0, e: 0.19, w: 27.5, h: 40, k: 0.0 };
  function odaya(hemen) {
    MG.visible = true; durum = "kure"; document.body.className = "kure"; sus(); el.y = el.e = 0; hop = null; kedi.hedef = 0.2;
    if (hemen) { U.uOda.value = 1; koy(MASA); dev.cik = 1; dev.o.position.y = mz; }
  }
  function buyuk() {
    durum = "gec"; document.body.className = "gec"; sus(); MG.visible = true; el.y = el.e = 0; S.ef("ucus"); git({ t: [0, 3.2, 0], y: 0, e: 0.3, w: 15, h: 14 }, 2.6); atla(3.6, 7.8, -1.6, 7.9, 2.9, 1.8, 0.6);
    son(2.4, function () { git(MASA, 5.2); odaH = 1; }); son(5.6, function () { firtina = 0.9; S.ef("salla"); }); son(7.2, function () { dev.cik = 0.001; }); son(8.4, function () { S.ef("miyav"); });
    son(8.0, function () { odaya(); kaydet(); }); son(10.6, function () { $("not").classList.add("var"); S.ef("kagit"); });
  }
  var odaH = 0;
  function kaydet() { if (ls("kr_isik") === "1") return; ls("kr_isik", "1"); ls("kr_gor", "1"); try { var kim = window.Hesap && Hesap.kim(); if (kim && kim.uid) Hesap.db().then(function (db) { db.collection("akis").add({ uid: kim.uid, o: "kure", k: "isik", v: 1, t: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {}); }); } catch (e) {} }

  var LAF = ["Biri mahalleyi sallıyor.", "Kahveci tepsiyi zor tuttu.", "Şah devrildi. Kimse üstüne alınmadı.", "Kedi yere yapıştı, iyi.", "Meyveler yine karıştı.", "Bu şiddette bir kar beklenmiyordu.", "Yunus dalgaya bayıldı.", "Saat iki tur attı."], li = 0;
  function salla(k) { firtina = Math.min(1.25, firtina + k); if (firtina > 0.75 && T - sonLaf > 2.6) { sonLaf = T; S.ef("salla"); soyle(LAF[li++ % LAF.length], "", 2.6); if (li % 3 === 0) atla(-2.6, 7.6, 2.0, 7.4, 2.7, 1.6); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} } }
  var sonLaf = -9;

  var surukle = null;
  function bas(e) { if (durum !== "yak" && durum !== "kure") return; surukle = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), h: 0 }; }
  function oyna(e) { if (!surukle) return; var dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; surukle.x = e.clientX; surukle.y = e.clientY; surukle.h += Math.abs(dx) + Math.abs(dy); if (durum === "kure") { sar += dx * 0.0065; el.vy = dx * 0.0065 * 60; el.e = Math.max(-0.1, Math.min(0.55, el.e + dy * 0.003)); var hiz = Math.abs(dx) + Math.abs(dy); if (hiz > 14) salla(hiz * 0.0035); } else { el.y = Math.max(-0.75, Math.min(0.75, el.y - dx * 0.005)); el.e = Math.max(-0.22, Math.min(0.5, el.e + dy * 0.003)); } }
  function birak(e) {
    if (!surukle) return; var s = surukle; surukle = null; if (s.h > 12 || performance.now() - s.t > 500) return; var x = e.clientX, y = e.clientY;
    function yakin(p, r) { return p.on && Math.hypot(p.x - x, p.y - y) < r; }
    if (durum === "yak") {
      var eb = null, en = 78; YER.forEach(function (q, i) { if (LIT[i]) return; var p = ekranda(q.x, (q.y + q.ust) / 2, q.z), d = Math.hypot(p.x - x, p.y - y); if (d < en) { en = d; eb = i; } }); var k = kedi.o.position;
      if (yakin(ekranda(k.x, k.y + 0.5, k.z), 30) && en > 24) { S.ef("miyav"); soyle(["Barıştınız mı bilmiyor. Düşünüyor.", "Mama varsa konuşabilirmiş.", "Seni takip etmiyor, yolu aynı."][li++ % 3], "Kedi", 2.8); return; } if (eb !== null) { ac(eb); return; }
    }
    if (durum === "kure") { if (dev.cik >= 1 && yakin((function () { pv.set(5, mz + DS * 0.62, -22).project(kam); return { x: (pv.x * 0.5 + 0.5) * W, y: (-pv.y * 0.5 + 0.5) * H, on: true }; })(), W * 0.13)) { S.ef("miyav"); dev.bk = 0.12; soyle("Mırr. İçerideki akrabasıymış.", "", 2.6); return; } atla(-2.4 + Math.random(), 7.7, 2.2, 7.3, 2.7, 1.6); }
  }
  cv.addEventListener("pointerdown", bas); addEventListener("pointermove", oyna); addEventListener("pointerup", birak); addEventListener("pointercancel", function () { surukle = null; });
  var hareket = false;
  function sensor() { if (hareket || !window.DeviceMotionEvent) return; function bagla() { hareket = true; var o = null; addEventListener("devicemotion", function (e) { var a = e.accelerationIncludingGravity; if (!a || durum !== "kure") return; if (o) { var d = Math.abs(a.x - o.x) + Math.abs(a.y - o.y) + Math.abs(a.z - o.z); if (d > 11) salla(d * 0.02); } o = { x: a.x, y: a.y, z: a.z }; }); } if (DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().then(function (r) { if (r === "granted") bagla(); }).catch(function () {}); else bagla(); }

  function basla() { ls("kr_gor", "1"); S.ac(); document.body.className = "film"; durum = "film"; ISLER = []; fi = -1; $("perde").classList.add("kes"); son(0.7, sahneGec); }
  function doldur() { for (var i = 0; i < 8; i++) { yak(i, true); S.katman(i); } S.muzik(); sayacCiz(); }
  $("basla").onclick = function () { if (ls("kr_isik") === "1" && !yeniden) { S.ac(); doldur(); odaya(true); } else basla(); };
  $("gec").onclick = function () { ls("kr_gor", "1"); if (durum === "film") yakmaya(); };
  $("notKapat").onclick = function () { $("not").classList.remove("var"); sensor(); S.ef("kagit"); soyle("Küreyi çevir, sallarsan kar yağar.", "", 4); };
  $("bSalla").onclick = function () { sensor(); firtina = 0; sonLaf = -9; salla(1.2); };
  $("bNot").onclick = function () { $("not").classList.toggle("var"); S.ef("kagit"); };
  $("bTekrar").onclick = function () { ls("kr_tekrar", "1"); location.reload(); };
  $("ses").onclick = function () { var v = S.sessiz(!S.sessiz()); this.classList.toggle("kapali", v); this.setAttribute("aria-pressed", v ? "true" : "false"); };
  [$("bMenu"), $("notMenu")].forEach(function (b) { b.onclick = menu; });
  document.addEventListener("visibilitychange", function () { S.dur(document.hidden); sonK = 0; });
  var yeniden = false; try { yeniden = localStorage.getItem("kr_tekrar") === "1"; localStorage.removeItem("kr_tekrar"); } catch (e) {}
  if (ls("kr_isik") === "1" && !yeniden) { $("basla").textContent = "Işıklar açık, gir"; $("girAlt").textContent = "Mahalle yerinde duruyor."; for (var z = 0; z < 8; z++) yak(z, true); }
  else $("basla").textContent = "Var, başlat";
  $("basla").disabled = false; $("sonra").onclick = function () { ls("kr_gor", "1"); menu(); };
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); }, { passive: false }); document.addEventListener("touchmove", function (e) { if (e.target === cv || e.touches.length > 1) e.preventDefault(); }, { passive: false });

  function yilbasi() { var d = new Date(), a = d.getMonth(), g = d.getDate(); return (a === 11 && g === 31) || (a === 0 && g === 1); }
  var hv = 3, sonK = 0;
  koy({ t: [0, 2.2, 0], y: -0.35, e: 0.22, w: 11, h: 10 });
  function adim(dt) {
    T += dt; U.uT.value = T; isTik();
    if (durum === "film" && fi >= 0 && fi < FILM.length) { ft -= dt; if (ft <= 0) sahneGec(); }
    if (durum === "bekle") KA.y = -0.35 + T * 0.012;
    if (durum === "kure") { if (!surukle) { sar += (el.vy + 0.05) * dt; el.vy *= Math.pow(0.2, dt); el.e *= Math.pow(0.5, dt); } if (yilbasi()) { hv -= dt; if (hv < 0) { hv = 1 + Math.random() * 1.8; havai(); } } }
    if (odaH && U.uOda.value < 1) U.uOda.value = smooth(0, 1, (odaH += dt * 0.36) - 1);
    if (dev.cik > 0 && dev.cik < 1) { dev.cik = Math.min(1, dev.cik + dt / 1.5); var c = dev.cik, b = 1 + 2.2 * Math.pow(c - 1, 3) + 1.2 * Math.pow(c - 1, 2); dev.o.position.y = mz - 34 * (1 - b); }
    if (MG.visible) { dev.tik(T, dt); dev.bas.rotation.x = 0.3 + Math.sin(T * 0.5) * 0.05; dev.bas.rotation.y = -0.12 + Math.sin(T * 0.37) * 0.16; }
    if (kedi.hedef !== undefined && !hop) { var f = kedi.hedef - kedi.o.rotation.y; while (f > Math.PI) f -= 2 * Math.PI; while (f < -Math.PI && kedi.hedef < 3) f += 2 * Math.PI; kedi.o.rotation.y += f * Math.min(1, dt * 3.4); }
    KG.rotation.y = sar; KG.updateMatrixWorld(true); U.uInv.value.copy(KG.matrixWorld).invert();
    kediTik(T, dt); yunusTik(dt, T); karTik(dt, T); zerreTik(dt); isikTik(dt); kamTik(dt); kam.updateMatrixWorld(); isaretTik();
  }
  function ciz() { ren.render(sah, kam); }
  function dongu(t) { requestAnimationFrame(dongu); if (document.hidden) return; var dt = sonK ? Math.min(0.05, (t - sonK) / 1000) : 0.016; sonK = t; kare(t); adim(dt); ciz(); }
  if (AZ) FILM.forEach(function (s) { s.a = s.b; });
  document.body.classList.add("hazir");
  if (TEST) window.__kr = { adim: adim, ciz: ciz, ac: ac, U: U, durum: function () { return durum; }, basla: basla, film: function (i) { S.ac(); durum = "film"; document.body.className = "film"; ISLER = []; fi = i - 1; sahneGec(); }, yakmaya: yakmaya, doldur: doldur, odaya: odaya, sayi: sayi, git: git, koy: koy, KA: KA, bilgi: function () { return ren.info; }, salla: salla, atla: atla };
  else requestAnimationFrame(dongu);
  var fz = document.fonts && document.fonts.load ? document.fonts.load("400 40px 'Young Serif'") : null; if (fz) fz.catch(function () {});
})();
