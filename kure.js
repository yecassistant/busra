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
  if (!ren.capabilities.isWebGL2) { pes(); return; }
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
    if (ust) { var n = boy * boy, px = new Uint8Array(n * 4); ren.readRenderTargetPixels(rt, 0, 0, boy, boy, px); rt.dispose(); return { t: yukseklik(px, boy) }; }
    return { t: rt.texture, m: new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse) };
  }
  function yukseklik(px, b) {
    var n = b * b, h = new Float32Array(n), i, k, o = new Uint16Array(n * 4), hf = THREE.DataUtils.toHalfFloat, a = 255 / 256;
    for (i = 0; i < n; i++) { k = i * 4; h[i] = Math.max(-1.4, 20 - 40 * (px[k] / 255 * a / 16777216 + px[k + 1] / 255 * a / 65536 + px[k + 2] / 255 * a / 256 + px[k + 3] / 255 * a)); }
    function bul(g, w) { var t = new Float32Array(n), c = new Float32Array(n), ge, x, y, q, m = 2 * w + 1; for (ge = 0; ge < 2; ge++) { for (y = 0; y < b; y++) { q = 0; for (x = -w; x <= w; x++) q += g[y * b + Math.max(0, x)]; for (x = 0; x < b; x++) { t[y * b + x] = q / m; q += g[y * b + Math.min(b - 1, x + w + 1)] - g[y * b + Math.max(0, x - w)]; } } for (x = 0; x < b; x++) { q = 0; for (y = -w; y <= w; y++) q += t[Math.max(0, y) * b + x]; for (y = 0; y < b; y++) { c[y * b + x] = q / m; q += t[Math.min(b - 1, y + w + 1) * b + x] - t[Math.max(0, y - w) * b + x]; } } g = c.slice(); } return g; }
    var L = [h, bul(h, 2), bul(h, 7), bul(h, 17)]; for (i = 0; i < n; i++) for (k = 0; k < 4; k++) o[i * 4 + k] = hf(L[k][i]);
    var t = new THREE.DataTexture(o, b, b, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  var gA = golge(2048, ay, 12.5, 40), gU = golge(512, new V(0, 1, 0), 12.5, 40, true);
  ren.setClearColor(0x070a1c, 1);

  var U = {
    uT: { value: 0 }, uL: { value: YER.map(function (y) { return new V().fromArray(y.isik); }) }, uLit: { value: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, uStr: { value: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    uA: { value: gA.t }, uAm: { value: gA.m }, uH: { value: gU.t }, uAy: { value: ay }, uOda: { value: 0 }, uTop: { value: 0 }, uInv: { value: new THREE.Matrix4() }, uKam: { value: new V() }, uYu: { value: new THREE.Vector4(0, 0, 0, 0) }, uHk: { value: [new V(0, 0, -1), new V(0, 0, -1), new V(0, 0, -1)] }, uSis: { value: new THREE.Vector2(30, 60) }, uPx: { value: 1 }, uAyK: { value: 1 }
  };
  var duz = new THREE.DataArrayTexture(new Uint8Array(32).fill(128), 1, 1, 8); duz.needsUpdate = true;
  U.uD = { value: duz }; U.uG1 = { value: new V(0.16, 0.24, 0.45) }; U.uG2 = { value: new V(0.05, 0.08, 0.2) }; U.uGun = { value: 0 }; U.uR = { value: null };
  (function () {
    var im = new Image(); im.onload = function () {
      try {
        var N = 512, c = document.createElement("canvas"), x, L, k, i, j, o = new Uint8Array(N * N * 8 * 4), GU = [2.4, 2.6, 2.2, 3.2, 1.3, 1.6, 1.6, 2.0]; c.width = N; c.height = N; x = c.getContext("2d", { willReadFrequently: true });
        for (L = 0; L < 8; L++) { x.drawImage(im, 0, L * N, N, N, 0, 0, N, N); var d = x.getImageData(0, 0, N, N).data, b = L * N * N * 4, g = GU[L]; for (j = 0; j < N; j++) for (i = 0; i < N; i++) { k = (j * N + i) * 4; var gx = (d[(j * N + (i + 1) % N) * 4] - d[(j * N + (i + N - 1) % N) * 4]) * g, gy = (d[(((j + N - 1) % N) * N + i) * 4] - d[(((j + 1) % N) * N + i) * 4]) * g, q = b + ((N - 1 - j) * N + i) * 4; o[q] = Math.max(0, Math.min(255, 128 - gx)); o[q + 1] = Math.max(0, Math.min(255, 128 - gy)); o[q + 2] = d[k]; o[q + 3] = 0; } }
        var r = 17; for (i = 0; i < 1500; i++) { r = r * 16807 % 2147483647; o[(3 * N * N + r % (N * N)) * 4 + 3] = 90 + r % 166; }
        var t = new THREE.DataArrayTexture(o, N, N, 8); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(4, ren.capabilities.getMaxAnisotropy()); t.needsUpdate = true; U.uD.value = t;
      } catch (e) {}
    }; im.src = window.KURE_DOKU || "kure-doku.jpg?v=1023d";
  })();
  var ORT = [
    "precision highp sampler2DArray;uniform float uT,uOda,uTop,uAyK,uGun;uniform vec3 uL[10];uniform float uLit[10];uniform sampler2D uA,uH;uniform sampler2DArray uD;uniform mat4 uAm;uniform vec3 uAy,uKam,uG1,uG2;uniform vec2 uSis;",
    "float ac(vec4 v){return dot(v,vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.));}",
    "float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}",
    "float golge(vec3 p,vec3 n){vec4 s=uAm*vec4(p+n*(.05+.10*(1.-max(0.,dot(n,uAy)))),1.);vec3 q=s.xyz*.5+.5;float a=ign(gl_FragCoord.xy)*6.283,r=0.;for(int i=0;i<6;i++){float f=float(i);vec2 o=vec2(cos(a+f*2.4),sin(a+f*2.4))*sqrt((f+.5)/6.)*.0017;r+=smoothstep(.0012,-.0002,q.z-.0014-ac(texture2D(uA,q.xy+o)));}return r/6.;}",
    "vec2 hu(vec2 x){return vec2(x.x,-x.y)/25.+.5;}",
    "float yuk(vec2 u){return texture2D(uH,u).r;}",
    "float kuytu(vec3 p,vec3 n){float a=texture2D(uH,hu(p.xz+n.xz*.12)).g-p.y,b=texture2D(uH,hu(p.xz+n.xz*.42)).b-p.y,c=texture2D(uH,hu(p.xz+n.xz*.95)).a-p.y;return clamp(1.-clamp(a*2.2,0.,1.)*.24-clamp(b*.95,0.,1.)*.36-clamp(c*.5,0.,1.)*.32,.16,1.);}",
    "float isk(int i,vec3 p,vec3 n,float w){float k=uLit[i];if(k<.002)return 0.;vec3 d=uL[i]-p;float m=dot(d,d);return k*max(0.,(dot(n,d)*inversesqrt(m)+w)/(1.+w))/(1.+m*.36);}",
    "vec3 ev(vec3 p,vec3 n,float w){float s=0.;for(int i=0;i<10;i++)s+=isk(i,p,n,w);return vec3(1.,.56,.24)*s*2.35/(1.+uTop*1.15);}",
    "vec3 ev3(vec3 p,vec3 n,float w,vec3 I){float s=isk(int(I.x+.5),p,n,w)+isk(int(I.y+.5),p,n,w)+isk(int(I.z+.5),p,n,w)+uTop*.34*(.55+.45*n.y);return vec3(1.,.56,.24)*s*2.35/(1.+uTop*1.15);}",
    "vec3 ton(vec3 c){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}",
    "vec4 dok(vec3 p,vec3 q,vec3 M,inout vec3 n){vec3 a=abs(q),x=dFdx(p),y=dFdy(p);vec2 u,s,t;float yn=0.;if(fract(M.x)>.25){u=vec2(atan(p.x-.1,p.z+5.6)*.86,p.y);s=vec2(length(x.xz),x.y);t=vec2(length(y.xz),y.y);yn=3.;}else if(a.y>max(a.x,a.z)){u=p.xz;s=x.xz;t=y.xz;}else if(a.x>a.z){u=p.zy;s=x.zy;t=y.zy;yn=1.;}else{u=p.xy;s=x.xy;t=y.xy;yn=2.;}vec4 d=textureGrad(uD,vec3(u*M.y,floor(M.x+.1)),s*M.y,t*M.y);vec2 g=(d.xy-.502)*M.z*1.5;n=normalize(n+(yn<.5?vec3(g.x,0.,g.y):yn<1.5?vec3(0.,g.y,g.x):yn<2.5?vec3(g.x,g.y,0.):vec3(g.x*q.z,g.y,-g.x*q.x)));return d;}"
  ].join("\n");
  function mat(tip) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uBuk: { value: 0 }, uKen: { value: 0 }, uPar: { value: 0 } }, U), defines: tip,
      vertexShader: "attribute vec3 color,aD,aI;attribute float aE,aH;uniform float uLit[10],uTop;uniform mat4 uInv;uniform float uBuk,uKen;varying vec3 vP,vN,vC,vV,vO,vQ,vM,vI;varying float vE,vL,vD,vF;void main(){vec3 p=position,n=normal;vO=p;vQ=n;vM=aD;vI=aI;vF=aH<-2.5&&aH>-3.5&&aE>-.01?1.:0.;\n#ifdef YUNUS\np.y-=uBuk*p.z*p.z;if(p.z<0.)p.y+=uKen*p.z*p.z;n=normalize(n+vec3(0.,0.,2.*uBuk*p.z*n.y));\n#endif\nvec4 w=modelMatrix*vec4(p,1.);\n#ifdef MASA\nvP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vV=normalize(cameraPosition-w.xyz);\n#else\nvP=(uInv*w).xyz;vN=normalize((uInv*modelMatrix*vec4(n,0.)).xyz);vV=normalize((uInv*vec4(cameraPosition-w.xyz,0.)).xyz);\n#endif\nvC=color*color;vE=aE;vL=aH<-2.5?.78+.22*uTop:aH<-.5?uTop:uLit[int(aH+.5)];vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}",
      fragmentShader: ORT + "\n#ifdef COK\n#define PAR uTop\n#else\n#define PAR vL\n#endif\nuniform float uPar;varying vec3 vP,vN,vC,vV,vO,vQ,vM,vI;varying float vE,vL,vD,vF;void main(){vec3 n=normalize(vN),R=vC;float gl=max(0.,-vE),pr=0.;\n" +
        "#ifdef YUNUS\nif(vP.y<-.5)discard;\n#endif\n" +
        "if(vF>.5&&vM.x>7.5){float t=dok(vO*vec3(1.,.42,1.),vQ,vec3(6.,5.5,.0),n).z*.55+dok(vO*vec3(1.,.4,1.).yzx,vQ.yzx,vec3(6.,2.6,.0),n).z*.45;R*=.76+.46*t;n=normalize(n+(t-.5)*.2);}\n" +
        "#ifndef YUNUS\nif(vM.x<7.5){vec3 b=n;vec4 t=dok(vO,normalize(vQ),vM,n);float k=vM.z;R*=vM.x<.5?.9+.2*mix(.5,t.z,min(1.5,k)):vM.x<2.5?.62+.5*t.z:vM.x<3.5?.95+.08*t.z:.72+.42*t.z;pr=t.w;}\n#endif\n" +
        "#ifdef MASA\nvec3 k=normalize(vec3(-.55,.75,.6));float d=max(0.,dot(n,k)*.72+.28);vec3 am=mix(vec3(.10,.12,.20),vec3(.34,.38,.46),uGun);vec3 c=R*(vec3(1.05,.72,.46)*d*mix(1.25,1.05,uGun)+am*(.6+.4*n.y)+uG1*uGun*.5*max(0.,dot(n,normalize(vec3(.1,.5,-.85)))));float r=pow(1.-max(0.,dot(n,vV)),3.);c+=mix(vec3(.25,.32,.55),uG1,uGun)*r*(vF>.5?.55:.3);vec3 g=vec3(0.,3.,0.)-vP;float m=length(g);c+=R*vec3(1.,.6,.3)*uTop*max(0.,dot(n,g)/m*.7+.3)*22./(m*m*.12+20.);float s=max(0.,dot(reflect(-k,n),vV));c+=vec3(1.,.82,.64)*(pow(s,26.)*.08+gl*(pow(s,70.)*.6+pow(s,9.)*.08))+gl*mix(vec3(.35,.45,.75),uG1*1.6,uGun)*pow(max(0.,dot(reflect(-normalize(vec3(.25,.35,-1.)),n),vV)),10.)*.24;c*=mix(1.,.6+.4*smoothstep(-5.25,-3.4,vP.y),vF>.5?0.:1.);if(vE>.01)c=mix(c,vec3(.95,1.05,1.),vE);c+=R*uPar*.5;gl_FragColor=vec4(ton(c),uOda);\n#else\n" +
        "float g=dot(R,vec3(.3,.55,.15));float renk=max(vL,uOda*.5);vec3 al=mix(mix(R,vec3(g)*vec3(.92,.97,1.12),.72),R,renk);float o=kuytu(vP,normalize(vN)),nd=dot(n,uAy),s=dot(vN,uAy)>0.?golge(vP,normalize(vN)):0.;float d=max(0.,nd);vec3 c=al*(vec3(.36,.47,.86)*d*s*1.05*uAyK+vec3(.052,.068,.15)*(.65+.5*n.y)*o);\n" +
        "#ifdef COK\nc+=al*ev(vP,n,.35)*(.35+.65*o);\n#else\nc+=al*(vI.x<-.5?ev(vP,n,.35):ev3(vP,n,.35,vI))*(.35+.65*o);\n#endif\n" +
        "c+=al*vec3(1.,.74,.5)*uOda*(max(0.,dot(n,normalize(vec3(-.4,.8,.5))))*.24*(.3+.7*s)+.03*o);" +
        "float r=pow(1.-max(0.,dot(n,vV)),4.);c+=vec3(.16,.24,.5)*r*(.4+vF*.5)*o;if(gl>.01){vec3 hv=normalize(uAy+vV);c+=gl*(vec3(.6,.72,1.)*pow(max(0.,dot(n,hv)),70.)*.8*s+vec3(1.,.7,.42)*(vF>.5||vL>1.5?0.:PAR)*pow(max(0.,dot(n,normalize(vec3(.2,.5,.8)+vV))),36.)*.5+vec3(.2,.28,.5)*r*.8);}if(vM.x>2.5&&vM.x<3.5){float yk=dot(vV,vec3(31.,17.,23.));c+=vec3(.75,.85,1.)*step(.3,pr)*(.5+.5*sin(uT*1.6+pr*90.+yk))*.6*o;c+=al*vec3(.10,.13,.24)*(1.-abs(dot(n,vV)))*.5;}if(vE>.01){\n" +
        "#ifdef COK\nc=mix(c,vec3(.92,.96,1.),vE);\n#else\nvec3 ka=vC*.35+vec3(.1,.15,.3)*r;float ti=.94+.06*sin(uT*2.3+vP.x*7.+vP.z*5.);c=mix(c*.5+ka*.25,vec3(1.,.56,.2)*(1.12*vE+.15)*ti,vL*min(1.,vE));\n#endif\n}" +
        "\n#ifdef YUNUS\nc=mix(c,vec3(.05,.13,.27)*(1.+uTop*.4)+c*.25,smoothstep(.0,-.10,vP.y));c+=vec3(.42,.52,.74)*smoothstep(.05,.0,abs(vP.y-.012-.012*sin(vP.x*21.+uT*3.)-.012*sin(vP.z*17.-uT*2.4)))*.5;\n#endif\n" +
        "float f=smoothstep(uSis.x,uSis.y,vD)*(1.-uOda);c=mix(c,vec3(.05,.07,.17),f*.75);gl_FragColor=vec4(ton(c),1.);\n#endif\n}"
    });
  }
  var mT = mat({}), mK = mat({ COK: 1 }), mY = mat({ YUNUS: 1, COK: 1 }), mM = mat({ MASA: 1 }); mM.transparent = true;
  var sehir = new THREE.Mesh(mh.geo, mT); sehir.frustumCulled = false; KG.add(sehir);

  var su = new THREE.Mesh(new THREE.CircleGeometry(11.28, 90), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: "uniform mat4 uInv;varying vec3 vP,vV;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=(uInv*w).xyz;vV=(uInv*vec4(cameraPosition-w.xyz,0.)).xyz;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}",
    fragmentShader: ORT + "uniform vec3 uHk[3];uniform vec4 uYu;varying vec3 vP,vV;varying float vD;void main(){vec2 p=vP.xz;float t=uT;vec2 g=vec2(0.);g+=vec2(.9,.4)*cos(dot(p,vec2(.9,.4))*2.6+t*.9)*.05;g+=vec2(-.5,.85)*cos(dot(p,vec2(-.5,.85))*4.1+t*1.2)*.05;g+=vec2(.2,-1.)*cos(dot(p,vec2(.2,-1.))*7.3-t*1.5+sin(p.x*2.))*.04;g+=vec2(-.8,-.6)*cos(dot(p,vec2(-.8,-.6))*12.+t*2.1)*.03;vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(vV);float f=.03+.97*pow(1.-max(0.,dot(n,v)),5.);vec3 r=reflect(-v,n);" +
      "vec3 c=vec3(.012,.035,.085)+vec3(.0,.03,.05)*uTop;c=mix(c,mix(vec3(.07,.10,.24),vec3(.10,.12,.20),uOda),f*.8);c+=vec3(.55,.68,1.)*pow(max(0.,dot(r,uAy)),90.)*1.5*(1.-uOda);for(int i=0;i<10;i++){vec3 d=normalize(uL[i]-vP);float k=max(0.,dot(normalize(vec3(r.x,r.y*.42,r.z)),normalize(vec3(d.x,d.y*.42,d.z))));float m=length(uL[i]-vP);c+=uLit[i]*vec3(1.,.55,.22)*(pow(k,70.)*.8/(1.+m*.3)+.022/(1.+m*m*.12))/(1.+uTop*1.4);}" +
      "vec4 yh=texture2D(uH,hu(p));float kp=smoothstep(-1.36,-.75,yh.b)*(1.-smoothstep(-.9,-.1,yh.g))*(.5+.5*sin(p.x*4.+sin(p.y*5.)+t))*(.6+.4*sin(yh.b*22.-t*1.6));c+=vec3(.30,.38,.6)*max(0.,kp)*.3;float yd=1.;if(uYu.w>.01){vec2 y2=p-uYu.xy;float ly=length(y2)+.022*sin(atan(y2.y,y2.x)*5.+t*1.7)+.02*sin(atan(y2.y,y2.x)*3.-t);c+=vec3(.42,.52,.76)*(smoothstep(.16,.0,abs(ly-.46-.03*sin(t*2.)))*.32+smoothstep(.10,.0,abs(ly-.78-.05*sin(t*1.5)))*.16)*uYu.w;yd=1.-.5*uYu.w*smoothstep(.95,.25,ly);}for(int i=0;i<3;i++){float a=uHk[i].z;if(a<0.)continue;float l=length(p-uHk[i].xy);c+=vec3(.42,.52,.78)*(smoothstep(.13,.0,abs(l-.25-a*1.5))+.6*smoothstep(.10,.0,abs(l-.1-a*.9)))*exp(-a*1.7)*.6;}c*=.75+.25*golge(vP,vec3(0.,1.,0.));gl_FragColor=vec4(ton(c),mix(1.-smoothstep(10.5,11.25,length(p)),1.,uOda)*yd);}" })); su.material.transparent = true; su.renderOrder = -6; su.rotation.x = -Math.PI / 2; KG.add(su);

  function yazi(w, h, f) { var c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
  function etiket(w, h, tex, hid, m4, k) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: Object.assign({ uM: { value: tex }, uI: { value: hid }, uK: { value: k || 1 } }, U), transparent: true, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: ORT + "uniform sampler2D uM;uniform float uI,uK;varying vec2 vU;void main(){vec4 t=texture2D(uM,vU);float l=0.;for(int i=0;i<10;i++){if(abs(uI-float(i))<.5)l=uLit[i];}if(uI<-1.)l=uOda;vec3 c=t.rgb*t.rgb;float g=dot(c,vec3(.33));c=mix(vec3(g)*vec3(.13,.16,.28),c*uK,l);gl_FragColor=vec4(ton(c),t.a*(uI<-1.?uOda:1.));}" }));
    if (m4) { m4.decompose(m.position, m.quaternion, m.scale); } return m;
  }
  function yuvar(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function harfDok(ch, z, y) { return yazi(128, 160, function (x, w, h) { x.fillStyle = z; yuvar(x, 4, 4, w - 8, h - 8, 20); x.fill(); x.fillStyle = y; x.font = "900 104px Figtree,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, w / 2, h / 2 + 8); }); }
  var harfler = [], hg = new THREE.Group(); YER[5].harf.decompose(hg.position, hg.quaternion, hg.scale); KG.add(hg);
  "NERDE".split("").forEach(function (c, i) { var m = etiket(0.33, 0.4, harfDok(c, "#cfd6ea", "#2b2540"), 5); m.position.x = (i - 2) * 0.385; m.userData = { y: harfDok("GELDİ".charAt(i), "#4fae6c", "#ffffff"), d: false }; hg.add(m); harfler.push(m); });
  var es = [], eg = new THREE.Group(), em = new THREE.Matrix4().multiplyMatrices(YER[3].m, M(0, YER[3].h + 0.62, 0.66)); em.decompose(eg.position, eg.quaternion, eg.scale); KG.add(eg);
  function kart2(b) { return yazi(160, 220, function (x, w, h) { x.fillStyle = "#fffaf2"; yuvar(x, 2, 2, w - 4, h - 4, 24); x.fill(); x.fillStyle = b ? "#e0567a" : "#6a4fa3"; if (!b) { yuvar(x, 14, 14, w - 28, h - 28, 16); x.fill(); x.fillStyle = "#fffaf2"; x.font = "900 120px Figtree,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", w / 2, h / 2 + 8); return; } x.translate(w / 2, h / 2 - 6); x.beginPath(); x.moveTo(0, 50); x.bezierCurveTo(-90, -14, -44, -74, 0, -30); x.bezierCurveTo(44, -74, 90, -14, 0, 50); x.fill(); }); }
  var kA = kart2(false), kB = kart2(true);
  [-1.5, -0.5, 0.5, 1.5].forEach(function (k) { var m = etiket(0.47, 0.65, kA, 3); m.position.set(k * 0.5, -Math.abs(k) * Math.abs(k) * 0.07 + 0.1, k * 0.01); m.rotation.z = -k * 0.13; m.userData = { y: kB, d: false }; eg.add(m); es.push(m); });
  var RT = "0123456789".split("").map(function (c) { return harfDok(c, "#fff1d2", "#c23350"); }), rk = [], rg = new THREE.Group(), syT = 0, asT = 0, asT1 = false; YER[8].tabela.decompose(rg.position, rg.quaternion, rg.scale); KG.add(rg);
  for (var ri = 0; ri < 4; ri++) { var rm = etiket(0.29, 0.44, harfDok("?", "#cfd6ea", "#2b2540"), 8); rm.position.x = (ri - 1.5) * 0.315; rm.userData = { d: false }; rg.add(rm); rk.push(rm); }
  function tahtaDok(b) { return yazi(360, 200, function (x, w, h) { x.strokeStyle = "#f4f7ef"; x.fillStyle = "#f4f7ef"; x.lineCap = "round"; x.lineWidth = 9; x.textAlign = "center"; x.font = "700 128px Caveat,'Bradley Hand',cursive"; ["B", "Ü", "Ş"].forEach(function (c, i) { var a = 72 + i * 108; x.beginPath(); x.moveTo(a - 36, 168); x.lineTo(a + 36, 165); x.stroke(); if (b || i === 0) x.fillText(c, a, 146); }); }); }
  var tht = etiket(1.0, 0.555, tahtaDok(false), 9, YER[9].tahta), thtB = tahtaDok(true); KG.add(tht);
  KG.add(etiket(0.6, 0.94, yazi(192, 300, function (x, w, h) { x.fillStyle = "#e5484d"; yuvar(x, 0, 0, w, h, 26); x.fill(); x.save(); x.translate(w / 2, h / 2); x.rotate(-0.5); x.scale(0.62, 1); x.fillStyle = "#fffaf2"; x.beginPath(); x.arc(0, 0, 122, 0, 7); x.fill(); x.restore(); x.fillStyle = "#e5484d"; x.font = "900 170px Figtree,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("1", w / 2, h / 2 + 8); x.fillStyle = "#fffaf2"; x.font = "900 44px Figtree,Arial,sans-serif"; x.fillText("1", 30, 36); x.fillText("1", w - 30, h - 32); }), 4, YER[4].kart, 1.1));
  var pkt = new THREE.Mesh(KM.paket(), mK), pkT = -1, ypT = 99; pkt.position.set(YER[6].x, 3.79, YER[6].z); KG.add(pkt);
  var ypr = yazi(96, 112, function (x, w, h) { x.fillStyle = "#fffdf6"; yuvar(x, 1, 1, w - 2, h - 2, 7); x.fill(); x.fillStyle = "#d2415c"; x.fillRect(1, 12, w - 2, 15); x.fillStyle = "#8d86a0"; for (var i = 0; i < 20; i++) x.fillRect(13 + (i % 5) * 15, 39 + Math.floor(i / 5) * 16, 8, 8); }), yprk = [];
  for (var yi = 0; yi < 14; yi++) { var ym = etiket(0.3, 0.35, ypr, 6); ym.material.side = THREE.DoubleSide; ym.visible = false; KG.add(ym); yprk.push(ym); }
  function paketTik(dt) {
    ypT += dt; if (pkT < 0) return; pkT += dt; if (pkT > 1.7 && ypT > 6) return; var u = Math.min(1, pkT / 1.5), e = u * u; pkt.visible = u < 1; pkt.position.y = 3.79 + e * 4.4 - Math.sin(Math.min(1, u * 5) * 3.14) * 0.12; pkt.rotation.y = e * 5; var q = u < 0.35 ? 1 + Math.sin(u / 0.35 * 3.14) * 0.07 : 1 - smooth(0.35, 1, u); pkt.scale.set(q, Math.max(0.01, q), q);
    yprk.forEach(function (m, i) { var t = ypT - 0.35 - i * 0.035; m.visible = t > 0 && t < 5; if (!m.visible) return; var a = i * 2.4, r = 0.9 + Math.min(1.6, t * 1.3) + Math.sin(i * 7) * 0.4; m.position.set(YER[6].x + Math.sin(a + t * 0.35) * r, 6.6 + Math.sin(i * 3) * 0.9 + 1.5 * (1 - Math.exp(-t * 2.5)) - t * 0.62, YER[6].z + 1.0 + Math.cos(a + t * 0.35) * r * 0.75 + Math.sin(t * 2 + i) * 0.15); m.rotation.set(Math.sin(t * 2.3 + i) * 0.9, a + t * 1.4, Math.cos(t * 1.9 + i) * 0.7); m.scale.setScalar(Math.min(1, t * 5) * smooth(5, 4.2, t)); });
  }

  var IP = [0, 1, 2, 3, 4, 5, 7, 8, 9], nok = { p: [], s: [], h: [], t: [], c: [] };
  function nokta(p, s, h, t, c) { nok.p.push(p[0], p[1], p[2]); nok.s.push(s); nok.h.push(h); nok.t.push(t); nok.c.push(c[0], c[1], c[2]); }
  KM.parilti.forEach(function (q) { nokta(q, q[3] * 1.5, q[4], 0, [0.26, 0.13, 0.045]); }); KM.fener.forEach(function (q) { nokta(q, q[3] * 1.35, q[4], 0, [0.62, 0.32, 0.11]); nokta(q, q[3] * 0.3, q[4], 0, [1, 0.8, 0.5]); });
  var tel = [], TP = YER[6].tepe, RN = [[1, 0.62, 0.25], [1, 0.42, 0.5], [0.55, 0.7, 1], [1, 0.82, 0.45]];
  IP.forEach(function (h) { var y = YER[h], a = new V(y.x, y.ust - (h === 7 ? 0.55 : h === 2 ? 0.1 : 0.35), y.z), b = new V().fromArray(TP), n = 34, o = null; if (h === 7) a.set(y.fener[0], 3.6, y.fener[2]); if (h === 2) a.set(1.6, 1.85, 0.95);
    for (var i = 0; i <= n; i++) { var t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * (0.5 + a.distanceTo(b) * 0.09); if (o) tel.push(o.x, o.y, o.z, p.x, p.y, p.z); o = p; if (i && i < n) { var c = RN[i % 4]; nokta([p.x, p.y - 0.05, p.z], 0.6, h, t, [c[0] * 0.75, c[1] * 0.75, c[2] * 0.75]); nokta([p.x, p.y - 0.05, p.z], 0.17, h, t, [1, 0.95, 0.85]); } } });
  var tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(tel, 3)); KG.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0x1b2340, transparent: true, opacity: 0.55 })));
  var ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.Float32BufferAttribute(nok.p, 3)); ng.setAttribute("aS", new THREE.Float32BufferAttribute(nok.s, 1)); ng.setAttribute("aH", new THREE.Float32BufferAttribute(nok.h, 1)); ng.setAttribute("aT", new THREE.Float32BufferAttribute(nok.t, 1)); ng.setAttribute("color", new THREE.Float32BufferAttribute(nok.c, 3));
  var np = new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float aS,aH,aT;attribute vec3 color;uniform float uLit[10],uStr[10],uPx,uT;varying vec3 vC;void main(){float l=0.,s=0.;for(int i=0;i<10;i++){if(abs(aH-float(i))<.5){l=uLit[i];s=uStr[i];}}if(aT>0.)l=smoothstep(0.,.04,s-aT)*(.72+.28*sin(uT*2.+aT*60.+aH*3.));vC=color*l;vec4 v=modelViewMatrix*vec4(position,1.);v.xyz+=normalize(-v.xyz)*.25;gl_Position=l<.003?vec4(2.,2.,2.,1.):projectionMatrix*v;gl_PointSize=max(2.,aS*uPx/-v.z);}",
    fragmentShader: "varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vC*(a*a*a*.9+smoothstep(.22,.0,d)*.35),1.);}" })); np.frustumCulled = false; KG.add(np);

  var isin = new THREE.Mesh((function () { var g = new THREE.CylinderGeometry(1.5, 0.06, 13, 28, 1, true); g.translate(0, 6.5, 0); g.rotateX(Math.PI / 2); return g; })(), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying float vZ,vF;void main(){vZ=position.z/13.;vec3 n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);vF=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}", fragmentShader: "uniform float uLit[10];varying float vZ,vF;void main(){float a=pow(1.-vZ,2.2)*vF*vF*uLit[7]*.42;gl_FragColor=vec4(vec3(1.,.8,.5)*a,1.);}" })); isin.position.fromArray(YER[7].fener); isin.rotation.order = "YXZ"; KG.add(isin);

  function buhar(x, y, z, w, h, g, hid) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: Object.assign({ uI: { value: hid } }, U), transparent: true, depthWrite: false, vertexShader: "varying vec2 vU;void main(){vU=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}", fragmentShader: "uniform float uT,uOda,uI,uLit[10];varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float l=uI<0.?uOda:uLit[1];vec2 u=vU;u.x+=(n(vec2(u.y*2.2-uT*.35,3.))-.5)*.5*u.y;float a=n(vec2(u.x*4.,u.y*2.6-uT*.55))*n(vec2(u.x*7.+4.,u.y*4.-uT*.8));a*=smoothstep(.5,.12,abs(u.x-.5))*smoothstep(0.,.16,u.y)*smoothstep(1.,.35,u.y);gl_FragColor=vec4(vec3(1.,.95,.92),a*.85*l);}" })); m.position.set(x, y + h / 2, z); g.add(m); return m; }
  buhar(YER[1].buhar[0], YER[1].buhar[1], YER[1].buhar[2], 0.9, 1.5, KG, 1);

  function Kedi(mt, g) {
    var k = KM.kedi(), o = new THREE.Group(), b = new THREE.Group(), self = { o: o, bas: b, don: 0, goz: 0, bk: 2 }; o.rotation.order = b.rotation.order = "YXZ"; o.add(new THREE.Mesh(k.govde, mt)); b.position.set(0, 0.59, 0.1); b.scale.setScalar(1.14); b.add(new THREE.Mesh(k.bas, mt)); self.g = new THREE.Mesh(k.goz, mt); self.k = new THREE.Mesh(k.kapali, mt); self.k.visible = false; b.add(self.g); b.add(self.k); o.add(b); o.add(new THREE.Mesh(k.atki, mt)); self.ku = new THREE.Mesh(k.kuyruk, mt); self.ku.position.set(0.02, 0.135, -0.19); o.add(self.ku); g.add(o);
    self.tik = function (t, dt) { self.bk -= dt; var kp = self.uyku || self.bk < 0.13; if (self.bk < 0) self.bk = 1.6 + Math.random() * 3.4; self.g.visible = !kp; self.k.visible = kp; self.ku.rotation.y = Math.sin(t * 1.3) * 0.14; self.ku.rotation.z = 0.05 + Math.sin(t * 0.9) * 0.05; b.rotation.z = Math.sin(t * 0.7) * 0.06; b.position.y = 0.59 + Math.sin(t * 2.1 + 0.6) * 0.004; o.children[0].scale.y = 1 + Math.sin(t * 2.1) * 0.012; };
    return self;
  }
  var KY = { bas: [-2.18, 0.35, 2.98], 0: [-4.0, 0.35, 2.6], 1: [4.0, 0.35, 2.8], 2: [-1.85, 0.35, 2.4], 3: [-3.0, 1.05, 0.58], 4: [2.95, 1.05, 0.62], 5: [-0.5, 1.9, -0.95], 6: [0.95, 3.8, -4.5], 7: [-2.18, 0.35, 2.98], 8: [0.6, 1.9, -0.98], 9: [-0.55, 2.85, -2.9] };
  var KB = { 0: [-3.3, 0.35, 2.95], 1: [3.45, 0.35, 3.15], 2: [-2.3, 0.35, 3.0], 3: [-3.95, 1.05, 0.68], 4: [3.9, 1.05, 0.66], 5: [-1.35, 1.9, -0.92], 6: [0.05, 3.8, -4.42], 7: [-1.95, 0.35, 2.2], 8: [1.45, 1.9, -0.95], 9: [0.3, 2.85, -2.82] };
  var kedi = Kedi(mK, KG), KS = 1.15, kap = new THREE.Mesh(KM.kedi().kap, mK); kap.scale.setScalar(1.2); kap.position.set(-2.64, 0.35, 3.16); KG.add(kap); kedi.o.scale.setScalar(KS); kedi.o.position.fromArray(KY.bas); kedi.o.rotation.y = 0.35; var hop = null;
  function kediGit(k) { hop = { a: new V().fromArray(KB[k]), b: new V().fromArray(KY[k]), n: 2, t: -0.5, s: 0.74, e: -1 }; }
  function toz(p) { for (var i = 0; i < 7; i++) { var a = Math.random() * 6.283; zerre(p.x + Math.cos(a) * 0.14, p.y + 0.03, p.z + Math.sin(a) * 0.14, Math.cos(a) * 0.55, 0.5 + Math.random() * 0.5, Math.sin(a) * 0.55, 0.45, [0.5, 0.56, 0.72], 0.07); } }
  function kediTik(t, dt) {
    kedi.tik(t, dt); if (!hop) return; hop.t += dt; if (hop.t < 0) return; var u = Math.min(1, hop.t / hop.s), k = u * hop.n, i = Math.min(hop.n - 1, Math.floor(k)), f = k - i, e = f * f * (3 - 2 * f), p = kedi.o.position, w = (i + e) / hop.n; if (i !== hop.e) { hop.e = i; S.ef("hop", i); toz(kedi.o.position.lerpVectors(hop.a, hop.b, i / hop.n)); }
    p.lerpVectors(hop.a, hop.b, w); p.y = lerp(hop.a.y, hop.b.y, w) + 4 * f * (1 - f) * 0.46; kedi.o.rotation.y = Math.atan2(hop.b.x - hop.a.x, hop.b.z - hop.a.z); var q = Math.sin(f * Math.PI), ez = Math.exp(-f * 14) + Math.exp(-(1 - f) * 14); kedi.o.scale.set(KS * (1 - q * 0.05 + ez * 0.07), KS * (1 + q * 0.08 - ez * 0.13), KS * (1 - q * 0.03 + ez * 0.07)); kedi.o.rotation.x = (0.5 - f) * -0.5 * q;
    if (u >= 1) { toz(p); hop = null; kedi.o.scale.setScalar(KS); kedi.o.rotation.x = 0; kedi.hedef = 0.2; }
  }

  var yu = new THREE.Mesh(KM.yunus(), mY); yu.scale.setScalar(0.95); yu.rotation.order = "YXZ"; yu.visible = false; yu.frustumCulled = false; KG.add(yu); var yh = null;
  function atla(x0, z0, x1, z1, y, s, bek) { yh = { m: "a", a: new V(x0, 0, z0), b: new V(x1, 0, z1), h: y, s: s || 1.5, t: -(bek || 0), c: 0 }; }
  function bak(x, z, s) { yh = { m: "b", a: new V(x, 0, z), s: s || 4, t: 0, c: 0 }; }
  function yunusTik(dt, t) {
    U.uYu.value.w = 0; if (!yh) { yu.visible = false; return; } yh.t += dt; if (yh.t < 0) return; var u = yh.t / yh.s, p = yu.position; if (u >= 1) { yh = yh.son ? yh.son() : null; return; } yu.visible = true;
    if (yh.m === "a") {
      p.lerpVectors(yh.a, yh.b, u); var k = u * 2 - 1, H = yh.h + 1.1; p.y = H * (1 - k * k) - 1.1; var yy = Math.atan2(yh.b.x - yh.a.x, yh.b.z - yh.a.z), L = yh.a.distanceTo(yh.b); yu.rotation.y = yy; yu.rotation.x = Math.atan2(4 * H * k, L); yu.rotation.z = Math.sin(u * 3.14) * 0.25; mY.uniforms.uBuk.value = 0.22 * Math.sin(u * 3.14); mY.uniforms.uKen.value = Math.sin(yh.t * 13) * 0.12;
      if (!yh.c && p.y > -0.15) { yh.c = 1; S.ef("sicrama"); S.ef("yunus"); sicra(p.x, p.z, 26); } if (yh.c === 1 && u > 0.6 && p.y < 0.1) { yh.c = 2; sicra(p.x, p.z, 40); }
    } else { var g = smooth(0, 0.14, u) * (1 - smooth(0.86, 1, u)); U.uYu.value.set(yh.a.x + 0.05, yh.a.z + 0.05, 0, g); g = smooth(0, 0.14, u) * (1 - smooth(0.86, 1, u)); p.set(yh.a.x, -1.2 + g * 1.12 + Math.sin(t * 2.2) * 0.05, yh.a.z); yu.rotation.set(-0.78, 1.15 - 0.55 * smooth(0.45, 0.6, u) + 0.12 * Math.sin(t * 1.1), Math.sin(t * 1.7) * 0.09 + 0.12 * smooth(0.5, 0.62, u)); mY.uniforms.uBuk.value = 0.1; mY.uniforms.uKen.value = 0; if (!yh.c && u > 0.05) { yh.c = 1; sicra(p.x, p.z, 10); S.ef("yunus"); } }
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
  var hkI = 0;
  function halka(x, z) { U.uHk.value[hkI].set(x, z, 0); hkI = (hkI + 1) % 3; }
  function sicra(x, z, n) { halka(x, z); for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, h = Math.random(); zerre(x + Math.cos(a) * 0.25, 0.05, z + Math.sin(a) * 0.25, Math.cos(a) * (0.5 + h), 1.4 + Math.random() * 2.4, Math.sin(a) * (0.5 + h), 0.9, [0.45, 0.58, 0.8], 0.1 + Math.random() * 0.1); } }
  function kivilcim(p, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, r = 0.8 + Math.random() * 1.4; zerre(p.x, p.y, p.z, Math.cos(a) * r, 0.8 + Math.random() * 1.8, Math.sin(a) * r, 1.1, [1, 0.62, 0.25], 0.16); } }
  function havai() { var x = (Math.random() - 0.5) * 11, y = 9.5 + Math.random() * 3, z = -3 + Math.random() * 4, c = RN[Math.floor(Math.random() * 4)]; for (var i = 0; i < 80; i++) { var a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = 2.4 + Math.random() * 0.5; zerre(x, y, z, Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r + 0.5, Math.sin(b) * Math.sin(a) * r, 1.6, c, 0.22); } S.ef("patla"); }
  function zerreTik(dt) { U.uHk.value.forEach(function (h) { if (h.z >= 0) { h.z += dt; if (h.z > 3) h.z = -1; } }); for (var i = 0; i < DN; i++) { if (dm[i] <= 0) continue; dm[i] -= dt; var k = i * 3; dv[k + 1] -= 4.2 * dt; dp[k] += dv[k] * dt; dp[k + 1] += dv[k + 1] * dt; dp[k + 2] += dv[k + 2] * dt; if (dm[i] <= 0 || dp[k + 1] < -0.1) { dm[i] = 0; dp[k + 1] = -50; } if (dm[i] < 0.4) { dc[k] *= 0.93; dc[k + 1] *= 0.93; dc[k + 2] *= 0.93; } } dg2.attributes.position.needsUpdate = dg2.attributes.aS.needsUpdate = dg2.attributes.color.needsUpdate = true; }

  var saat = new Date().getHours() + new Date().getMinutes() / 60, GUNLER = [[0, [0.16, 0.24, 0.45], [0.05, 0.08, 0.2], 0], [5.5, [0.16, 0.24, 0.45], [0.05, 0.08, 0.2], 0], [7.5, [0.95, 0.58, 0.42], [0.36, 0.42, 0.66], 0.55], [10, [0.74, 0.82, 0.92], [0.46, 0.6, 0.8], 0.9], [15, [0.76, 0.8, 0.86], [0.46, 0.58, 0.76], 0.85], [17.4, [0.86, 0.45, 0.36], [0.26, 0.24, 0.5], 0.4], [19, [0.2, 0.22, 0.46], [0.06, 0.08, 0.22], 0], [24, [0.16, 0.24, 0.45], [0.05, 0.08, 0.2], 0]];
  function saatKur(h) { for (var i = 0; i < GUNLER.length - 1; i++) if (h <= GUNLER[i + 1][0]) { var a = GUNLER[i], b = GUNLER[i + 1], t = (h - a[0]) / (b[0] - a[0]); U.uG1.value.set(lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t), lerp(a[1][2], b[1][2], t)); U.uG2.value.set(lerp(a[2][0], b[2][0], t), lerp(a[2][1], b[2][1], t), lerp(a[2][2], b[2][2], t)); U.uGun.value = lerp(a[3], b[3], t); return; } }
  saatKur(saat);
  var odaRT = new THREE.WebGLRenderTarget(448, 336, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }), odaS = new THREE.Scene(), odaK = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), odaN = 0; U.uR.value = odaRT.texture;
  odaS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uG1: U.uG1, uG2: U.uG2, uGun: U.uGun }, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: "uniform float uT,uGun;uniform vec3 uG1,uG2;varying vec2 vU;float h(float n){return fract(sin(n*127.1)*43758.5);}float bx(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}void main(){vec2 q=vec2(-.95+vU.x*1.9,-.6+vU.y*1.3);" +
      "vec3 o=mix(vec3(.105,.06,.055),vec3(.20,.12,.10),smoothstep(-.5,.6,q.y+q.x*.25))*(1.+uGun*1.5);q*=1.75;vec2 w=q-vec2(-.05,.36);float pn=bx(w,vec2(0.),vec2(.25,.33),.022);vec3 dis=mix(uG1,uG2,smoothstep(-.3,.35,w.y));vec3 ev=mix(vec3(.035,.05,.12),uG1*.42+uG2*.12,uGun);for(int i=0;i<9;i++){float f=float(i);float e=bx(w,vec2(-.27+f*.066,-.33),vec2(.03,.05+.13*h(f+3.)),.012);dis=mix(dis,ev,e*.8);}for(int i=0;i<16;i++){float f=float(i);vec2 c=vec2(h(f)*.48-.24,mod(h(f+9.)*.7-uT*(.012+.012*h(f+4.)),.7)-.35);dis+=vec3(.5,.55,.65)*smoothstep(.012,.004,length(w-c))*.4;}for(int i=0;i<10;i++){float f=float(i);vec2 c=vec2(h(f+40.)*.46-.23,-.32+h(f+50.)*.15);dis+=vec3(.9,.55,.25)*smoothstep(.017,.012,length(w-c))*.22*(1.-uGun);}" +
      "float ce=max(bx(w,vec2(0.),vec2(.012,.36),.012),bx(w,vec2(0.,.07),vec2(.27,.011),.012));float cv=bx(w,vec2(0.),vec2(.275,.355),.02);o=mix(o,vec3(.30,.23,.19)*(1.+uGun*.8),cv);o=mix(o,dis,pn*(1.-ce));o+=(mix(vec3(.05,.08,.16),uG1*.22,uGun))*exp(-length(w)*3.)*.6;" +
      "for(int i=0;i<26;i++){float f=float(i);float x=-.72+f*.06;vec2 c=vec2(x,.83-.13*abs(sin(f*.52+.4))+.02*h(f));float r=.016+.007*h(f+2.);vec3 k=mix(vec3(1.,.6,.25),vec3(1.,.4,.42),step(.6,h(f+7.)));float l=length(q-c);o+=k*(smoothstep(r,r*.72,l)*.5+.012/(.02+l*l*60.)*.10)*(.7+.3*sin(uT*1.4+f*2.));}gl_FragColor=vec4(sqrt(clamp(o,0.,1.)),1.);}" })));
  function odaCiz() { if (U.uOda.value <= 0 || odaN++ % 3) return; ren.setRenderTarget(odaRT); ren.render(odaS, odaK); ren.setRenderTarget(null); }
  var gok = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform float uOda,uTop;uniform sampler2D uR;varying vec3 vD;void main(){vec3 d=normalize(vD);vec2 q=vec2(atan(d.x,-d.z),d.y/max(.2,length(d.xz)));vec3 c=vec3(0.);" +
      "if(uOda<.999){c=mix(vec3(.075,.09,.215),vec3(.018,.025,.08),smoothstep(-.02,.7,q.y));c+=vec3(.10,.065,.13)*exp(-abs(q.y)*7.)*(.6+uTop*.7);c=mix(c,vec3(.014,.026,.066),smoothstep(.0,-.12,q.y));}" +
      "if(uOda>0.){vec3 o=texture2D(uR,clamp((q+vec2(.95,.6))/vec2(1.9,1.3),.002,.998)).rgb;c=mix(c,o*o,uOda);}gl_FragColor=vec4(pow(c,vec3(1./1.35)),1.);}" })); gok.renderOrder = -10; gok.frustumCulled = false; sah.add(gok);

  var ms = KM.masa(), mz = ms.Z, mm = new THREE.Mesh(ms.geo, mM); mm.frustumCulled = false; mm.renderOrder = -3; MG.add(mm);
  var plan = yazi(1024, 890, function (x, w, h) {
    x.fillStyle = "#2f5794"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(255,255,255,.13)"; x.lineWidth = 1; for (var i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (i = 0; i < h; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 4; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 2.5; KM.KAT.forEach(function (k) { x.beginPath(); x.ellipse(360 + k.x * 30, 340 + k.z * 30, k.a * 30, k.b * 30, 0, 0, 7); x.stroke(); }); YER.forEach(function (y) { x.strokeRect(360 + y.x * 30 - 22, 340 + y.z * 30 - 16, 44, 32); });
    x.fillStyle = "#2f5794"; x.fillRect(286, 548, 452, 232); x.strokeRect(286, 548, 452, 232); x.fillStyle = "#fff"; [["PROJE", "Queen Games Mah."], ["ÇİZEN", "Nunu"], ["KONTROL", "Mimar Büş"], ["RUHSAT", "yok"]].forEach(function (s, i) { x.globalAlpha = 0.72; x.font = "700 26px Figtree,Arial"; x.fillText(s[0], 302, 586 + i * 58, 112); x.globalAlpha = 1; x.font = "700 32px Figtree,Arial"; x.fillText(s[1], 432, 587 + i * 58, 298); if (i) { x.beginPath(); x.moveTo(286, 548 + i * 58); x.lineTo(738, 548 + i * 58); x.stroke(); } }); x.beginPath(); x.moveTo(420, 548); x.lineTo(420, 780); x.stroke();
  });
  var mas = new THREE.Mesh(new THREE.PlaneGeometry(420, 260), new THREE.ShaderMaterial({ uniforms: Object.assign({ uM: { value: plan } }, U), vertexShader: "varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: ORT + "uniform sampler2D uM;varying vec3 vP;float ku(vec2 p,vec2 c,vec2 b,float a,float y){p-=c;p=vec2(cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y);vec2 d=abs(p)-b;float m=length(max(d,0.))+min(max(d.x,d.y),0.);return (1.-y*smoothstep(3.4,-.6,m))*(1.-.45*smoothstep(.7,-.2,m));}float gl(vec2 p,vec2 c,float r,float y){return 1.-y*(1.-smoothstep(r*.75,r*1.55,length(p-c)));}void main(){vec2 p=vP.xz;float sr=p.y/16.+.3,tb=floor(sr),fy=fract(sr);vec2 gx=dFdx(p),gy=dFdy(p);vec4 tx=textureGrad(uD,vec3(p.x*.016+tb*.37,p.y*.055+tb*.21,7.),vec2(gx.x*.016,gx.y*.055),vec2(gy.x*.016,gy.y*.055));vec4 t2=textureGrad(uD,vec3(p.x*.05+tb*.6,p.y*.13,7.),vec2(gx.x*.05,gx.y*.13),vec2(gy.x*.05,gy.y*.13));float dm=tx.z*.7+t2.z*.3;vec3 a=mix(vec3(.20,.095,.045),vec3(.42,.225,.11),dm)*(.88+.24*fract(sin(tb*12.9)*437.5));float dr=min(fy,1.-fy);a*=.5+.5*smoothstep(0.,.02,dr);vec3 n=normalize(vec3((t2.x-.5)*.18,1.,(tx.y-.5)*.35+.5*(smoothstep(.03,0.,fy)-smoothstep(.97,1.,fy))));float par=.9;vec2 q=p-vec2(1.,17.);float k=-.05;q=vec2(cos(k)*q.x-sin(k)*q.y,sin(k)*q.x+cos(k)*q.y);vec2 kd=abs(q)-vec2(23.,21.);float kg=length(max(kd,0.))+min(max(kd.x,kd.y),0.);a*=1.-.35*smoothstep(.9,0.,kg)*step(0.,kg);q=q/vec2(46.,42.)+.5;q.y=1.-q.y;if(kg<0.){vec3 t=texture2D(uM,q).rgb;vec4 kt=texture2D(uD,vec3(p*.09,4.));a=t*t*(.9+.12*kt.z);n=normalize(vec3((kt.x-.5)*.1,1.,(kt.y-.5)*.1));par=.12;}" +
      "float s=gl(p,vec2(1.2,-1.),10.6,.8)*ku(p,vec2(8.75,16.75),vec2(6.35,4.75),.16,.5)*ku(p,vec2(-7.75,16.3),vec2(4.1,2.0),-.26,.42)*gl(p,vec2(-13.5,-10.6),5.2,.75)*gl(p,vec2(6.,-22.),9.,.6);float l=.24+.95*exp(-dot(p-vec2(-16.,4.),p-vec2(-16.,4.))*.0007);l*=mix(1.,.85+.3*n.x*-1.+.15,par);vec3 c=a*(vec3(1.05,.7,.43)*l*s*mix(1.,.9,uGun)+mix(vec3(.05,.06,.1),vec3(.30,.33,.40),uGun)*(.5+.5*s));vec3 v=normalize(cameraPosition-vP),R=reflect(-v,n);c+=par*s*(vec3(1.,.72,.45)*pow(max(0.,dot(R,normalize(vec3(-.6,.42,-.35)))),22.)*.16+mix(vec3(.20,.24,.36),uG1,uGun)*pow(max(0.,dot(R,normalize(vec3(-.05,.55,-1.)))),26.)*.09)*(.6+.8*dm);float r=length(p);c+=a*vec3(1.,.55,.24)*uTop*1.5*smoothstep(34.,9.,r)*(.55+.45*s);gl_FragColor=vec4(ton(c),uOda);}" })); mas.material.transparent = true; mas.renderOrder = -4; mas.rotation.x = -Math.PI / 2; mas.position.set(0, mz, -40); MG.add(mas);
  var plk = new THREE.Mesh(new THREE.CylinderGeometry(9.02, 9.02, 1.75, 40, 1, true, -0.62, 1.24), new THREE.ShaderMaterial({ transparent: true, uniforms: Object.assign({ uM: { value: yazi(1024, 160, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#f3d489"); g.addColorStop(0.5, "#d9a845"); g.addColorStop(1, "#b98527"); x.fillStyle = g; yuvar(x, 4, 4, w - 8, h - 8, 30); x.fill(); x.strokeStyle = "#8a5f1c"; x.lineWidth = 4; yuvar(x, 18, 18, w - 36, h - 36, 20); x.stroke(); x.fillStyle = "#4d3208"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 62px 'Young Serif',Georgia,serif"; x.fillText("Queen Games Mahallesi · Nüfus 2", w / 2, h / 2 + 4, w - 90); }) } }, U), vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D uM;uniform float uOda;varying vec2 vU;void main(){vec4 t=texture2D(uM,vU);float k=.62+.5*exp(-pow((vU.x-.34)*4.,2.));gl_FragColor=vec4(t.rgb*k,t.a*uOda);}" })); plk.position.y = mz + 2.45; plk.rotation.y = -0.2; plk.renderOrder = -2; MG.add(plk);
  var PR = {}; Object.keys(ms.par).forEach(function (ad) { var q = ms.par[ad], g = new THREE.Group(), mt = mat({ MASA: 1 }), m = new THREE.Mesh(q.geo, mt); mt.transparent = true; m.frustumCulled = false; m.renderOrder = -3; g.add(m); g.position.fromArray(q.p); g.rotation.order = "YXZ"; g.rotation.y = q.ry; MG.add(g); PR[ad] = { g: g, mt: mt, y0: q.p[1], y: 0, v: 0, a: 0, w: 0, b: 0, x: 0, f: 0 }; });
  buhar(0, 4.9, 0, 6, 9, PR.bardak.g, -2);
  var sirt = etiket(4.4, 1.12, yazi(512, 130, function (x, w, h) { x.fillStyle = "#efd79c"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 84px 'Young Serif',Georgia,serif"; x.fillText("B. S.", w / 2, h / 2 + 4); }), -2); sirt.position.set(-1.6, 0.99, 4.83); sirt.renderOrder = -2; PR.kitap.g.add(sirt);
  var golgeB = etiket(9.4, 8.4, yazi(128, 128, function (x, w) { var g = x.createRadialGradient(64, 64, 26, 64, 64, 62); g.addColorStop(0, "rgba(8,6,18,.62)"); g.addColorStop(0.45, "rgba(8,6,18,.36)"); g.addColorStop(1, "rgba(8,6,18,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); }), -2); golgeB.rotation.x = -Math.PI / 2; golgeB.position.set(-0.7, 1.96, -0.5); golgeB.renderOrder = -2.6; PR.kitap.g.add(golgeB);
  function pilDok(n) { return yazi(512, 232, function (x, w, h) { x.clearRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,.94)"; x.beginPath(); x.moveTo(w * 0.52, h * 0.2); x.lineTo(w * 0.445, h * 0.55); x.lineTo(w * 0.495, h * 0.55); x.lineTo(w * 0.47, h * 0.82); x.lineTo(w * 0.56, h * 0.44); x.lineTo(w * 0.508, h * 0.44); x.lineTo(w * 0.545, h * 0.2); x.closePath(); x.fill(); for (var i = 0; i < 4; i++) { var a = 40 + i * 30; x.beginPath(); x.arc(a, h - 40, 8.5, 0, 7); x.fillStyle = i < n ? "#ffffff" : "rgba(150,70,100,.55)"; x.fill(); if (i < n) { var g = x.createRadialGradient(a, h - 40, 4, a, h - 40, 24); g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(a - 26, h - 66, 52, 52); } } }); }
  var PIL = [0, 1, 2, 3, 4].map(pilDok), pilY = etiket(7.2, 3.26, PIL[0], -2, null, 1.5); pilY.rotation.x = -Math.PI / 2; pilY.position.set(0, 0.905, 0); pilY.renderOrder = -2; PR.pil.g.add(pilY);
  var KBL = (function () {
    var at = PR.kablo.g.children[0].geometry.attributes.position, ilk = new Float32Array(at.array), n = at.count, pay = new Float32Array(n), c = new THREE.CatmullRomCurve3(ms.kb).getPoints(120), i, j, d, en, t; at.usage = THREE.DynamicDrawUsage;
    for (i = 0; i < n; i++) { en = 1e9; t = 0; for (j = 0; j < 121; j++) { d = Math.pow(c[j].x - ilk[i * 3], 2) + Math.pow(c[j].y - ilk[i * 3 + 1], 2) + Math.pow(c[j].z - ilk[i * 3 + 2], 2); if (d < en) { en = d; t = j / 120; } } t = Math.min(1, Math.max(0, (t - 0.04) / 0.72)); pay[i] = 1 - t * t * (3 - 2 * t); }
    PR.pil.g.updateMatrix(); return { at: at, ilk: ilk, pay: pay, ters: PR.pil.g.matrix.clone().invert(), m: new THREE.Matrix4(), v: new THREE.Vector3(), dur: true };
  })();
  function kabloTik() {
    var q = PR.pil, dur = q.y < 0.001 && Math.abs(q.a) < 0.0004, a = KBL.at.array, i, n = KBL.pay.length, w; if (dur && KBL.dur) return; KBL.dur = dur;
    q.g.updateMatrix(); KBL.m.multiplyMatrices(q.g.matrix, KBL.ters);
    for (i = 0; i < n; i++) { w = dur ? 0 : KBL.pay[i]; var x = KBL.ilk[i * 3], y = KBL.ilk[i * 3 + 1], z = KBL.ilk[i * 3 + 2]; if (w) { KBL.v.set(x, y, z).applyMatrix4(KBL.m); x += (KBL.v.x - x) * w; y += (KBL.v.y - y) * w; z += (KBL.v.z - z) * w; } a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; }
    KBL.at.needsUpdate = true;
  }
  function zipla(ad, v, w) { var q = PR[ad]; q.v = v; q.w += w; q.f = 1; }
  function esyaTik(dt) { if (!MG.visible) return; ["kitap", "bardak", "pil"].forEach(function (ad) { var q = PR[ad], tb = ad === "bardak" ? PR.kitap.y : 0; if (q.v || q.y > tb) { q.v -= 46 * dt; q.y += q.v * dt; if (q.y <= tb) { q.y = tb; if (q.v < -3.2) { q.v = -q.v * 0.34; q.w += (q.a > 0 ? -1 : 1) * 0.35; S.ef("tik"); } else q.v = 0; } } else if (ad === "bardak") q.y = tb; q.w += (-150 * q.a - 9 * q.w) * dt; q.a += q.w * dt; q.f *= Math.pow(0.04, dt); q.g.position.y = q.y0 + q.y; q.g.rotation.z = q.a; q.g.rotation.x = q.a * 0.5; q.mt.uniforms.uPar.value = q.f * 0.55; }); kabloTik(); }
  var dev = Kedi(mM, MG), DS = 33; dev.o.scale.setScalar(DS); dev.o.position.set(5, mz - 34, -25); dev.o.rotation.y = -0.16; dev.o.traverse(function (o) { o.renderOrder = -3.5; }); dev.cik = 0;

  function cam(yuz) { return new THREE.Mesh(new THREE.SphereGeometry(GR, 64, 44), new THREE.ShaderMaterial({ uniforms: U, side: yuz, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "varying vec3 vN,vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: "uniform float uOda,uTop;varying vec3 vN,vV;float bx(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}void main(){vec3 n=normalize(vN),v=normalize(vV);" + (yuz === THREE.BackSide ? "n=-n;" : "") + "float f=pow(1.-max(0.,dot(n,v)),3.2);vec3 r=reflect(-v,n);vec2 q=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)));vec3 c=vec3(.42,.52,.78)*f*.75+vec3(1.,.62,.32)*pow(1.-max(0.,dot(n,v)),7.)*.55;" + (yuz === THREE.BackSide ? "c*=.45;" : "float p=bx(q,vec2(-.95,.62),vec2(.24,.3),.02)*(1.-max(bx(q,vec2(-.95,.62),vec2(.018,.4),.008),bx(q,vec2(-.95,.66),vec2(.3,.016),.008)));c+=vec3(1.,.86,.68)*p*.30;c+=vec3(.6,.75,1.)*bx(q,vec2(1.2,.5),vec2(.05,.42),.05)*.12;") + "float a=clamp(f*.32,0.,1.);gl_FragColor=vec4(c*uOda,a*uOda);}" })); }
  var c1 = cam(THREE.BackSide), c2 = cam(THREE.FrontSide); c1.position.y = c2.position.y = GY; c1.renderOrder = -5; c2.renderOrder = 20; MG.add(c1); MG.add(c2);

  var W = 1, H = 1, tavan = (navigator.deviceMemory && navigator.deviceMemory <= 4) ? 1.6 : 2, durum = "bekle", T = 0, olcek = 1;
  function boyut() { W = innerWidth; H = innerHeight; var d = Math.min(window.devicePixelRatio || 1, tavan) * olcek; ren.setPixelRatio(d); ren.setSize(W, H, false); kam.aspect = W / H; kam.updateProjectionMatrix(); U.uPx.value = H * d / (2 * Math.tan(kam.fov * Math.PI / 360)); }
  addEventListener("resize", boyut); boyut();
  var ort = 17, yavas = 0, onceki = 0;
  function kare(t) { var d = t - onceki; onceki = t; if (d <= 0 || d > 250) return; ort += (d - ort) * 0.07; yavas = ort > 24 ? yavas + d : Math.max(0, yavas - d); if (yavas > 800 && olcek > 0.5) { olcek -= ort > 36 ? 0.26 : 0.17; yavas = 0; ort = 17; boyut(); } }

  var KA = { t: new V(0, 1.6, -1), y: 0.1, e: 0.2, w: 11, h: 9, k: 0 }, sek = null, el = { y: 0, e: 0, vy: 0 }, sar = 0;
  function uzak(w, h) { var a = Math.tan(kam.fov * Math.PI / 360); return Math.max(w / (2 * a * kam.aspect), h / (2 * a)); }
  function git(s, sure, egri) { sek = { a: { t: KA.t.clone(), y: KA.y, e: KA.e, w: KA.w, h: KA.h, k: KA.k }, b: s, t: 0, s: sure || 1.4, eg: egri }; }
  function koy(s) { KA.t.set(s.t[0], s.t[1], s.t[2]); KA.y = s.y; KA.e = s.e; KA.w = s.w; KA.h = s.h; KA.k = s.k || 0; sek = null; }
  function kamTik(dt) {
    if (sek) { sek.t += dt; var u = Math.min(1, sek.t / sek.s), e = sek.eg === "duz" ? u : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = sek.a, b = sek.b; KA.t.set(lerp(a.t.x, b.t[0], e), lerp(a.t.y, b.t[1], e), lerp(a.t.z, b.t[2], e)); KA.y = lerp(a.y, b.y, e); KA.e = lerp(a.e, b.e, e); KA.w = a.w * Math.pow(b.w / a.w, e); KA.h = a.h * Math.pow(b.h / a.h, e); KA.k = lerp(a.k, b.k || 0, e); if (u >= 1) sek = null; }
    if (!surukle) { if (durum === "yak") { el.y *= Math.pow(0.25, dt); el.e *= Math.pow(0.2, dt); } }
    var d = uzak(KA.w, KA.h), y = KA.y + (durum === "kure" ? 0 : el.y) + Math.sin(T * 0.23) * 0.012, e = Math.max(0.03, Math.min(1.2, KA.e + el.e + Math.sin(T * 0.31) * 0.006)); kam.position.set(KA.t.x + Math.sin(y) * Math.cos(e) * d, KA.t.y + Math.sin(e) * d, KA.t.z + Math.cos(y) * Math.cos(e) * d); kam.lookAt(KA.t.x, KA.t.y + KA.k * d, KA.t.z); U.uSis.value.set(d + 7, d + 34);
  }

  var LIT = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], YAK = [];
  function yak(i, hemen) { if (LIT[i]) return; LIT[i] = 1; if (hemen && i === 6) { pkt.visible = false; pkT = 2; } if (hemen) { U.uLit.value[i] = 1; U.uStr.value[i] = 1.1; } else YAK.push({ i: i, t: 0 }); }
  var kirp = 0;
  function isikTik(dt) {
    if (kirp > 0) { kirp -= dt; var kf = kirp <= 0 ? 1 : kirp > 1.05 ? 1 : kirp > 0.95 ? 0.25 : kirp > 0.85 ? 0.9 : kirp > 0.35 ? 0.04 : kirp > 0.27 ? 0.8 : kirp > 0.2 ? 0.3 : 1.15; LIT.forEach(function (l, i) { if (l) { U.uLit.value[i] = kf; U.uStr.value[i] = kf > 0.5 ? 1.1 : 0; } }); }
    YAK = YAK.filter(function (y) { y.t += dt; var t = y.t, f = t < 0.08 ? 0.7 : t < 0.18 ? 0.1 : t < 0.26 ? 0.9 : t < 0.34 ? 0.35 : 1; U.uLit.value[y.i] = f * (t < 0.34 ? 1 : 1 + 0.35 * Math.exp(-(t - 0.34) * 3)); U.uStr.value[y.i] = Math.max(0, (t - 0.5) / 1.5) * 1.1; if (t > 2.6) { U.uLit.value[y.i] = 1; U.uStr.value[y.i] = 1.1; return false; } return true; });
    var s = 0; U.uLit.value.forEach(function (x) { s += Math.min(1, x); }); U.uTop.value = s / 10;
    paketTik(dt);
    if (LIT[5]) harfler.forEach(function (m, i) { harfT += dt / 5; var u = Math.max(0, Math.min(1, (harfT - 0.45 - i * 0.16) / 0.42)); m.scale.y = Math.max(0.03, Math.abs(Math.cos(u * Math.PI))); if (u > 0.5 && !m.userData.d) { m.userData.d = true; m.material.uniforms.uM.value = m.userData.y; S.ef("tik"); } });
    if (LIT[3]) { esT += dt; es.forEach(function (m, i) { var u = Math.max(0, Math.min(1, (esT - 0.8 - [0, 1.5, 0.45, 1.95][i]) / 0.45)); m.scale.x = Math.max(0.03, Math.abs(Math.cos(u * Math.PI))); if (u > 0.5 && !m.userData.d) { m.userData.d = true; m.material.uniforms.uM.value = m.userData.y; S.ef("tik"); m.getWorldPosition(pv); KG.worldToLocal(pv); for (var q = 0; q < 6; q++) zerre(pv.x + (Math.random() - 0.5) * 0.4, pv.y + 0.2, pv.z + 0.1, (Math.random() - 0.5) * 0.9, 1.5 + Math.random(), 0.3, 1, [1, 0.36, 0.5], 0.13); } }); }
    if (LIT[8]) { syT += dt; rk.forEach(function (m, i) { if (m.userData.d) return; var b = 1.1 + i * 0.5; if (syT > b) { m.userData.d = true; m.material.uniforms.uM.value = RT["2409".charAt(i)]; S.ef("tik"); } else m.material.uniforms.uM.value = RT[Math.floor(syT * 14 + i * 3) % 10]; }); }
    if (LIT[9]) { asT += dt; if (asT > 1.3 && !asT1) { asT1 = true; tht.material.uniforms.uM.value = thtB; S.ef("tik"); } }
    isin.rotation.y = T * 0.55 + 1.4; isin.rotation.x = -0.03;
  }
  var harfT = 0, esT = 0;

  var yz = $("yazi"), yzT = 0;
  function soyle(a, b, sure) { yz.classList.remove("var"); clearTimeout(yzT); setTimeout(function () { yz.innerHTML = ""; var p = document.createElement("p"); p.textContent = a; yz.appendChild(p); if (b) { var s = document.createElement("small"); s.textContent = b; yz.appendChild(s); } yz.classList.add("var"); }, 140); if (sure) yzT = setTimeout(function () { yz.classList.remove("var"); }, sure * 1000); }
  function sus() { clearTimeout(yzT); yz.classList.remove("var"); }

  var FILM = [
    { s: 5.4, a: { t: [0.6, 0.7, 2.6], y: 0.75, e: 0.06, w: 6.6, h: 5.4 }, b: { t: [-0.4, 1.7, 0.6], y: 0.25, e: 0.13, w: 8.6, h: 8 }, f: function () { S.uzaktan(); son(1.0, function () { soyle("Queen Games Mahallesi", "nüfus: 2 (1 Kedi)"); }); } },
    { s: 3.4, a: { t: [0.2, 2.2, -1.6], y: -0.45, e: 0.24, w: 6.4, h: 6 }, b: { t: [0.2, 2.5, -1.8], y: -0.3, e: 0.22, w: 5.8, h: 5.4 }, f: function () { soyle("bir süredir: 0", "arkadaki paketi de soran yok"); } },
    { s: 6.0, a: { t: [-2.2, 0.9, 2.98], y: 0.24, e: 0.1, w: 1.75, h: 1.7 }, b: { t: [-2.2, 0.88, 2.98], y: 0.28, e: 0.1, w: 1.55, h: 1.5 }, f: function () { kedi.hedef = 0.32; son(0.5, function () { soyle("kedi hiç üstüne alınmadıııı"); }); son(2.7, function () { kedi.hedef = 3.35; }); son(3.9, function () { S.ef("miyav"); }); } },
    { s: 4.6, a: { t: [-5.0, 2.5, 1.25], y: 0.62, e: 0.32, w: 2.7, h: 2.5 }, b: { t: [-5.0, 2.55, 1.25], y: 0.4, e: 0.36, w: 2.5, h: 2.3 }, f: function () { soyle("meyveler kendi arasında birleşmeye çalıştı", "olmadıı"); } },
    { s: 4.4, a: { t: [0.15, 0.62, 2.0], y: -0.5, e: 0.3, w: 1.9, h: 1.7 }, b: { t: [0.2, 0.62, 2.1], y: -0.3, e: 0.26, w: 1.6, h: 1.4 }, f: function () { soyle("piyon hâlâ hamle bekliyor", "satrancı sevmediğin için beklemeleri normal :D"); } },
    { s: 5.8, a: { t: [1.8, 0.35, 6.9], y: 0.1, e: 0.09, w: 2.2, h: 2 }, b: { t: [1.8, 0.33, 6.9], y: 0.2, e: 0.08, w: 1.9, h: 1.7 }, f: function () { bak(1.7, 6.9, 5.4); son(1.2, function () { soyle("Bu ben dasıudhaj"); }); } },
    { s: 6.4, a: { t: [0, 2.6, -0.6], y: -0.1, e: 0.2, w: 10.4, h: 9.5 }, b: { t: [0, 2.3, -0.4], y: 0, e: 0.3, w: 12.2, h: 11.5 }, f: function () { S.uzaktan(); $("baslik").classList.add("var"); son(4.9, function () { $("baslik").classList.remove("var"); }); } }
  ];
  var GENEL = { t: [0, 2.15, 0.2], y: 0, e: 0.33, w: 12.4, h: 12.2 };
  var ISLER = [], fi = -1, ft = 0;
  function son(s, f) { ISLER.push({ t: T + s, f: f }); }
  function isTik() { for (var i = 0; i < ISLER.length; i++) if (ISLER[i].t <= T) { var f = ISLER.splice(i, 1)[0].f; i--; f(); } }
  function sahneGec() { fi++; if (fi >= FILM.length) { yakmaya(); return; } var s = FILM[fi]; ft = s.s; $("perde").classList.add("kes"); setTimeout(function () { $("perde").classList.remove("kes"); }, 170); sus(); koy(s.a); git(s.b, s.s + 0.4, "duz"); s.f(); }

  var SOZ = [
    ["Peki Mademm :)", "meyveler seni görünce toparlandı, kâse resmen açık"],
    ["Kahveci", "Garson siparişş için geliyorr dsada"],
    ["Satranç", "bunu unutman normal dasuhdas"],
    ["Hafıza Düellosu", "dört kart da kalp çıktı, oyunun mantığı bozuldu ama şikâyet eden yoktuuu"],
    ["UNO", "elinde tek kart kalmış ama uno demeyi unutmuşşş, ceza iki kart"],
    ["Günün Kelimesi", "haftalardır NERDE yazıyordu, az önce değişti"],
    ["Galata Kulesi", "Galata’yı paketlemişler, bunun bir detayı var onu buluşunca söylerim"],
    ["Kız Kulesi", "fener de yandı, yunus havalı bir giriş yapacaktı ama neyse dsahdasdas"],
    ["Sayı Düellosu", "bir sayı tutmuş: 2409, nereden geldiğini sen bul"],
    ["Adam Asmaca", "bizim asmacadaki adam işi bırakmış, çatıda çay içiyor dasuhddsaas"]];
  var YAKIN = [{ t: [-5.0, 1.75, 1.6], y: 0.32, e: 0.2, w: 4.1, h: 4.4 }, { t: [5.0, 1.75, 1.6], y: -0.32, e: 0.2, w: 4.1, h: 4.4 }, { t: [0, 0.9, 2.1], y: 0.35, e: 0.42, w: 3.9, h: 3.4 }, { t: [-3.6, 2.4, 0], y: 0.24, e: 0.16, w: 4.1, h: 4.6 }, { t: [3.7, 2.9, 0], y: -0.24, e: 0.16, w: 4.2, h: 4.8 }, { t: [-1.35, 3.15, -1.6], y: 0.05, e: 0.17, w: 3.7, h: 4 }, { t: [0.1, 6.0, -5.4], y: 0.12, e: 0.1, w: 5.2, h: 7.4 }, { t: [-3.6, 1.5, 5.6], y: 0.28, e: 0.12, w: 7.6, h: 6.4 }, { t: [1.5, 3.7, -1.7], y: -0.08, e: 0.14, w: 3.3, h: 4 }, { t: [-1.7, 4.75, -3.4], y: 0.1, e: 0.12, w: 3, h: 3.4 }];
  function kilit(i) { return (i === 6 && sayi() < 8) || (i === 7 && sayi() < 9); }
  function sayi() { return LIT.reduce(function (a, b) { return a + b; }, 0); }
  function yakmaya() {
    durum = "yak"; fi = 99; ISLER = []; document.body.className = "yak"; $("baslik").classList.remove("var"); kedi.hedef = 0.35; git(GENEL, 2.4); S.ef("salter"); son(1.3, function () { soyle("şalter sende", "evlere dokun, ışıkları tek tek yak bakalımmm artıkkk"); }); isaretKur();
  }
  var isr = [];
  function isaretKur() { var k = $("isaret"); k.innerHTML = ""; isr = YER.map(function (y, i) { var b = document.createElement("button"); b.type = "button"; b.className = "nk"; b.setAttribute("aria-label", SOZ[i][0] + " ışığını yak"); b.innerHTML = "<i></i>"; b.onclick = function () { ac(i); }; k.appendChild(b); return b; }); sayacCiz(); }
  function sayacCiz() { var n = sayi(); $("sayac").innerHTML = YER.map(function (y, i) { return "<i" + (i < n ? ' class="on"' : "") + "></i>"; }).join(""); $("sayac").setAttribute("aria-label", n + " / 10 ışık yandı"); }
  var pv = V && new V();
  function ekranda(x, y, z) { pv.set(x, y, z).applyMatrix4(KG.matrixWorld).project(kam); return { x: (pv.x * 0.5 + 0.5) * W, y: (-pv.y * 0.5 + 0.5) * H, on: pv.z < 1 }; }
  function isaretTik() { if (durum !== "yak") return; isr.forEach(function (b, i) { var g = !LIT[i] && !kilit(i); b.classList.toggle("var", g); if (!g) return; var y = YER[i], p = ekranda(y.x, (y.y + y.ust) / 2, y.z), s = Math.max(27, Math.min(W - 27, p.x)); b.style.transform = "translate(" + s.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; }); }
  var son1 = 0;
  function ac(i) {
    if (durum !== "yak" || LIT[i] || kilit(i)) return; var n = sayi(); if (!n) S.muzik(); S.ac(); yak(i); S.ef("yak", n); S.katman(n); var y = YER[i]; kivilcim(new V(y.isik[0], y.isik[1] + 0.6, y.isik[2]), 14); kediGit(i); if (i === 6) { pkT = 0; ypT = 0; S.ef("paket"); } sayacCiz(); document.body.classList.add("basladi"); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    var d = T; son1 = d; el.vy = 0; git(YAKIN[i], 1.25); soyle(SOZ[i][1], SOZ[i][0]); yz.classList.add("soz");
    if (i === 7) { atla(-0.1, 7.7, -3.0, 8.3, 2.5, 2.0, 1.6); son(5.8, buyuk); return; }
    son(i === 6 ? 5.6 : 3.9, function () { if (son1 !== d || durum !== "yak") return; if (sayi() === 9) { git({ t: [-1.2, 2.0, 2.0], y: 0.12, e: 0.27, w: 11.6, h: 11.4 }, 1.8); soyle("bir tek fener kaldı"); } else if (sayi() === 8) { git({ t: [0, 4.2, -2.5], y: 0.05, e: 0.2, w: 9.5, h: 10.5 }, 1.8); soyle("şu paketi de açalım artık"); } else { git(GENEL, 1.6); sus(); } });
  }
  var MASA = { t: [0, 1.2, 3], y: 0, e: 0.3, w: 28.5, h: 46, k: 0.0 };
  function odaya(hemen) {
    MG.visible = true; durum = "kure"; document.body.className = "kure"; sus(); el.y = el.e = 0; hop = null; kedi.hedef = 0.2;
    if (hemen) { U.uOda.value = 1; koy(MASA); dev.cik = 1; dev.o.position.y = mz; }
  }
  function buyuk() {
    durum = "gec"; document.body.className = "gec"; sus(); MG.visible = true; el.y = el.e = 0; S.ef("ucus"); git({ t: [0, 3.2, 0], y: 0, e: 0.3, w: 15, h: 14 }, 2.6); atla(3.6, 7.8, -1.6, 7.9, 2.9, 1.8, 0.6);
    son(2.4, function () { git(MASA, 5.2); odaH = 1; }); son(5.6, function () { firtina = 0.9; S.ef("salla"); }); son(7.2, function () { dev.cik = 0.001; }); son(8.4, function () { S.ef("miyav"); });
    son(8.0, function () { odaya(); kaydet(); }); son(9.2, ipucuKur); son(11.5, notAc);
  }
  var odaH = 0;
  function kaydet() { if (ls("kr_isik") === "1") return; ls("kr_isik", "1"); ls("kr_gor", "1"); try { var kim = window.Hesap && Hesap.kim(); if (kim && kim.uid) Hesap.db().then(function (db) { db.collection("akis").add({ uid: kim.uid, o: "kure", k: "isik", v: 1, t: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {}); }); } catch (e) {} }

  var IPUCU = [
    { p: [7.2, 1.4, 16.4], e: "bardak", s: "bunun aynısı mahallede bir çatıda duruyor", a: "Bardak" },
    { p: [-8.0, -4.4, 16.2], e: "pil", s: "mahallenin elektriği buradan geliyormuşşş", a: "Pembe şarj aleti" },
    { p: [3.6, -4.2, 20.6], e: "kitap", s: "", a: "Bardağın altındaki kitap" },
    { p: null, e: "kule", s: "", a: "Galata Kulesi" }], ipB = [], ipV = [0, 0, 0, 0], ipAc = false;
  function ipucuKur() { if (ipB.length) return; var k = $("ipucu"); ipB = IPUCU.map(function (q, i) { var b = document.createElement("button"); b.type = "button"; b.className = "nk ip var"; b.setAttribute("aria-label", "İpucu: " + q.a); b.innerHTML = "<i></i>"; b.onclick = function () { ipucu(i); }; k.appendChild(b); return b; }); ipAc = true; }
  function ipucu(i) { if (!ipV[i]) { ipV[i] = 1; ipB[i].classList.add("tm"); } S.ef("ipucu", i); var n = ipV[0] + ipV[1] + ipV[2] + ipV[3], q = IPUCU[i].e; pilY.material.uniforms.uM.value = PIL[n]; if (q === "kule") ypT = 0; else if (q === "kitap") { zipla("kitap", 9, 0.5); setTimeout(function () { zipla("bardak", 15, -0.9); }, 40); } else zipla(q, q === "pil" ? 8.5 : 13, q === "pil" ? 0.6 : 0.9); if (q === "pil") kirp = 1.15; if (IPUCU[i].s) soyle(IPUCU[i].s, "", 6.5); else sus(); if (n === 4 && !ipucu.b) { ipucu.b = 1; son(6.8, function () { if (durum === "kure") { sus(); firtina = Math.max(firtina, 0.5); atla(-2.4, 7.7, 2.2, 7.3, 2.9, 1.7); for (var h = 0; h < 5; h++) son(0.3 + h * 0.7, havai); }  }); } }
  function ipucuTik() { if (durum !== "kure" || !ipAc) return; IPUCU.forEach(function (q, i) { var p; if (q.p) { pv.set(q.p[0], q.p[1], q.p[2]).project(kam); p = { x: (pv.x * 0.5 + 0.5) * W, y: (-pv.y * 0.5 + 0.5) * H }; } else p = ekranda(YER[6].x, 6.6, YER[6].z); ipB[i].style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; }); }
  function notAc() { if (!notVar) return; $("not").classList.add("var"); S.ef("kagit"); }
  var notVar = true;
  function notOku() { if (!window.fetch) return; fetch("kure-not.txt", { cache: "no-store" }).then(function (q) { return q.ok ? q.text() : null; }).then(function (t) { if (t === null) return; var L = t.replace(/^\uFEFF/, "").split(/\r?\n/).filter(function (x) { return x.trim(); }), k = $("notYazi"); notVar = L.length > 0; $("bNot").style.display = notVar ? "" : "none"; if (!notVar) return; k.innerHTML = ""; L.forEach(function (x) { var p = document.createElement("p"); p.textContent = x.trim(); k.appendChild(p); }); }).catch(function () {}); }
  notOku();

  var SELAM = ["Garson seni sordu, bir şey alır mısınız dedi", "kedi mamayı bitirmiş ama görmedim diyor", "piyon yerinden kıpırdamadı, gurur yaptı", "çöp adam hâlâ çatıda, üçüncü bardakta", "yunus bugün yüzmeye üşenmiş", "bugün de kar yağıyor, hayret", "Galata yerinde, baktım", "meyveler bugün kavga etmedi, not aldım", "nüfus hâlâ 2, sayımı yaptım"];

  var LAF = ["biri mahalleyi sallıyor", "Garson tepsiyi zor tuttu", "şah devrildi, sen zaten sevmiyordun dasad", "kedi yere yapıştı, iyi korkmaaa", "meyveler yine karıştı", "bu şiddette bir kar beklenmiyordu", "yunusu deniz tuttu dasbuyhd", "çöp adamın çayı döküldü"], li = 0;
  function salla(k) { firtina = Math.min(1.25, firtina + k); if (firtina > 0.75 && T - sonLaf > 2.6) { sonLaf = T; S.ef("salla"); soyle(LAF[li++ % LAF.length], "", 2.6); if (li % 3 === 0) atla(-2.6, 7.6, 2.0, 7.4, 2.7, 1.6); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} } }
  var sonLaf = -9;

  var surukle = null;
  function bas(e) { if (durum !== "yak" && durum !== "kure") return; surukle = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), h: 0 }; }
  function oyna(e) { if (!surukle) return; var dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; surukle.x = e.clientX; surukle.y = e.clientY; surukle.h += Math.abs(dx) + Math.abs(dy); if (durum === "kure") { sar += dx * 0.0065; el.vy = dx * 0.0065 * 60; el.e = Math.max(-0.1, Math.min(0.55, el.e + dy * 0.003)); var hiz = Math.abs(dx) + Math.abs(dy); if (hiz > 14) salla(hiz * 0.0035); } else { el.y = Math.max(-0.75, Math.min(0.75, el.y - dx * 0.005)); el.e = Math.max(-0.22, Math.min(0.5, el.e + dy * 0.003)); } }
  function birak(e) {
    if (!surukle) return; var s = surukle; surukle = null; if (s.h > 12 || performance.now() - s.t > 500) return; var x = e.clientX, y = e.clientY;
    function yakin(p, r) { return p.on && Math.hypot(p.x - x, p.y - y) < r; }
    if (durum === "yak") {
      var eb = null, en = 78; YER.forEach(function (q, i) { if (LIT[i] || kilit(i)) return; var p = ekranda(q.x, (q.y + q.ust) / 2, q.z), d = Math.hypot(p.x - x, p.y - y); if (d < en) { en = d; eb = i; } }); var k = kedi.o.position;
      if (yakin(ekranda(k.x, k.y + 0.5, k.z), 30) && en > 24) { S.ef("miyav"); soyle(["barıştınız mı bilmiyor, düşünüyor", "mama varsa konuşabilirmiş", "seni takip etmiyor, yolu aynı"][li++ % 3], "Kedi", 2.8); return; } if (eb !== null) { ac(eb); return; }
    }
    if (durum === "kure") { if (dev.cik >= 1 && yakin((function () { pv.set(5, mz + DS * 0.62, -22).project(kam); return { x: (pv.x * 0.5 + 0.5) * W, y: (-pv.y * 0.5 + 0.5) * H, on: true }; })(), W * 0.13)) { S.ef("miyav"); dev.bk = 0.12; soyle("mırr, içerideki akrabasıymış", "", 2.6); return; } atla(-2.4 + Math.random(), 7.7, 2.2, 7.3, 2.7, 1.6); }
  }
  cv.addEventListener("pointerdown", bas); addEventListener("pointermove", oyna); addEventListener("pointerup", birak); addEventListener("pointercancel", function () { surukle = null; });
  var hareket = false;
  function sensor() { if (hareket || !window.DeviceMotionEvent) return; function bagla() { hareket = true; var o = null; addEventListener("devicemotion", function (e) { var a = e.accelerationIncludingGravity; if (!a || durum !== "kure") return; if (o) { var d = Math.abs(a.x - o.x) + Math.abs(a.y - o.y) + Math.abs(a.z - o.z); if (d > 11) salla(d * 0.02); } o = { x: a.x, y: a.y, z: a.z }; }); } if (DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().then(function (r) { if (r === "granted") bagla(); }).catch(function () {}); else bagla(); }

  function basla() { ls("kr_gor", "1"); S.ac(); document.body.className = "film"; durum = "film"; ISLER = []; fi = -1; $("perde").classList.add("kes"); son(0.7, sahneGec); }
  function doldur() { for (var i = 0; i < 10; i++) { yak(i, true); S.katman(i); } S.muzik(); sayacCiz(); }
  $("basla").onclick = function () { if (ls("kr_isik") === "1" && !yeniden) { S.ac(); doldur(); odaya(true); ipucuKur(); var g = new Date(); son(1.8, function () { soyle(SELAM[(g.getFullYear() * 372 + g.getMonth() * 31 + g.getDate()) % SELAM.length], "", 5); }); } else basla(); };
  $("gec").onclick = function () { ls("kr_gor", "1"); if (durum === "film") yakmaya(); };
  $("notKapat").onclick = function () { $("not").classList.remove("var"); sensor(); S.ef("kagit"); };
  $("bSalla").onclick = function () { sensor(); firtina = 0; sonLaf = -9; salla(1.2); };
  $("bNot").onclick = function () { $("not").classList.toggle("var"); S.ef("kagit"); };
  $("bTekrar").onclick = function () { ls("kr_tekrar", "1"); location.reload(); };
  $("ses").onclick = function () { var v = S.sessiz(!S.sessiz()); this.classList.toggle("kapali", v); this.setAttribute("aria-pressed", v ? "true" : "false"); };
  [$("bMenu"), $("notMenu")].forEach(function (b) { b.onclick = menu; });
  document.addEventListener("visibilitychange", function () { S.dur(document.hidden); sonK = 0; });
  var yeniden = false; try { yeniden = localStorage.getItem("kr_tekrar") === "1"; localStorage.removeItem("kr_tekrar"); } catch (e) {}
  if (ls("kr_isik") === "1" && !yeniden) { $("basla").textContent = "Işıklar açık, gir"; $("girAlt").textContent = "Mahalle yerinde duruyor."; for (var z = 0; z < 10; z++) yak(z, true); }
  else $("basla").textContent = "Başlat";
  var bsYazi = $("basla").textContent, bsAc = function () { if (!$("basla").disabled) return; $("basla").textContent = bsYazi; $("basla").disabled = false; }; $("basla").textContent = "Hazırlanıyor…"; S.hazirla(function () { setTimeout(bsAc, 60); }); setTimeout(bsAc, 4500);
  $("sonra").onclick = function () { ls("kr_gor", "1"); menu(); };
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
    esyaTik(dt); kediTik(T, dt); yunusTik(dt, T); karTik(dt, T); zerreTik(dt); isikTik(dt); kamTik(dt); kam.updateMatrixWorld(); isaretTik(); ipucuTik();
  }
  function ciz() { odaCiz(); ren.render(sah, kam); }
  function dongu(t) { requestAnimationFrame(dongu); if (document.hidden) return; var dt = sonK ? Math.min(0.05, (t - sonK) / 1000) : 0.016; sonK = t; kare(t); adim(dt); ciz(); }
  if (AZ) FILM.forEach(function (s) { s.a = s.b; });
  function isit() {
    MG.visible = true; var o = U.uOda.value, rt = new THREE.WebGLRenderTarget(32, 32); U.uOda.value = 0.5; yu.visible = pkt.visible = true; yprk.forEach(function (m) { m.visible = true; });
    try { ren.compile(sah, kam); odaN = 0; odaCiz(); ren.setRenderTarget(rt); ren.render(sah, kam); ren.setRenderTarget(null); } catch (e) {}
    rt.dispose(); U.uOda.value = o; MG.visible = false; yu.visible = false; pkt.visible = ls("kr_isik") !== "1" || yeniden; yprk.forEach(function (m) { m.visible = false; });
  }
  isit();
  document.body.classList.add("hazir");
  if (TEST) window.__kr = { adim: adim, ciz: ciz, ac: ac, U: U, durum: function () { return durum; }, basla: basla, film: function (i) { S.ac(); durum = "film"; document.body.className = "film"; ISLER = []; fi = i - 1; sahneGec(); }, yakmaya: yakmaya, doldur: doldur, odaya: odaya, sayi: sayi, git: git, koy: koy, KA: KA, bilgi: function () { return ren.info; }, salla: salla, atla: atla, saat: saatKur, zipla: zipla, PR: PR, sah: sah, kam: kam, kedi: kedi, yu: yu, ipucuKur: ipucuKur, ipucu: ipucu, yakSon: function () { for (var i = 0; i < 10; i++) if (i < 6 || i > 7) yak(i, true); sayacCiz(); } };
  else requestAnimationFrame(dongu);
  var fz = document.fonts && document.fonts.load ? document.fonts.load("400 40px 'Young Serif'") : null; if (fz) fz.catch(function () {});
})();
