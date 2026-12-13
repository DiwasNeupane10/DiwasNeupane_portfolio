// @ts-nocheck
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const S = 2.8, DY = 1.0, wy = y => y * S - DY;

const E = {
  head: [0, .68, 0, .26, .33, .235], jaw: [0, .53, .02, .215, .19, .2],
  browL: [-.1, .745, .2, .085, .028, .045], browR: [.1, .745, .2, .085, .028, .045],
  nose: [0, .64, .215, .036, .075, .055], tip: [0, .575, .245, .034, .03, .034],
};

const EARS = [[-.262, .67, -.01, .035, .07, .05], [.262, .67, -.01, .035, .07, .05]];
const FACE = Object.values(E);

const surf = (x, y) => {
  let z = -9;
  for (const [cx, cy, cz, rx, ry, rz] of FACE) {
    const q = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
    if (q > 0) z = Math.max(z, cz + rz * Math.sqrt(q));
  }
  return z;
};

const nrm = (x, y) => {
  const e = .004;
  const dx = (surf(x + e, y) - surf(x - e, y)) / (2 * e);
  const dy = (surf(x, y + e) - surf(x, y - e)) / (2 * e);
  const l = Math.hypot(dx, dy, 1);
  return [-dx / l, -dy / l, 1 / l];
};

const hairline = (x, z) => {
  const front = Math.min(1, Math.max(0, (z + .02) / .3));
  return .72 + .08 * front + (Math.abs(x) > .18 ? .025 : 0);
};

export async function startDots(host) {
  let stopped = false;
  const ac = new AbortController();

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => host.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const page = host;
  const loader = $('.d-loader');
  const cnt = $('.d-count');
  const ringEl = $('.d-ring');
  const circles = [];

  for (let i = 0; i < 96; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const a = i / 96 * Math.PI * 2 - Math.PI / 2;
    c.setAttribute('cx', (92 * Math.cos(a)).toFixed(2));
    c.setAttribute('cy', (92 * Math.sin(a)).toFixed(2));
    ringEl.appendChild(c);
    circles.push(c);
  }

  function setProg(p) {
    const pc = Math.round(p * 100);
    cnt.textContent = String(pc).padStart(3, '0');
    loader.setAttribute('aria-valuenow', pc);
    circles.forEach((c, i) =>
      i / 96 < p ? c.setAttribute('data-on', '') : c.removeAttribute('data-on')
    );
  }

  const phase = p => {
    setProg(p);
    return new Promise(r => setTimeout(r, 24));
  };

  /* ---------- procedural male bust ---------- */

  function proc() {
    const parts = [];

    const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
        new THREE.Vector3(sx, sy, sz)
      );

    const add = (g, m) => {
      g.applyMatrix4(m);
      g = g.toNonIndexed();
      g.deleteAttribute('uv');
      parts.push(g);
    };

    const Sp = () => new THREE.SphereGeometry(1, 64, 48);

    const torso = new THREE.Shape();
    torso.moveTo(-.15, .22);
    torso.lineTo(-.2, .06);
    torso.quadraticCurveTo(-.42, .02, -.67, -.16);
    torso.lineTo(-.72, -.4);
    torso.lineTo(-.62, -1.3);
    torso.lineTo(.62, -1.3);
    torso.lineTo(.72, -.4);
    torso.lineTo(.67, -.16);
    torso.quadraticCurveTo(.42, .02, .2, .06);
    torso.lineTo(.15, .22);
    torso.closePath();

    add(
      new THREE.ExtrudeGeometry(torso, {
        depth: .5,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: .04,
        bevelThickness: .05
      }),
      new THREE.Matrix4().makeTranslation(0, 0, -.25)
    );

    add(new THREE.CylinderGeometry(.115, .135, .5, 48), M(0, .14, 0));

    Object.values(E).forEach(e => add(Sp(), M(...e)));
    EARS.forEach(e => add(Sp(), M(...e)));

    add(
      new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2),
      M(0, .71, -.025, .285, .3, .245)
    );

    add(Sp(), M(0, .98, .045, .2, .085, .19));

    // Glasses: rounded rectangular frames
    const tube = (points, radius = .006) => {
      const curve = new THREE.CatmullRomCurve3(
        points.map(p => new THREE.Vector3(p[0], p[1], p[2])),
        true,
        'centripetal'
      );

      add(
        new THREE.TubeGeometry(curve, 48, radius, 8, true),
        new THREE.Matrix4()
      );
    };

    for (const cx of [-.098, .098]) {
      const w = .078, h = .054, r = .022, z = .285;
      const x0 = cx - w, x1 = cx + w;
      const y0 = .684 - h, y1 = .684 + h;

      const outline = [
        [x0 + r, y0, z],
        [x1 - r, y0, z],
        [x1, y0 + r, z],
        [x1, y1 - r, z],
        [x1 - r, y1, z],
        [x0 + r, y1, z],
        [x0, y1 - r, z],
        [x0, y0 + r, z]
      ];

      tube(outline, .01);
    }

    // Bridge
    tube([
      [-.022, .684, .286],
      [-.012, .697, .294],
      [0, .699, .296],
      [.012, .697, .294],
      [.022, .684, .286]
    ], .009);

    // Temple arms
    tube([
      [-.176, .69, .274],
      [-.205, .69, .245],
      [-.245, .675, .12]
    ], .005);

    tube([
      [.176, .69, .274],
      [.205, .69, .245],
      [.245, .675, .12]
    ], .005);

    return mergeGeometries(parts);
  }

  /* ---------- dots ---------- */

  async function build(geo) {
    const N = 66000, C = N * 5;
    const sm = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();

    const P = new Float32Array(C * 3);
    const Nn = new Float32Array(C * 3);
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const rnd = Math.random;

    for (let i = 0; i < C; i++) {
      sm.sample(v, n);
      P.set([v.x, v.y, v.z], i * 3);
      Nn.set([n.x, n.y, n.z], i * 3);
    }

    await phase(.45);

    const hair = [], rest = [], H = E.head;

    for (let i = 0; i < C; i++) {
      const x = P[i * 3];
      const y = P[i * 3 + 1];
      const z = P[i * 3 + 2];
      if (y > .55 && y >= hairline(x, z))
        hair.push(i);
      else {
        const e =
          ((x - H[0]) / H[3]) ** 2 +
          ((y - H[1]) / H[4]) ** 2 +
          ((z - H[2]) / H[5]) ** 2;

        if (y >= .71 && z > 0 && Math.abs(x) < .2 && e > 1.025)
          continue;

        rest.push(i);
      }
    }

    const facial = [];

    const put = (x, y, lift, part) => {
      const z = surf(x, y);
      if (z < -1) return;

      facial.push({
        p: [x, y, z + lift + (rnd() - .5) * .004],
        n: nrm(x, y),
        part
      });
    };

    // Broad, curved bill extending forward from the crown
    for (let k = 0; k < 3200; k++) {
      const x = (rnd() * 2 - 1) * .27;
      const edge = Math.sqrt(Math.max(0, 1 - (x / .27) ** 2));
      const z = .025 + rnd() * .24 * edge;
      const y = .82 - .024 * (z / .265) + .008 * (1 - (x / .27) ** 2);

      facial.push({ p: [x, y, z], n: [0, 1, 0], part: 6 });
    }

    for (const s of [-1, 1]) {
      for (let k = 0; k < 280; k++) {
        const u = rnd();
        put(
          s * (.04 + u * .12),
          .752 + .016 * Math.sin(u * Math.PI) - .012 * u + (rnd() - .5) * .014,
          .012,
          7
        );
      }

      for (let k = 0; k < 170; k++) {
        const a = rnd() * 6.283;
        const r = Math.sqrt(rnd());

        put(
          s * .095 + Math.cos(a) * r * .028,
          .70 + Math.sin(a) * r * .011,
          .008,
          7
        );
      }
    }

    for (const cx of [-.098, .098]) {
      for (let k = 0; k < 160; k++) {
        const a = k / 160 * Math.PI * 2;
        const x = cx + .078 * Math.cos(a);
        const y = .684 + .054 * Math.sin(a);
        const z = surf(x, y);

        facial.push({
          p: [x, y, z + .055],
          n: nrm(x, y),
          part: 8
        });
      }
    }

    for (const cx of [-.098, .098]) {
      for (let k = 0; k < 520; k++) {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd());
        const x = cx + Math.cos(a) * r * .061;
        const y = .684 + Math.sin(a) * r * .037;
        const z = surf(x, y);

        facial.push({
          p: [x, y, z + .045],
          n: nrm(x, y),
          part: 12
        });
      }
    }

    for (let k = 0; k <= 32; k++) {
      const x = -.022 + k / 32 * .044;
      const y = .684 + .015 * Math.sin(k / 32 * Math.PI);
      const z = surf(x, y);

      facial.push({
        p: [x, y, z + .03],
        n: nrm(x, y),
        part: 8
      });
    }

    await phase(.65);

    const hairK = hair.slice(0, Math.floor(hair.length * .88));
    const bustN = N - hairK.length - facial.length;
    const vox = new Map();

    for (const i of rest) {
      const k =
        Math.floor(P[i * 3] / .022) + '_' +
        Math.floor(P[i * 3 + 1] / .022) + '_' +
        Math.floor(P[i * 3 + 2] / .022);

      (vox.get(k) || vox.set(k, []).get(k)).push(i);
    }

    const lists = [...vox.values()];
    const want = bustN * 1.8;
    let cap = 1, mx = 0;

    lists.forEach(l => mx = Math.max(mx, l.length));

    for (; cap < mx; cap++) {
      let s = 0;
      for (const l of lists) s += Math.min(l.length, cap);
      if (s >= want) break;
    }

    let pool = [];

    for (const l of lists) {
      for (let j = 0; j < Math.min(cap, l.length); j++)
        pool.push(l[j]);
    }

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    pool = pool.slice(0, bustN);

    while (pool.length < bustN)
      pool.push(rest[Math.floor(rnd() * rest.length)]);

    const dots = [];

    const fromC = (i, part) => dots.push({
      p: [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]],
      n: [Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]],
      part
    });

    pool.forEach(i => fromC(i, 1));
    hairK.forEach(i => fromC(i, 6));
    dots.push(...facial);
    await phase(.8);

    const R = .03;
    const grid = new Map();
    const gk = (a, b, c) =>
      (a + 1000) + (b + 1000) * 2048 + (c + 1000) * 4194304;

    for (let i = 0; i < C / 2; i++) {
      const k = gk(
        Math.floor(P[i * 3] / R),
        Math.floor(P[i * 3 + 1] / R),
        Math.floor(P[i * 3 + 2] / R)
      );
      (grid.get(k) || grid.set(k, []).get(k)).push(i);
    }

    const ridge = new Float32Array(N);
    const cn = new Float32Array(N);

    dots.forEach((d, j) => {
      const [x, y, z] = d.p;
      const a = Math.floor(x / R);
      const b = Math.floor(y / R);
      const c = Math.floor(z / R);

      let sx = 0, sy = 0, sz = 0, k = 0;

      for (let da = -1; da <= 1; da++)
        for (let db = -1; db <= 1; db++)
          for (let dc = -1; dc <= 1; dc++) {
            const l = grid.get(gk(a + da, b + db, c + dc));
            if (!l) continue;

            for (const i of l) {
              const ox = P[i * 3] - x;
              const oy = P[i * 3 + 1] - y;
              const oz = P[i * 3 + 2] - z;

              if (ox * ox + oy * oy + oz * oz < R * R) {
                sx += ox;
                sy += oy;
                sz += oz;
                k++;
              }
            }
          }

      cn[j] = k;
      ridge[j] = k
        ? -((sx * d.n[0] + sy * d.n[1] + sz * d.n[2]) / k) / R
        : 0;
    });

    const ab = [...ridge].map(Math.abs).sort((a, b) => a - b);
    const p90 = ab[Math.floor(N * .9)] || 1;
    const med = [...cn].sort((a, b) => a - b)[N >> 1] || 1;

    const pos = new Float32Array(N * 3);
    const nor = new Float32Array(N * 3);
    const part = new Float32Array(N);
    const rr = new Float32Array(N);
    const sh = new Float32Array(N * 2);

    let minX = 1e9, maxX = -1e9;

    dots.forEach((d, j) => {
      pos.set([
        d.p[0] * S,
        wy(d.p[1]),
        d.p[2] * S
      ], j * 3);

      nor.set(d.n, j * 3);
      part[j] = d.part;
      rr[j] = rnd();

      sh[j * 2] = clamp(ridge[j] / p90, -1, 1);
      sh[j * 2 + 1] = clamp(1 - cn[j] / (.55 * med));

      if (d.part >= 6) {
        minX = Math.min(minX, pos[j * 3]);
        maxX = Math.max(maxX, pos[j * 3]);
      }
    });

    return { pos, nor, part, rr, sh, minX, maxX, N };
  }

  /* ---------- shaders ---------- */

  const BV = `uniform float uTime,uAssemble,uSize,uGlint,uShine,uRingRadius;uniform vec2 uHead;uniform vec3 uLight,uRingCenter,uHeadR;
attribute vec3 aNormal;attribute float aPart,aRand;attribute vec2 aShade;varying float vB,vA,vGlint,vShine,vHair,vEye,vSpecs,vLens;
mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){vec3 p=position,n=aNormal;float head=smoothstep(uHeadR.x,uHeadR.y,p.y);mat3 R=rY(uHead.x*(.25+.75*head))*rX(uHead.y*head);vec3 pv=vec3(0.,uHeadR.z,0.);p=R*(p-pv)+pv;n=R*n;
p+=n*sin(uTime*1.4+aRand*60.)*.006;float r2=fract(sin(aRand*91.7)*43758.5453);
float t=clamp((uAssemble-aRand*.45)/.55,0.,1.);float e=t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;
float ang=aRand*6.28318,rr=uRingRadius*(1.+(r2-.5)*.06);vec3 st=uRingCenter+vec3(cos(ang)*rr,sin(ang)*rr,0.);
vec3 arc=vec3(sin(aRand*40.+uTime*.3),cos(aRand*31.),.9+r2*1.4)*sin(e*3.14159)*.45;vec3 wp=mix(st,p,e)+arc;
vec3 tl=uLight-wp;float lit=max(dot(n,normalize(tl)),0.)/(1.+dot(tl,tl)*.32);float key=max(dot(n,normalize(vec3(-.5,.6,.7))),0.);
vec4 mv=viewMatrix*vec4(wp,1.);float facing=normalize(normalMatrix*n).z;float rim=pow(1.-abs(facing),3.);
float b=.48+key*.38+lit*1.65+rim*.2;b*=mix(.7,1.,smoothstep(-.3,.25,facing));
float rg=aShade.x;b*=rg>0.?1.+rg*.7:1.+rg*.5;b+=aShade.y*(.26+key*.3);
if(aPart>4.5)b*=1.25;b*=.7+r2*.5;
float gl=0.;if(aPart>5.5){gl=1.-smoothstep(0.,.09,abs(position.x-uGlint));b+=gl*1.2;}
float band=p.y-p.x*.5-uShine;float sh=exp(-band*band*4.);b+=sh*(aPart>4.5?.7:1.3);
vB=b;vA=mix(.88,1.,e);vGlint=gl;vShine=aPart>4.5?0.:sh;
vHair=aPart>5.5&&aPart<6.5?1.:0.;vEye=aPart>6.5&&aPart<7.5?1.:0.;vSpecs=aPart>7.5&&aPart<8.5?1.:0.;vLens=aPart>11.5&&aPart<12.5?1.:0.;
  float fs=aPart>11.5?1.15:(aPart>7.5&&aPart<8.5?1.8:(aPart>5.5?1.15:1.));gl_PointSize=uSize*(.45+r2*r2*1.3)*(1.+sh*.6)*fs/-mv.z;gl_Position=projectionMatrix*mv;}`;

  const BF = `uniform vec3 uInk,uBlue,uCream,uHair,uSpecs,uLens,uEye;varying float vB,vA,vGlint,vShine,vHair,vEye,vSpecs,vLens;
void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=exp(-16.*r*r)*vA;vec3 c=mix(uInk,uCream,vShine*.6);c=mix(c,uHair,vHair);c=mix(c,uEye,vEye);c=mix(c,uBlue,vGlint*.7);c=mix(c,uSpecs,vSpecs);c=mix(c,uLens,vLens);gl_FragColor=vec4(c*vB,a);}`;

  const LV = `uniform vec3 uPos;uniform float uOn,uDpr;void main(){vec4 mv=viewMatrix*vec4(uPos,1.);gl_PointSize=240.*uDpr*uOn/-mv.z;gl_Position=projectionMatrix*mv;}`;

  const LF = `uniform vec3 uGlow;void main(){float r=length(gl_PointCoord-.5)*2.;float core=1.-smoothstep(.08,.14,r);float g=exp(-4.*r)*.45+exp(-12.*r)*.7;if(r>1.)discard;gl_FragColor=vec4(uGlow,clamp(core+g,0.,1.));}`;

  const DV = `uniform float uTime,uSize,uOn;attribute float aRand;varying float vB;
void main(){vec3 p=position;p.y=mod(p.y+6.+uTime*(.03+aRand*.05),12.)-6.;p.x+=sin(uTime*.2+aRand*40.)*.15;vec4 mv=viewMatrix*vec4(p,1.);
vB=(.1+aRand*.18)*uOn;gl_PointSize=uSize*(.5+aRand)/-mv.z;gl_Position=projectionMatrix*mv;}`;

  const DF = `uniform vec3 uInk;varying float vB;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(uInk*vB,exp(-16.*r*r));}`;

  /* ---------- run ---------- */

  await phase(.08);
  if (stopped) return () => { };

  const geo = proc();
  await phase(.2);

  const D = await build(geo);
  setProg(1);

  if (!RM) await new Promise(r => setTimeout(r, 380));
  if (stopped) return () => { };

  const dpr = Math.min(devicePixelRatio, 2);
  const ren = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance'
  });

  ren.setPixelRatio(dpr);
  ren.setClearColor(0x0f110d);
  $('.d-stage').appendChild(ren.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const tgt = new THREE.Vector3(0, -.15, 0);
  const tan15 = Math.tan(Math.PI / 12);

  const col = h => new THREE.Color(h);

  const mat = (u, v, f, blending = THREE.AdditiveBlending) => new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: v,
    fragmentShader: f,
    transparent: true,
    depthWrite: false,
    blending
  });

  const bu = {
    uTime: { value: 0 },
    uAssemble: { value: RM ? 1 : 0 },
    uSize: { value: 26 * dpr },
    uGlint: { value: -9 },
    uShine: { value: 99 },
    uHead: { value: new THREE.Vector2() },
    uHeadR: { value: new THREE.Vector3(wy(.08), wy(.32), wy(.12)) },
    uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
    uRingCenter: { value: tgt.clone() },
    uRingRadius: { value: 1 },
    uInk: { value: col('#c9d4b8') },
    uBlue: { value: col('#7fa8a3') },
    uCream: { value: col('#f0e5c8') },
    uHair: { value: col('#70452f') },
    uSpecs: { value: col('#d6d5bd') },
    uLens: { value: col('#8ed5ff') },
    uEye: { value: col('#3d312b') }
  };

  const glowGrid = new Map();
  const glowCellSize = .24;

  for (let i = 0; i < D.N; i++) {
    const key = `${Math.floor(D.pos[i * 3] / glowCellSize)}_${Math.floor(D.pos[i * 3 + 1] / glowCellSize)}`;
    const cell = glowGrid.get(key) || [];
    cell.push(i);
    glowGrid.set(key, cell);
  }

  const glowColorAt = (x, y) => {
    const gx = Math.floor(x / glowCellSize);
    const gy = Math.floor(y / glowCellSize);
    let nearest = -1;
    let nearestDistance = Infinity;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const cell = glowGrid.get(`${gx + dx}_${gy + dy}`);
        if (!cell) continue;

        for (const i of cell) {
          const px = D.pos[i * 3] - x;
          const py = D.pos[i * 3 + 1] - y;
          const distance = px * px + py * py;

          if (distance < nearestDistance) {
            nearest = i;
            nearestDistance = distance;
          }
        }
      }
    }

    if (nearest < 0 || nearestDistance > .32 * .32) return bu.uInk.value;

    const part = D.part[nearest];
    if (part >= 11.5 && part < 12.5) return bu.uLens.value;
    if (part >= 7.5 && part < 8.5) return bu.uSpecs.value;
    if (part >= 6.5 && part < 7.5) return bu.uEye.value;
    if (part >= 5.5 && part < 6.5) return bu.uHair.value;
    return bu.uInk.value;
  };

  const bg = new THREE.BufferGeometry();

  bg.setAttribute('position', new THREE.BufferAttribute(D.pos, 3));
  bg.setAttribute('aNormal', new THREE.BufferAttribute(D.nor, 3));
  bg.setAttribute('aPart', new THREE.BufferAttribute(D.part, 1));
  bg.setAttribute('aRand', new THREE.BufferAttribute(D.rr, 1));
  bg.setAttribute('aShade', new THREE.BufferAttribute(D.sh, 2));

  const bust = new THREE.Points(bg, mat(bu, BV, BF, THREE.NormalBlending));
  bust.frustumCulled = false;
  scene.add(bust);

  const lu = {
    uPos: { value: bu.uLight.value },
    uOn: { value: RM ? 1 : 0 },
    uDpr: { value: dpr },
    uGlow: { value: bu.uInk.value.clone() }
  };

  const lg = new THREE.BufferGeometry();
  lg.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(3), 3)
  );

  const lightPts = new THREE.Points(lg, mat(lu, LV, LF));
  lightPts.frustumCulled = false;
  scene.add(lightPts);

  const dn = 900;
  const dp = new Float32Array(dn * 3);
  const dr = new Float32Array(dn);

  for (let i = 0; i < dn; i++) {
    dp.set([
      Math.random() * 18 - 9,
      Math.random() * 12 - 6,
      Math.random() * 8 - 6
    ], i * 3);

    dr[i] = Math.random();
  }

  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dg.setAttribute('aRand', new THREE.BufferAttribute(dr, 1));

  const du = {
    uTime: { value: 0 },
    uSize: { value: 22 * dpr },
    uOn: { value: RM ? 1 : 0 },
    uInk: { value: col('#c9d4b8') }
  };

  const dust = new THREE.Points(dg, mat(du, DV, DF));
  dust.frustumCulled = false;
  scene.add(dust);

  function resize() {
    const w = host.clientWidth || innerWidth;
    const h = host.clientHeight || innerHeight;

    ren.setSize(w, h);
    cam.aspect = w / h;

    const d = Math.max(
      2.35 / tan15,
      1.7 / (tan15 * cam.aspect)
    );

    cam.position.set(0, -.15, d);
    cam.lookAt(tgt);
    cam.updateProjectionMatrix();

    bu.uRingRadius.value = 92 * (2 * d * tan15 / h);
  }

  addEventListener('resize', resize, { signal: ac.signal });
  resize();

  const ptr = { x: 0, y: 0, on: false, last: 0 };
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6);
  const target = new THREE.Vector3();
  const head = { x: 0, y: 0 };

  const setPtr = e => {
    const r = host.getBoundingClientRect();

    ptr.x = (e.clientX - r.left) / r.width * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;

    ptr.on = true;
    ptr.last = performance.now();
  };

  const sg = { signal: ac.signal };

  host.addEventListener('pointermove', setPtr, sg);
  host.addEventListener('pointerdown', setPtr, sg);
  host.addEventListener('pointerleave', () => ptr.on = false, sg);

  let t = 0;
  let prev = performance.now();
  let ready = false;
  let vis = true;

  const io = new IntersectionObserver(
    ([e]) => vis = e.isIntersecting
  );

  io.observe(host);

  (function frame(now) {
    if (stopped) return;

    requestAnimationFrame(frame);

    if (!vis) {
      prev = now;
      return;
    }

    const dt = Math.min(.05, (now - prev) / 1000);
    prev = now;

    if (!RM) t += dt;

    if (!RM)
      bu.uAssemble.value = Math.min(1, t / 2.6);

    bu.uTime.value = du.uTime.value = RM ? 0 : t;

    if (!ready && bu.uAssemble.value > .55) {
      ready = true;
      page.dataset.phase = 'ready';
    }

    if (!RM) {
      const s = (t - 2.34) / 2.2;

      bu.uShine.value =
        s >= 0 && s <= 1
          ? 2.8 - (1 - (1 - s) ** 2) * 7.4
          : 99;

      if (t >= 4.6) {
        const ph = (t - 4.6) % 4.2;

        bu.uGlint.value =
          ph < .9
            ? D.minX - .15 +
            (ph / .9) * (D.maxX - D.minX + .3)
            : -9;
      }
    }

    const k = r => RM ? 1 : 1 - Math.exp(-dt * r);

    let tx, ty, hx, hy, hr;

    if (ptr.on) {
      ray.setFromCamera(new THREE.Vector2(ptr.x, ptr.y), cam);
      ray.ray.intersectPlane(plane, target);

      tx = target.x;
      ty = target.y;
      hx = .5 * ptr.x;
      hy = .18 * ptr.y;
      hr = 3;
    } else {
      tx = 1.9 * Math.sin(.45 * t);
      ty = .5 + .8 * Math.cos(.33 * t);
      hx = .35 * Math.sin(.45 * t);
      hy = .12 * Math.cos(.33 * t);
      hr = 1.5;
    }

    const L = bu.uLight.value;
    const kk = k(ptr.on ? 14 : 5);

    lu.uGlow.value.copy(glowColorAt(tx, ty));

    L.x += (tx - L.x) * kk;
    L.y += (ty - L.y) * kk;
    L.z += (2.6 - L.z) * kk;

    const kh = k(hr);

    head.x += (hx - head.x) * kh;
    head.y += (hy - head.y) * kh;

    if (!RM)
      bu.uHead.value.set(head.x, -head.y);

    lu.uOn.value +=
      (Math.min(1, 1.6 * bu.uAssemble.value) - lu.uOn.value) * k(4);

    du.uOn.value += (1 - du.uOn.value) * k(.8);

    ren.render(scene, cam);
  })(prev);

  addEventListener('pointerup', e => {
    if (e.pointerType === 'touch') {
      setTimeout(() => {
        if (performance.now() - ptr.last >= 1450)
          ptr.on = false;
      }, 1500);
    }
  }, sg);

  return () => {
    stopped = true;
    ac.abort();
    io.disconnect();
    ren.dispose();
    ren.domElement.remove();
  };
}