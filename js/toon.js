/* ===== TOON: piirretty varjostus ja mustesiveltimen ääriviivat ===== */
// Valossa on kolme tasaista porrasta. Värit tulevat näyttämön valoista:
//   varjo = hemi.groundColor, puolivalo = hemi.diffuse, täysi valo = hemi.diffuse + sun.diffuse.
const TOON = {
  porras: [0.12, 0.6],  // missä kulmassa varjo vaihtuu puolivaloon ja puolivalo täyteen valoon (-1..1)
  reuna: 0.018,         // portaan reunan pehmeys
  kyllaisyys: 1.08,     // 1 = värit sellaisinaan
  viivaLoppu: 70,       // tätä kauempana ääriviivoja ei piirretä
  viivat: 2,            // 2 = kaikilla, 1 = vain hahmoilla (js/laatu.js säätää)
};

{
  const st = B.Effect.ShadersStore, f = n => n.toFixed(4), [T1, T2] = TOON.porras, R = TOON.reuna;
  // Babylonin oma CellMaterial kertoo portaan liukuvalla valolla, joten portaat eivät erotu. Tässä varjo, portaat ja väri lasketaan itse.
  // Valojen järjestys: 0 = hemi, 1 = sun. Hemillä ei ole varjoa (1.0), joten summasta jää auringon varjo.
  const valo = `
vec3 N=normalW;
float suora=dot(N,vec3(${[-sunDir.x, -sunDir.y, -sunDir.z].map(f)}));
float auki=smoothstep(0.35,0.65,aggShadow-(numLights-1.0));
float puoli=smoothstep(${f(T1 - R)},${f(T1 + R)},suora)*auki;
float taysi=smoothstep(${f(T2 - R)},${f(T2 + R)},suora)*auki;
vec3 savy=mix(mix(light0.vLightGround,light0.vLightDiffuse.rgb,puoli),light0.vLightDiffuse.rgb+light1.vLightDiffuse.rgb,taysi);
vec3 finalDiffuse=baseColor.rgb*diffuseColor*savy;
finalDiffuse=mix(vec3(dot(finalDiffuse,vec3(0.299,0.587,0.114))),finalDiffuse,${f(TOON.kyllaisyys)});
#ifndef CELLBASIC
float kiilto=smoothstep(0.66,0.70,1.0-max(dot(N,viewDirectionW),0.0))*smoothstep(-0.15,-0.10,suora)*mix(0.45,1.0,auki);
finalDiffuse+=(vec3(1.0)-clamp(finalDiffuse,0.0,1.0))*(taysi*vec3(0.07,0.075,0.10)+kiilto*light0.vLightDiffuse.rgb*vec3(0.20,0.21,0.27));
#endif
finalDiffuse=clamp(finalDiffuse,0.0,1.0);`;
  let p = st.cellPixelShader;
  const alku = p.indexOf('vec3 computeCustomDiffuseLighting'), loppu = p.indexOf('#define CUSTOM_FRAGMENT_DEFINITIONS');
  p = p.slice(0, alku) + 'vec3 computeCustomDiffuseLighting(lightingInfo info,vec3 diffuseBase,float shadow){return vec3(0.0);}\n' + p.slice(loppu);
  st.cellPixelShader = p.replace('vec3 finalDiffuse=clamp(diffuseBase*diffuseColor,0.0,1.0)*baseColor.rgb;', valo + '\n');

  // Ääriviiva on hieman paisutettu kopio, josta näkyvät vain takapinnat. Viiva ohenee lähellä ja häipyy kaukana sumun väriin.
  st.musteVertexShader = `
precision highp float;
attribute vec3 position;
#ifdef KUORI
attribute vec4 tangent;
#else
attribute vec3 normal;
#endif
uniform float offset;
uniform mat4 viewProjection;
varying float vFar;
#include<instancesDeclaration>
void main(void){
#include<instancesVertex>
#ifdef KUORI
vec3 ulos=tangent.xyz;
#else
vec3 ulos=normal;
#endif
float d=(viewProjection*(finalWorld*vec4(position,1.0))).w;vFar=d;
float leveys=offset*clamp(d*0.15,0.4,1.9)*(1.0-smoothstep(${f(TOON.viivaLoppu * 0.7)},${f(TOON.viivaLoppu)},d));
gl_Position=viewProjection*(finalWorld*vec4(position+ulos*leveys,1.0));
}`;
  st.mustePixelShader = `precision highp float;uniform vec4 color;uniform vec3 sumu;varying float vFar;
void main(void){gl_FragColor=vec4(mix(color.rgb,sumu,smoothstep(18.0,${f(TOON.viivaLoppu * 0.95)},vFar)*0.9),color.a);}`;
}

/* Ääriviivojen piirto. Babylon piirtää viivan kahdesti joka kappaleelle; tässä kerran ja vain lähellä oleville.
   Läpinäkyvät kappaleet (roiskeet, valopallot) piirretään Babylonin omalla tavalla. */
{
  const OR = B.OutlineRenderer.prototype, lapinakyva = OR._beforeRenderingMesh;
  OR._beforeRenderingMesh = function (mesh, osa, era) {
    const m = osa.getMaterial();
    this._savedDepthWrite = this._engine.getDepthWrite();
    if (mesh.renderOutline && m && m.needAlphaBlendingForMesh(mesh)) lapinakyva.call(this, mesh, osa, era);
  };
  OR._afterRenderingMesh = function (mesh, osa, era) {
    const m = osa.getMaterial();
    if (!mesh.renderOutline || !m || m.needAlphaBlendingForMesh(mesh) || (TOON.viivat < 2 && m !== hahmoMat)) return;
    if (!mesh.hasInstances) {
      const s = osa.getBoundingInfo().boundingSphere;
      if (V3.Distance(s.centerWorld, scene.activeCamera.globalPosition) - s.radiusWorld > TOON.viivaLoppu) return;
    }
    const tila = this._engine.depthCullingState, gl = this._engine._gl, puoli = tila.cullFace, z = this.zOffset, zu = this.zOffsetUnits;
    tila.cullFace = puoli === gl.FRONT ? gl.BACK : gl.FRONT; this.zOffset = this.zOffsetUnits = -1; // viiva hitusen pinnan taakse, ettei se välky reunoissa
    this.render(osa, era);
    tila.cullFace = puoli; this.zOffset = z; this.zOffsetUnits = zu;
  };
  OR.isReady = function (osa, instanssit, kierros) {
    const kuori = osa.getRenderingMesh().isVerticesDataPresent(B.VertexBuffer.TangentKind), maaritteet = [];
    const kentat = [B.VertexBuffer.PositionKind, kuori ? B.VertexBuffer.TangentKind : B.VertexBuffer.NormalKind];
    if (kuori) maaritteet.push('#define KUORI');
    if (instanssit) { maaritteet.push('#define INSTANCES'); kentat.push('world0', 'world1', 'world2', 'world3'); }
    const w = osa._getDrawWrapper(kierros ?? this._passIdForDrawWrapper[0], true), avain = maaritteet.join('\n');
    if (w.defines !== avain) w.setEffect(engine.createEffect('muste', {attributes: kentat, uniformsNames: ['world', 'viewProjection', 'offset', 'color', 'sumu'], uniformBuffersNames: [], samplers: [], defines: avain}, engine), avain);
    if (!w.effect.isReady()) return false;
    engine.enableEffect(w); w.effect.setColor3('sumu', scene.fogColor); return true;
  };
}

const INK = B.Color3.FromHexString('#2b1d14');
const toonMat = new B.CellMaterial('toon', scene);     // maisema ja esineet
const hahmoMat = new B.CellMaterial('hahmo', scene);   // hahmot: lisäksi kirkas reunavalo (computeHighLevel valitsee sen)
toonMat.computeHighLevel = false; hahmoMat.computeHighLevel = true;

/* Kuori: suunta, johon ääriviiva kasvaa. Kulmissa se on sivujen yhteinen, jotta viiva ei katkea.
   Tallennetaan tangent-kenttään, koska se kääntyy ja yhdistyy osien mukana. */
function kuori(mesh, laji) {
  const K = B.VertexBuffer, pos = mesh.getVerticesData(K.PositionKind), nor = mesh.getVerticesData(K.NormalKind), n = pos.length / 3, t = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const a = i * 3, b = i * 4, x = pos[a], y = pos[a + 1], z = pos[a + 2];
    if (laji === 'laatikko') { t[b] = Math.sign(x); t[b + 1] = Math.sign(y); t[b + 2] = Math.sign(z); }
    else if (laji === 'lierio') { const r = Math.hypot(x, z); if (r > 1e-5) { t[b] = x / r; t[b + 2] = z / r; } t[b + 1] = Math.sign(y); }
    else { t[b] = nor[a]; t[b + 1] = nor[a + 1]; t[b + 2] = nor[a + 2]; }
  }
  mesh.setVerticesData(K.TangentKind, t); return mesh;
}
// Babylon kertoo normaalit venytyksellä, vaikka ne pitäisi jakaa sillä. Korjataan etukäteen, jotta portaat asettuvat oikein soikeisiin muotoihin.
function oikaiseNormaalit(mesh, [sx, sy, sz]) {
  if (sx === sy && sy === sz) return;
  const K = B.VertexBuffer, nor = mesh.getVerticesData(K.NormalKind), t = mesh.getVerticesData(K.TangentKind);
  for (let i = 0, j = 0; i < nor.length; i += 3, j += 4) {
    const x = nor[i] / sx, y = nor[i + 1] / sy, z = nor[i + 2] / sz, l = Math.hypot(x, y, z) || 1;
    nor[i] = t[j] = x / l / sx; nor[i + 1] = t[j + 1] = y / l / sy; nor[i + 2] = t[j + 2] = z / l / sz;
  }
  mesh.setVerticesData(K.NormalKind, nor); mesh.setVerticesData(K.TangentKind, t);
}
