/* ===== 2. NÄYTTÄMÖ ===== */
const B = BABYLON, V3 = B.Vector3, MB = B.MeshBuilder, $ = id => document.getElementById(id);
const canvas = $('c');
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
const engine = new B.Engine(canvas, true, {stencil: true}, false);
engine.setHardwareScalingLevel(1 / Math.min(devicePixelRatio || 1, touch ? 1.6 : 2));
const scene = new B.Scene(engine);
const sky = B.Color3.FromHexString('#9bd6f7');
scene.clearColor = B.Color4.FromColor3(sky, 1);
scene.fogMode = B.Scene.FOGMODE_LINEAR; scene.fogStart = 42; scene.fogEnd = 125; scene.fogColor = sky;
const hemi = new B.HemisphericLight('h', new V3(0, 1, 0), scene);
hemi.intensity = 0.8; hemi.groundColor = new B.Color3(0.78, 0.76, 0.88);
const sunDir = new V3(-0.5, -1, 0.45).normalize();
const sun = new B.DirectionalLight('sun', sunDir, scene);
sun.intensity = 0.55; sun.shadowFrustumSize = 64; sun.shadowMinZ = 1; sun.shadowMaxZ = 130;
const shadows = new B.ShadowGenerator(touch ? 1024 : 2048, sun);
shadows.usePercentageCloserFiltering = true; shadows.bias = 0.004; shadows.normalBias = 0.03; shadows.darkness = 0.25;
const cam = new B.UniversalCamera('cam', new V3(0, 2.4, -27), scene);
cam.inputs.clear(); cam.fov = 0.95; cam.minZ = 0.3; cam.maxZ = 260;

const toonMat = new B.CellMaterial('toon', scene);
toonMat.diffuseColor = B.Color3.White(); toonMat.computeHighLevel = true;
const glow = (hex, alpha) => { const m = new B.StandardMaterial('g' + hex, scene); m.emissiveColor = B.Color3.FromHexString(hex); m.disableLighting = true; m.alpha = alpha; m.fogEnabled = false; return m; };
const INK = B.Color3.FromHexString('#2b1d14');
let seed = 11;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Ääriviivat häipyvät samaan sumuun kuin muu maisema
{
  const st = B.Effect.ShadersStore, end = t => t.lastIndexOf('}'), f = n => n.toFixed(3);
  let v = st.outlineVertexShader, p = st.outlinePixelShader;
  v = v.replace('void main', 'varying float vFar;\nvoid main'); st.outlineVertexShader = v.slice(0, end(v)) + 'vFar=gl_Position.w;\n}';
  p = p.replace('void main', 'varying float vFar;\nvoid main'); st.outlinePixelShader = p.slice(0, end(p)) + `gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(${f(sky.r)},${f(sky.g)},${f(sky.b)}),clamp((vFar-25.0)/65.0,0.0,1.0));\n}`;
}
/* Muotojen apurit: väri tallennetaan kärkiin, jotta monta osaa voi yhdistää yhdeksi */
function paint(mesh, hex, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const c = B.Color3.FromHexString(hex), n = mesh.getTotalVertices(), col = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b, 1], i * 4);
  mesh.setVerticesData(B.VertexBuffer.ColorKind, col);
  mesh.position.set(...p); mesh.rotation.set(...r); mesh.scaling.set(...s);
  return mesh;
}
const box = (w, h, d, hex, p, r) => paint(MB.CreateBox('b', {width: w, height: h, depth: d}, scene), hex, p, r);
const ball = (hex, p, s, r, seg = 10) => paint(MB.CreateSphere('s', {diameter: 1, segments: seg}, scene), hex, p, r, s);
const cyl = (h, top, bot, hex, p, r, tess = 10) => paint(MB.CreateCylinder('y', {height: h, diameterTop: top, diameterBottom: bot, tessellation: tess}, scene), hex, p, r);
const caps = (rad, h, hex, p, r, s) => paint(MB.CreateCapsule('k', {radius: rad, height: h, tessellation: 14, capSubdivisions: 5}, scene), hex, p, r, s);
const lit = (m, k) => { m.setVerticesData(B.VertexBuffer.ColorKind, m.getVerticesData(B.VertexBuffer.ColorKind).map((v, i) => i % 4 === 3 ? v : v * k)); return m; }; // kirkastaa väriä
const ring = (dia, th, hex, p, r) => paint(MB.CreateTorus('t', {diameter: dia, thickness: th, tessellation: 20}, scene), hex, p, r);
function gable(w, h, d, hex, p, r) { // harjakatto, harja z-suunnassa
  const a = w / 2, b = d / 2, q = [[-a, 0, -b], [a, 0, -b], [0, h, -b], [-a, 0, b], [a, 0, b], [0, h, b]];
  const pos = [], idx = [], nor = [];
  for (const f of [[0, 1, 2], [3, 4, 5], [0, 2, 5, 3], [1, 2, 5, 4], [0, 1, 4, 3]]) {
    const o = pos.length / 3; f.forEach(i => pos.push(...q[i]));
    let tri = [0, 1, 2]; if (f.length === 4) tri = [0, 1, 2, 0, 2, 3];
    const test = []; B.VertexData.ComputeNormals(f.flatMap(i => q[i]), tri, test);
    const mid = [0, 1, 2].map(k => f.reduce((t, i) => t + q[i][k], 0) / f.length - (k === 1 ? h / 3 : 0));
    if (test[0] * mid[0] + test[1] * mid[1] + test[2] * mid[2] < 0) tri.reverse();
    idx.push(...tri.map(i => i + o));
  }
  B.VertexData.ComputeNormals(pos, idx, nor);
  const v = new B.VertexData(); v.positions = pos; v.indices = idx; v.normals = nor; v.uvs = new Array(pos.length / 3 * 2).fill(0);
  const m = new B.Mesh('g', scene); v.applyToMesh(m); return paint(m, hex, p, r);
}
function meld(parts, outline = 0.03, cast = true) {
  const m = B.Mesh.MergeMeshes(parts, true, true);
  m.material = toonMat; m.receiveShadows = true;
  if (outline) { m.renderOutline = true; m.outlineWidth = outline; m.outlineColor = INK; }
  if (cast) shadows.addShadowCaster(m);
  return m;
}
