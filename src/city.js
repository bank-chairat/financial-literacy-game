import * as T from "three"
import { MapControls } from "three/examples/jsm/controls/MapControls.js"
import C from "./center.json"
import { STATION, TEMPLE, TREE } from "./shapes.js"
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
// Center City Philadelphia from the city's own building records: every outline, place and height is real.
// One unit is 100 meters. x runs south along Broad Street, z runs west to the Schuylkill, City Hall is at 0, 0.
// Each of the 1,000 tallest buildings also stands for one future. When you decide something, blue spreads from where you
// stand: the deeper the blue, the more money that future has.
const hex = (c) => new T.Color(c)
// Looks: brick, orange brick, brown, limestone, white, concrete, pale glass, blue glass, bronze, granite.
const WALL = ["#9e5450", "#b07a74", "#86706a", "#dccbaa", "#ece7dd", "#bfbcb5", "#a3c0d2", "#6f95b8", "#77665b", "#c2aaa0", "#8e9a7e"].map(hex), GLASS = [0, 0, 0, 0, 0, 0.3, 1, 1, 0.45, 0.35, 0]
const ROOF = ["#b9b7b2", "#d3d1cc", "#a09d99", "#e4e2dd", "#9a8f87", "#c6c0b6"].map(hex)
const bytes = Uint8Array.from(atob(C.bld), (c) => c.charCodeAt(0)), raw = new Int16Array(bytes.buffer)
export class City {
  constructor(c) {
    this.c = c; this.t = 1; this.one = -1; this.dark = 0; this.dusk = 0; this.from = this.to = new Float64Array(1000); this.origin = [0, 0]; this.shift = [0, 0]
    const r = (this.r = new T.WebGLRenderer({ canvas: c, antialias: true })); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false
    const s = (this.s = new T.Scene()); this.sky = [hex("#e6eff4"), hex("#121a2e")]; s.background = this.sky[0].clone(); s.fog = new T.Fog("#e6eff4", 60, 160)
    this.cam = new T.PerspectiveCamera(30, 2, 0.3, 300); s.add((this.hemi = new T.HemisphereLight("#eef5fc", "#cfc8bd", 1.9)))
    const sun = (this.sun = new T.DirectionalLight("#fff0da", 2.9)); sun.position.set(24, 30, 27); sun.target.position.set(-1, 0, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -33, right: 33, top: 21, bottom: -21, near: 1, far: 95 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; s.add(sun, sun.target)
    this.mats = {}; const mat = (k, day, night, o = {}) => (this.mats[k] = Object.assign(new T.MeshStandardMaterial({ color: day, roughness: 1, ...o }), { day: hex(day), night: hex(night) }))
    this.m = new T.Matrix4(); this.k = hex("#fff"); this.ground(s, mat); this.city(s); this.extras(s, mat)
    this.glow = new T.PointLight("#ffc867", 0, 9); s.add(this.glow); this.you = new T.Vector3(); this.real = 1; this.want = 1; this.c0 = hex("#f1efea"); this.c1 = hex("#c3d9f7"); this.c2 = hex("#3b7df0")
    const k = (this.ctl = new MapControls(this.cam, c)); Object.assign(k, { enableDamping: true, dampingFactor: 0.09, minDistance: 3, maxDistance: 75, maxPolarAngle: 1.42, zoomToCursor: true, screenSpacePanning: false }); k.addEventListener("start", () => (this.fly = null)); this.first = true
  }
  ground(s, mat) {
    const shape = (rs) => { const path = (p, q) => { for (let i = 0; i < p.length; i += 2) i ? q.lineTo(p[i], p[i + 1]) : q.moveTo(p[i], p[i + 1]); return q }, q = path(rs[0], new T.Shape()); q.holes = rs.slice(1).map((p) => path(p, new T.Path())); return q }
    const two = { side: T.DoubleSide }, lay = (g, m, y) => { g.rotateX(Math.PI / 2); const x = new T.Mesh(g, m); x.position.y = y; x.receiveShadow = true; s.add(x); return x }
    const [a, b, c, d] = C.slab.map((v, i) => v + (i % 2 ? -0.03 : 0.03)), q = 0.7, S = new T.Shape(); S.moveTo(a + q, c); S.lineTo(b - q, c); S.quadraticCurveTo(b, c, b, c + q); S.lineTo(b, d - q); S.quadraticCurveTo(b, d, b - q, d); S.lineTo(a + q, d); S.quadraticCurveTo(a, d, a, d - q); S.lineTo(a, c + q); S.quadraticCurveTo(a, c, a + q, c)
    lay(new T.ExtrudeGeometry(S, { depth: 0.55, bevelEnabled: false }), mat("water", "#8ec6e4", "#12264a", { roughness: 0.35 }), -0.1)
    lay(new T.ExtrudeGeometry(C.land.map(shape), { depth: 0.7, bevelEnabled: false }), mat("street", "#c9cbce", "#2c3550", two), 0)
    lay(new T.ShapeGeometry(C.blocks.map(shape)), mat("block", "#e9e4da", "#1f2740", two), 0.008); lay(new T.ShapeGeometry(C.parks.map(shape)), mat("park", "#b4d39a", "#1d3633", two), 0.013)
    const n = C.trees.length / 2, t = new T.InstancedMesh(TREE, mat("tree", "#86b368", "#1f3d38", { vertexColors: true }), n), m = this.m; for (let i = 0; i < n; i++) { const g = 0.13 + rnd(i) * 0.08; m.makeScale(g, g, g); m.setPosition(C.trees[i * 2], 0, C.trees[i * 2 + 1]); t.setMatrixAt(i, m) } t.castShadow = true; s.add(t)
  }
  /** One mesh for all buildings. Each corner knows its building, its place on the wall and its height, in meters. */
  city(s) {
    const pos = [], nor = [], uv = [], id = [], idx = []; let I = 0
    const quad = (a, b, c, d, u0, u1, v0, v1, roof) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1, n = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) { nor.push((nx / l) * 127, (ny / l) * 127, (nz / l) * 127, 0); id.push(I) } uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3) }
    const cap = (p, y, up = 1) => { const V = []; for (let i = 0; i < p.length; i += 2) V.push(new T.Vector2(p[i], p[i + 1])); const n = pos.length / 3; for (const q of V) { pos.push(q.x, y, q.y); nor.push(0, 127, 0, 0); uv.push(0, -1); id.push(I) } for (const [a, b, c] of T.ShapeUtils.triangulateShape(V, [])) { const cr = (V[b].x - V[a].x) * (V[c].y - V[a].y) - (V[b].y - V[a].y) * (V[c].x - V[a].x); cr > 0 ? idx.push(n + a, n + c, n + b) : idx.push(n + a, n + b, n + c) } }
    // Rings run so that walls face out. A ring can shrink on its way up: that makes slopes, crowns and spires.
    const area = (p) => { let a = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; return a }
    const flip = (p) => { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o }
    const wall = (p, q, y0, y1, slate) => { for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, L = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]) * 100; quad([p[i], y0, p[i + 1]], [p[j], y0, p[j + 1]], [q[j], y1, q[j + 1]], [q[i], y1, q[i + 1]], 0, L, slate ? -1 : y0 * 100, slate ? -1 : y1 * 100) } }
    const ring = (x, z, w, d, n) => { if (n) { const o = []; for (let i = n - 1; i >= 0; i--) { const a = ((i + 0.5) / n) * 6.2832; o.push(x + (Math.cos(a) * w) / 200, z + (Math.sin(a) * d) / 200) } return o } const a = w / 200, b = d / 200; return [x - a, z - b, x - a, z + b, x + a, z + b, x + a, z - b] }
    const box = (x, z, w, d, y0, y1, n) => { const p = ring(x, z, w, d, n); wall(p, p, y0 / 100, y1 / 100); cap(p, y1 / 100) }, taper = (x, z, w, d, w1, d1, y0, y1, slate = 1, n) => { const q = ring(x, z, w1, d1, n); wall(ring(x, z, w, d, n), q, y0 / 100, y1 / 100, slate); if (w1 > 1) cap(q, y1 / 100) }
    const gable = (x, z, w, d, y0, y1, alongX) => { const [a, b, c, e] = [x - w / 200, x + w / 200, z - d / 200, z + d / 200], l = y0 / 100, h = y1 / 100, S = (...v) => quad(...v, 0, 1, -1, -1); if (alongX) { S([a, l, e], [b, l, e], [b, h, z], [a, h, z]); S([b, l, c], [a, l, c], [a, h, z], [b, h, z]); S([b, l, e], [b, l, c], [b, h, z], [b, h, z]); S([a, l, c], [a, l, e], [a, h, z], [a, h, z]) } else { S([b, l, e], [b, l, c], [x, h, c], [x, h, e]); S([a, l, c], [a, l, e], [x, h, e], [x, h, c]); S([a, l, e], [b, l, e], [x, h, e], [x, h, e]); S([b, l, c], [a, l, c], [x, h, c], [x, h, c]) } }
    // The famous towers, shaped by hand on their real sites. x is north to south, z is east to west, in meters above the street.
    const TOPS = {
      133494: () => { box(-1.96, 6.12, 38, 62, 21, 226); box(-1.96, 6.3, 24, 56, 226, 278); box(-1.96, 6.45, 20, 24, 278, 303); box(-1.96, 6.5, 13, 13, 303, 339) }, // Comcast Technology Center
      133569: () => { box(-1.85, 4.72, 46, 62, 14, 268); box(-1.85, 4.72, 36, 50, 268, 297) }, // Comcast Center
      116089: () => { const [x, z] = [0.5, 3.85]; box(x, z, 48, 48, 10, 186); for (const [w, a, b] of [[43, 186, 205], [34, 205, 222], [25, 222, 238]]) { box(x, z, w, w, a, b - 8); gable(x, z, w, w, b - 8, b + 3, 1); gable(x, z, w, w, b - 8, b + 3, 0) } taper(x, z, 17, 17, 2.4, 2.4, 238, 262); taper(x, z, 2.4, 2.4, 0.6, 0.6, 262, 288) }, // One Liberty Place
      116212: () => { const [x, z] = [1.32, 3.13]; box(x, z, 44, 42, 12, 196); box(x, z, 36, 35, 196, 212); gable(x, z, 36, 35, 212, 226, 1); gable(x, z, 36, 35, 212, 226, 0); taper(x, z, 26, 26, 1, 1, 214, 258) }, // Two Liberty Place
      133532: () => { box(-0.55, 5.26, 50, 50, 12, 196); box(-0.55, 5.26, 43, 43, 196, 208); taper(-0.55, 5.26, 43, 43, 1, 1, 208, 241) }, // BNY Mellon Center
      133555: () => { const [x, z] = [-2.55, 5.16]; box(x, z, 38, 56, 10, 176); box(x, z, 32, 44, 176, 196); box(x, z, 26, 32, 196, 210); box(x, z, 18, 20, 210, 220); taper(x, z, 18, 20, 1, 1, 220, 232) }, // Three Logan Square
      133449: () => { const [x, z] = [-0.35, 7.34]; box(x, z, 46, 48, 12, 150); box(x, z, 38, 40, 150, 168); box(x, z, 30, 31, 168, 180); box(x, z, 20, 20, 180, 190) }, // G. Fred DiBona Jr. Building
      133400: () => this.twin(box, gable, -0.62, 8.85), 133280: () => this.twin(box, gable, -0.62, 9.56), // Commerce Square
      117228: () => { box(0.72, -2.9, 62, 26, 22, 132); box(0.32, -2.9, 17, 40, 22, 142); box(0.62, -2.9, 26, 14, 132, 150); taper(0.62, -2.9, 1.6, 1.6, 0.5, 0.5, 150, 229) }, // PSFS Building
      112202: () => { const p = ring(3.2, 16.73, 36, 62), q = [3.03, 16.5, 3.06, 17, 3.33, 16.92, 3.36, 16.44]; wall(p, q, 0.12, 2.1); cap(q, 2.1); box(3.2, 16.72, 20, 32, 210, 222) }, // FMC Tower
      116412: () => { box(0.36, 1.86, 38, 40, 14, 127); box(0.78, 2.48, 40, 42, 14, 149) }, // Centre Square
      132956: () => { const p = ring(-2.78, 16.79, 38, 74), q = [-2.92, 16.5, -2.9, 17.02, -2.66, 17.1, -2.62, 16.44]; wall(p, q, 0.1, 1.33); cap(q, 1.33) }, // Cira Centre
      116591: () => { box(1.31, -0.23, 60, 32, 40, 92); box(1.31, -0.23, 40, 26, 92, 118); box(1.31, -0.23, 22, 20, 118, 132); taper(1.31, -0.23, 14, 14, 3, 3, 132, 145) }, // One South Broad
    }
    const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c }
    this.site = []; const col = [], glass = []; let o = 0
    for (; I < C.n; I++) {
      const n = raw[o], h = raw[o + 1] / 1000, look = raw[o + 2]; let p = [], X = 0, Z = 0; for (let i = 0; i < n * 2; i++) p.push(raw[o + 3 + i] / 400); o += 3 + n * 2; if (area(p) > 0) p = flip(p)
      for (let i = 0; i < p.length; i += 2) { X += p[i] / n; Z += p[i + 1] / n } const A = Math.abs(area(p)) / 2
      wall(p, p, 0, h); cap(p, h); const top = TOPS[C.special[I]]; top?.()
      // Machine rooms and stair heads on the bigger flat roofs.
      if (!top && h > 0.28 && A > 0.035) { const e = Math.sqrt(A) * 100, q = p.map((v, i) => (i % 2 ? Z : X) + (v - (i % 2 ? Z : X)) * 0.72); if (h > 0.9 && rnd(I + 5) < 0.45) { wall(q, q, h, h + 0.05); cap(q, h + 0.05) } else if (inside(p, X, Z)) box(X, Z, e * 0.34, e * 0.24, h * 100, h * 100 + 4 + rnd(I) * 3) }
      this.site.push([X, Z, top ? [339, 297, 288, 258, 241, 229, 222, 232, 190, 149, 172, 172, 133, 145][I] / 100 : h]); const c = WALL[look].clone().multiplyScalar(0.86 + rnd(I + 3) * 0.26); if (look < 3) c.lerp(WALL[3], rnd(I + 71) * 0.28); col.push([c.r, c.g, c.b]); glass.push(GLASS[look])
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(new Int8Array(nor), 4, true)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("bid", new T.Float32BufferAttribute(id, 1)); g.setIndex(idx); g.computeBoundingSphere()
    // The luckiest futures are the tallest buildings.
    this.rank = this.site.map((q, i) => [q[2], i]).sort((a, b) => b[0] - a[0]).slice(0, 1000).map((q) => q[1])
    const W = 256, H = Math.ceil(C.n / W), F = (v) => { const t = new T.DataTexture(v, W, H, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t }, A = new Float32Array(W * H * 4), R = new Float32Array(W * H * 4); this.B = new Float32Array(W * H * 4)
    col.forEach((c, i) => { A.set([...c, glass[i]], i * 4); const q = ROOF[(rnd(i * 1.7) * ROOF.length) | 0]; R.set([q.r, q.g, q.b, rnd(i + 11)], i * 4); this.B.set([1, 1, 1, 0], i * 4) }); this.tex = F(this.B)
    const u = (this.u = { real: { value: F(A) }, roofs: { value: F(R) }, money: { value: this.tex }, natural: { value: 1 }, night: { value: 0 }, pick: { value: -1 } }), m = new T.MeshStandardMaterial({ roughness: 0.82 })
    m.onBeforeCompile = (h) => { Object.assign(h.uniforms, u)
      h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nattribute float bid; varying vec2 vW; flat varying float vB; varying float vY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = uv; vB = bid; vY = position.y;")
      h.fragmentShader = h.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D real, roofs, money; uniform float natural, night, pick; varying vec2 vW; flat varying float vB; varying float vY;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + vB * .37) * 43758.5453); }
float bar(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`).replace("#include <emissivemap_fragment>", `
ivec2 at = ivec2(int(vB + .5) & 255, int(vB + .5) >> 8); vec4 R = texelFetch(real, at, 0), Q = texelFetch(roofs, at, 0), M = texelFetch(money, at, 0);
bool top = vW.y < -.5; float g = R.a; vec2 cell = vec2(mix(3.3, 1.9, g), 3.9), q = vW / cell, f = fract(q), w = fwidth(q);
float far = clamp(max(w.x, w.y) * 1.7 - .35, 0., 1.); float part = mix(.26, .72, g);
float win = bar(f.x, mix(.27, .06, g), mix(.73, .94, g), w.x + .01) * bar(f.y, mix(.25, .13, g), mix(.8, .95, g), w.y + .01); win = top ? 0. : mix(win, part, far);
vec3 pane = mix(vec3(.16, .2, .26), mix(R.rgb, vec3(.62, .77, .9), .3) * mix(.8, 1.12, hash(floor(q)) * (1. - far) + .5 * far), g);
vec3 wall = R.rgb * mix(1., 1.12, g); if (g < .2) wall *= 1. - .12 * step(3.4, vW.y) * (1. - step(4.1, vW.y));
vec3 day = top ? Q.rgb : mix(wall, pane, win * mix(.78, .85, g));
vec3 cash = M.a < .5 ? mix(day, vec3(.93, .92, .9), .62) : top ? mix(M.rgb, vec3(1.), .28) : mix(M.rgb, M.rgb * .62, win * .5);
diffuseColor.rgb = mix(cash, day, natural); if (!top) diffuseColor.rgb *= mix(.8, 1., smoothstep(0., .12, vY));
diffuseColor.rgb *= mix(vec3(1.), vec3(.2, .25, .4), night);
float me = 1. - step(.5, abs(vB - pick)); float on = mix(step(.62, hash(floor(q) + 3.)), .38, far);
totalEmissiveRadiance += vec3(1., .74, .36) * win * night * (me * 2.6 + (1. - me) * on * .42); totalEmissiveRadiance += vec3(1., .74, .36) * me * night * .25;`) }
    const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; s.add(x)
  }
  twin(box, gable, x, z) { box(x, z, 46, 44, 10, 158); for (const e of [-1, 1]) { box(x + e * 0.19, z, 8, 44, 158, 163); gable(x + e * 0.19, z, 8, 44, 163, 172, 1) } box(x, z, 24, 30, 158, 164) }
  extras(s, mat) {
    const stone = mat("stone", "#e3d9c3", "#6f6c80", { vertexColors: true }), add = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; s.add(q); return q }, B = (m, x, z, w, d, y0, y1) => add(new T.BoxGeometry(w / 100, (y1 - y0) / 100, d / 100), m, x, (y0 + y1) / 200, z)
    // City Hall: four wings around a court, steep slate roofs, and the clock tower with William Penn on top.
    const wall = mat("hall", "#d9ceb6", "#7b7484"), slate = mat("slate", "#75828e", "#333c55"), iron = mat("iron", "#b9c4bf", "#59657a"), hall = new T.Group(); s.add(hall)
    const put = (g, m, x, y, z, ry = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = q.receiveShadow = true; hall.add(q); return q }
    const hip = (w, d, h, cut) => { const g = new T.BoxGeometry(w, h, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * cut); p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * cut) } const q = g.toNonIndexed(); q.computeVertexNormals(); return q }
    for (const e of [-1, 1]) { put(new T.BoxGeometry(1.38, 0.28, 0.34), wall, 0, 0.14, e * 0.52); put(hip(1.38, 0.34, 0.09, 0.06), slate, 0, 0.325, e * 0.52); put(new T.BoxGeometry(0.34, 0.28, 1.38), wall, e * 0.52, 0.14, 0); put(hip(0.34, 1.38, 0.09, 0.06), slate, e * 0.52, 0.325, 0) }
    for (const [x, z, b] of [[-0.56, -0.56, 1], [0.56, -0.56, 1], [-0.56, 0.56, 1], [0.56, 0.56, 1], [0.56, 0, 1.25], [0, 0.56, 1.25], [0, -0.56, 1.25]]) { put(new T.BoxGeometry(0.34 * b, 0.33, 0.34 * b), wall, x, 0.165, z); put(hip(0.36 * b, 0.36 * b, 0.17, 0.1), slate, x, 0.415, z) }
    for (let i = -5; i <= 5; i++) for (const e of [-1, 1]) for (const y of [0.07, 0.15, 0.23]) { put(new T.BoxGeometry(0.05, 0.05, 0.004), slate, i * 0.115, y, e * 0.692); put(new T.BoxGeometry(0.004, 0.05, 0.05), slate, e * 0.692, y, i * 0.115) }
    const tx = -0.42; put(hip(0.3, 0.3, 1.03, 0.02), wall, tx, 0.515, 0); put(new T.BoxGeometry(0.31, 0.03, 0.31), wall, tx, 1.04, 0); for (const y of [0.55, 0.75, 0.93]) for (const e of [-1, 1]) for (const k of [-0.06, 0.06]) { put(new T.BoxGeometry(0.035, 0.12, 0.31 - y * 0.035), slate, tx + k, y, 0); put(new T.BoxGeometry(0.31 - y * 0.035, 0.12, 0.035), slate, tx, y, k) }
    put(new T.CylinderGeometry(0.135, 0.17, 0.22, 8), iron, tx, 1.16, 0, Math.PI / 8); put(new T.CylinderGeometry(0.05, 0.14, 0.22, 8), iron, tx, 1.38, 0, Math.PI / 8); put(new T.CylinderGeometry(0.035, 0.045, 0.07, 8), iron, tx, 1.52, 0); put(new T.CylinderGeometry(0.012, 0.022, 0.12, 6), mat("penn", "#6f7a6c", "#454d5c"), tx, 1.61, 0)
    this.face = new T.MeshBasicMaterial({ color: "#fff6da" }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; put(new T.CircleGeometry(0.052, 20), this.face, tx + Math.sin(a) * 0.158, 1.16, Math.cos(a) * 0.158, a).castShadow = false }
    const place = (n) => C.places.find((q) => q[0] === n), am = place("Art Museum"), mus = add(TEMPLE, stone, am[1], 0, am[2]); mus.scale.set(0.5, 0.3, 0.55); mus.rotation.y = Math.atan2(-am[1], -am[2]); const st = add(STATION, stone, -1.12, 0, 16.2); st.scale.set(0.74, 0.36, 0.7); st.rotation.y = Math.PI
    // The grass and track inside the real horseshoe of Franklin Field.
    C.field.forEach((rs, i) => { const S = new T.Shape(); for (let k = 0; k < rs[0].length; k += 2) k ? S.lineTo(rs[0][k], rs[0][k + 1]) : S.moveTo(rs[0][k], rs[0][k + 1]); const g = new T.ShapeGeometry(S); g.rotateX(Math.PI / 2); add(g, i ? mat("turf", "#6fa457", "#1f3f3a", { side: T.DoubleSide }) : mat("track", "#8f3f4b", "#3a2a40", { side: T.DoubleSide }), 0, 0.018 + i * 0.006, 0).castShadow = false })
    // Bridges: flat decks over the Schuylkill, and the Ben Franklin over the Delaware.
    const deck = mat("deck", "#d6d4cf", "#46506a"), steel = mat("steel", "#6f9fc0", "#46618a"); for (const [n, x, a, b] of C.bridges) { const d = b - a + 0.5; B(deck, x, (a + b) / 2, n === "Vine" ? 36 : 24, d * 100, 3, 6.5); for (const k of [0.3, 0.7]) B(deck, x, a + (b - a) * k, 18, 7, -9, 4) }
    const bx = -5.28, y = 0.45, za = -21.7, zb = -27.03; B(steel, bx, -20.8, 38, 1500, 42, 47).position.z = -20.85; for (let i = 0; i < 9; i++) B(deck, bx, -13.6 - i * 0.7, 30, 6, 0, 42)
    for (const z of [za, zb]) { for (const e of [-1, 1]) B(steel, bx + e * 0.17, z, 7, 11, -5, 116); for (const v of [60, 78, 96, 112]) B(steel, bx, z, 34, 7, v, v + 4); B(deck, bx, z, 52, 22, -10, 10) }
    const pts = [], hang = []; for (let i = 0; i <= 60; i++) { const z = -18.9 - (i / 60) * 9.35, t = z > za ? (z - za) / (-18.9 - za) : (z - (za + zb) / 2) / ((za - zb) / 2), h = z > za ? 1.15 - 0.68 * t * (1.5 - 0.5 * t) : z < zb ? 1.15 - (zb - z) * 0.3 : y + 0.06 + 0.64 * t * t; pts.push([z, h]); hang.push([z, h]) }
    for (const e of [-0.18, 0.18]) { add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([z, h]) => new T.Vector3(bx + e, h, z))), 120, 0.013, 5), steel, 0, 0, 0); const h2 = new T.InstancedMesh(new T.BoxGeometry(0.006, 1, 0.006), steel, hang.length); hang.forEach(([z, h], i) => { this.m.makeScale(1, Math.max(0.01, h - y), 1); this.m.setPosition(bx + e, (h + y) / 2, z); h2.setMatrixAt(i, this.m) }); s.add(h2) }
    // The Broad Street Line, drawn on top of the street it runs under.
    this.rail = new T.MeshBasicMaterial({ color: "#0b6e66" }); const P = [[-14.4, 0.09], ...C.stops.map((q) => [q[1], q[2]]), [12.4, 0.09]].map(([x, z], i) => new T.Vector3(x, 0.02, z)); this.curve = new T.CatmullRomCurve3(P, false, "catmullrom", 0.04); const line = add(new T.TubeGeometry(this.curve, 260, 0.022, 5), this.rail, 0, 0, 0); line.castShadow = false
    for (const [, x, z] of C.stops) { add(new T.CylinderGeometry(0.095, 0.095, 0.02, 24), this.rail, x, 0.04, z).castShadow = false; add(new T.CylinderGeometry(0.062, 0.062, 0.03, 24), new T.MeshBasicMaterial({ color: "#fff" }), x, 0.045, z).castShadow = false }
    this.cars = [0, 1, 2, 3].map(() => { const q = new T.Group(), a = new T.Mesh(new T.BoxGeometry(0.2, 0.06, 0.07), new T.MeshStandardMaterial({ color: "#fff" })), o = new T.Mesh(new T.BoxGeometry(0.204, 0.018, 0.074), this.rail); a.position.y = 0.06; o.position.y = 0.05; q.add(a, o); s.add(q); return q })
  }
  size(w, h) { this.r.setPixelRatio(Math.min(2, devicePixelRatio) * (this.crisp ?? 1)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.wide = w / h; this.w = w; this.h = h; this.aside(...this.shift) }
  /** Leave room for the story card by moving the middle of the picture, in pixels. */
  aside(x, y) { this.shift = [x, y]; this.cam.setViewOffset(this.w, this.h, -x, -y, this.w, this.h) }
  /** Show a set of futures. The luckiest one stands in the tallest building. */
  show(v) { const o = Float64Array.from(v).sort().reverse(); this.from = this.to; this.to = o; this.t = 0; this.want = 0; this.dirty = true }
  /** Back to brick, stone and glass. */
  plain() { this.want = 1 }
  look(x, z, d, up, a, y = 0.3) { d *= Math.max(1, 1.35 / this.wide); this.fly = { t: new T.Vector3(x, y, z), p: new T.Vector3(x + Math.cos(a) * Math.cos(up) * d, Math.sin(up) * d, z + Math.sin(a) * Math.cos(up) * d) } }
  jump() { if (this.fly) { this.cam.position.copy(this.fly.p); this.ctl.target.copy(this.fly.t); this.fly = null } }
  /** Move with someone, so they never leave the picture, while the camera settles behind them. */
  follow(x, z, ...how) { if (this.led) { const dx = x - this.led[0], dz = z - this.led[1]; for (const v of [this.cam.position, this.ctl.target]) { v.x += dx; v.z += dz } } this.led = [x, z]; this.look(x, z, ...how) }
  /** One future becomes the real one: night falls and its building stays lit. `rank` 0 is the richest. */
  end(rank) { this.one = this.rank[rank]; const [x, z, h] = this.site[this.one]; this.you.set(x, h + 0.05, z); this.glow.position.set(x + 0.4, h * 0.6, z + 0.4); this.look(x, z, 8.5, 0.5, 0.5, h * 0.4) }
  dawn() { this.one = -1 }
  spot(x, y, z) { const v = (this.tmp ??= new T.Vector3()).set(x, y, z).project(this.cam); return [(v.x * 0.5 + 0.5) * this.w, (0.5 - v.y * 0.5) * this.h, v.z < 1] }
  draw(ms = 16) {
    const D = this.dark, k = this.k, a = this.from, b = this.to
    this.t = Math.min(1, this.t + ms / 1900); const night = this.one >= 0 ? 1 : this.dusk; this.dark += Math.sign(night - this.dark) * Math.min(Math.abs(night - this.dark), ms / (this.one >= 0 ? 2600 : 1100)); this.now = (this.now ?? 0) + ms
    if (this.dirty) { const [ox, oz] = this.origin; for (let j = 0; j < 1000; j++) { const i = this.rank[j], [x, z] = this.site[i], w = ease((this.t * 1.7 - Math.hypot(x - ox, z - oz) / 46 - rnd(i) * 0.1) / 0.6), t = Math.min(1, (a[j] + (b[j] - a[j]) * w) / 360000); t < 0.45 ? k.lerpColors(this.c0, this.c1, t / 0.45) : k.lerpColors(this.c1, this.c2, (t - 0.45) / 0.55); this.B.set([k.r, k.g, k.b, 1], i * 4) } this.tex.needsUpdate = true; if (this.t >= 1) this.dirty = false }
    this.u.natural.value += (this.want - this.u.natural.value) * 0.09; this.u.night.value = D; this.u.pick.value = D > 0 ? this.one : -1
    for (const q in this.mats) this.mats[q].color.lerpColors(this.mats[q].day, this.mats[q].night, D)
    this.s.background.lerpColors(this.sky[0], this.sky[1], D); this.s.fog.color.copy(this.s.background); this.hemi.intensity = 1.9 - 1.35 * D; this.sun.intensity = 2.9 * (1 - D * 0.96); this.glow.intensity = this.one >= 0 ? D * 7 : 0
    const u = (this.now / 42000) % 1; this.cars.forEach((q, i) => { const e = Math.min(0.999, Math.max(0, u - (i * 0.215) / 27)), p = this.curve.getPointAt(e), t = this.curve.getTangentAt(e); q.position.copy(p); q.rotation.y = -Math.atan2(t.z, t.x) })
    if (this.first) { this.first = false; if (!this.fly) this.look(-0.6, 3.4, 63, 0.56, 0.12); this.jump() }
    if (this.fly) { const g = 1 - Math.exp(-ms / 340); this.cam.position.lerp(this.fly.p, g); this.ctl.target.lerp(this.fly.t, g); if (this.cam.position.distanceTo(this.fly.p) < 0.02) this.fly = null }
    const g = this.ctl.target; g.x = Math.max(-14, Math.min(12, g.x)); g.z = Math.max(-27, Math.min(33, g.z)); this.ctl.update(); const d = this.cam.position.distanceTo(g); this.s.fog.near = d + 18; this.s.fog.far = d + 95; this.d = d
    // Nothing that casts a shadow moves, so the shadows are drawn only once.
    this.r.shadowMap.needsUpdate = (this.frames = (this.frames ?? 0) + 1) < 3; this.r.render(this.s, this.cam)
  }
}
