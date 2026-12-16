// snow.js: the snow lying on top of the set (Change 1). The models of the allow-listed kinds (weather.json
// snow.dust.kinds: trees, set pieces, undergrowth, houses and the far trees; never puppets, finds, the ground,
// water or the exit arrows) get a snow variant of the kit's clay shader: its own program key ('clay2s' beside the
// kit's 'clay2'/'clay2v', so snowy and green programs never share a cache entry), chained after the kit's own
// onBeforeCompile, and one shared uniform, uSnow, set once per screen (0 on a green day: the same picture as
// before). Where the world normal points up (worked out in the vertex stage, through instanceMatrix for instanced
// dressing), the colour mixes to snow with a lumpy edge from the kit's clay noise, and the greens drop a little.

import * as THREE from 'three';

export const uSnow = { value: 0 };
const U = {
  uSnowCol: { value: new THREE.Color('#eef0f2') },
  uSnowThr: { value: 0.55 },
  uSnowEdge: { value: 0.12 },
  uSnowLift: { value: 0.12 },
  uSnowGreen: { value: 0.1 },
};
let kinds = new Set(['tree', 'set', 'undergrowth', 'house', 'far-tree']);

// weather.json snow.dust
export function initSnow(dust = {}) {
  if (dust.colour) U.uSnowCol.value.set(dust.colour);
  if (dust.threshold != null) U.uSnowThr.value = dust.threshold;
  if (dust.edge != null) U.uSnowEdge.value = dust.edge;
  if (dust.lighten != null) U.uSnowLift.value = dust.lighten;
  if (dust.greenDrop != null) U.uSnowGreen.value = dust.greenDrop;
  if (dust.kinds) kinds = new Set([...dust.kinds, ...(dust.far ? ['far-tree'] : [])]);
}
export const dustKind = (kind) => kinds.has(kind);
export function setSnow(on) { uSnow.value = on ? 1 : 0; }

// Give one clay material the dusting (once; the material stays shared by every copy of its template).
export function dustMaterial(m) {
  if (!m || m.userData.snowDust || !m.userData.clay || !m.onBeforeCompile) return m;
  m.userData.snowDust = true;
  const prev = m.onBeforeCompile;
  const vc = !!m.vertexColors;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.uniforms.uSnow = uSnow;
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uSnow; uniform float uSnowThr; uniform float uSnowEdge; varying float vSnow;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
{
  vSnow = 0.0;
  if (uSnow > 0.0) {
    mat4 sm = modelMatrix;
    #ifdef USE_INSTANCING
      sm = sm * instanceMatrix;
    #endif
    vec3 wn = normalize(mat3(sm) * objectNormal);
    vec3 wp = (sm * vec4(transformed, 1.0)).xyz;
    float lump = clayNoise(wp * 23.0) - 0.5 + 0.5 * (clayNoise(wp * 61.0) - 0.5);
    vSnow = uSnow * smoothstep(uSnowThr - 0.04, uSnowThr + 0.14, wn.y + lump * uSnowEdge * 2.0);
  }
}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uSnow; uniform vec3 uSnowCol; uniform float uSnowLift; uniform float uSnowGreen; varying float vSnow;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if (uSnow > 0.0) {
  float gl = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gl), uSnowGreen * uSnow);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSnowCol, vSnow);
}`)
      .replace('#include <opaque_fragment>', `if (vSnow > 0.0) outgoingLight = mix(outgoingLight, outgoingLight * (1.0 + uSnowLift) + uSnowCol * uSnowLift * 0.25, vSnow);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'clay2s' + (vc ? 'v' : '');
  m.needsUpdate = true;
  return m;
}
// Dust every clay material under a model's template (or a mesh made in code).
export function dustObject(root) {
  root.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) dustMaterial(m); });
  return root;
}
