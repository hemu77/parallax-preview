import{C as e,D as t,E as n,O as r,S as i,T as a,_ as o,a as s,b as c,c as l,d as u,f as d,g as f,h as p,i as m,k as ee,l as h,m as g,n as te,o as _,p as ne,r as re,s as ie,u as v,v as ae,w as y,x as oe,y as b}from"./world-eJq_YCBP.js";import{T as se,_ as x,a as ce,b as le,f as S,i as ue,m as C,n as de,o as w,p as et,r as T,s as tt,t as E,u as nt,y as rt}from"./index-B2C6RsHx.js";var it=`/parallax-preview/scene/`,D=e=>Number.isInteger(e)?`${e}.0`:String(e),O=e=>`vec3(${e.map(D).join(`,`)})`,k=`
precision highp float; precision highp sampler2DArray;
uniform sampler2D tLut; uniform float uOut; uniform float uExpo; uniform float uGrain; uniform float uSkyK; uniform float uLampK; uniform float uMist; uniform vec3 cameraPosition;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// Baked light is stored on a logarithmic scale of 1 : 1000.
vec3 lightOf(vec3 t) { return (exp2(t * 9.96722626) - 1.0) * 0.001; }
float vnoise(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); return mix(mix(hash(i), hash(i + vec2(1, 0)), q.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), q.x), q.y); }
// The dusk: Blender's world of the bakes, with the last warm light low in the west (to the left of the block).
vec3 skyCol(vec3 d) {
  float e = abs(d.y);
  vec3 c = e < 0.12 ? mix(vec3(0.036, 0.048, 0.078), vec3(0.024, 0.033, 0.058), e / 0.12) : mix(vec3(0.024, 0.033, 0.058), vec3(0.010, 0.015, 0.028), min(1.0, (e - 0.12) / 0.43));
  float west = 0.5 - 0.5 * d.x / max(1e-3, length(d.xz));
  c += vec3(0.085, 0.036, 0.012) * exp(-max(d.y, 0.0) / 0.045) * west * west + vec3(0.012, 0.012, 0.014) * exp(-max(d.y, 0.0) / 0.16);
  return c * uSkyK;
}
vec3 view(vec3 lin) {
  const vec3 L = vec3(32.0, -14.0, 5.0);
  vec3 c = clamp((log2(max(lin, vec3(exp2(L.y)))) - L.y) / (L.z - L.y), 0.0, 1.0) * (L.x - 1.0);
  float b = min(floor(c.b), L.x - 2.0), k = c.b - b;
  vec2 at = vec2((c.r + 0.5 + b * L.x) / (L.x * L.x), (c.g + 0.5) / L.x);
  return mix(texture(tLut, at).rgb, texture(tLut, at + vec2(1.0 / L.x, 0.0)).rgb, k);
}
vec3 finish(vec3 lin, vec3 P) {
  float dist = length(P - cameraPosition);
  // Thin air near, and beyond the square the evening mist that the far houses stand in.
  lin = mix(vec3(0.038, 0.049, 0.077) * uSkyK, lin, exp(-dist * 0.0016 - max(dist - uMist, 0.0) * 0.022));
  if (uOut > 0.5) return lin;
  return view(lin * uExpo) + (hash(gl_FragCoord.xy) - 0.5) * uGrain;
}
`;function A(e){return`const int NM = ${e.length};
const vec3 MA[NM] = vec3[NM](${e.map(e=>O(e.a)).join(`,`)});
const vec3 MB[NM] = vec3[NM](${e.map(e=>O(e.b)).join(`,`)});
const vec4 MP[NM] = vec4[NM](${e.map(e=>`vec4(${D(e.layer)},${D(e.tile)},${D(e.bump)},${D(e.rough)})`).join(`,`)});
const float MM[NM] = float[NM](${e.map(e=>D(e.metal)).join(`,`)});
`}var j=`
uniform sampler2DArray tDetail;
struct Surf { vec3 albedo; vec3 n; float rough; float metal; float h; };
Surf surface(int id, vec3 P, vec3 N) {
  vec4 p = MP[id]; vec3 an = abs(N); vec2 uv; vec3 T, B;
  if (an.y > 0.6) { uv = P.xz; T = vec3(1, 0, 0); B = vec3(0, 0, 1); } else if (an.x > an.z) { uv = P.zy; T = vec3(0, 0, 1); B = vec3(0, 1, 0); } else { uv = P.xy; T = vec3(1, 0, 0); B = vec3(0, 1, 0); }
  if (p.x == 4.0 && an.y > 0.6) { uv = P.zx; T = vec3(0, 0, 1); B = vec3(1, 0, 0); }
  uv /= p.y; const float e = 1.5 / 1024.0;
  float h = texture(tDetail, vec3(uv, p.x)).r, hx = texture(tDetail, vec3(uv + vec2(e, 0), p.x)).r - h, hy = texture(tDetail, vec3(uv + vec2(0, e), p.x)).r - h;
  Surf s; s.h = h;
  s.albedo = mix(MB[id], MA[id], smoothstep(0.2, 0.8, h));
  if (p.x == 1.0) s.albedo = mix(vec3(0.15, 0.14, 0.12), mix(MB[id], MA[id], smoothstep(0.4, 1.0, h)), smoothstep(0.2, 0.34, h));
  if (p.x == 3.0) s.albedo *= smoothstep(0.02, 0.2, h) * 0.6 + 0.4;
  vec3 dv = P - cameraPosition; float fade = 1.0 / (1.0 + 0.004 * dot(dv, dv) / (p.y * p.y));
  s.n = normalize(N - (hx * T + hy * B) * (p.z * 2.2 * fade));
  s.rough = clamp(p.w + (0.5 - h) * 0.25, 0.04, 1.0); s.metal = MM[id];
  return s;
}
`,at=`
in vec3 position; in vec3 normal; in vec2 lm; in float mat;
in vec3 iPos; in vec4 iLight; in vec2 iXf;
uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uMin, uSize; uniform float uKind;
out vec3 vP; out vec3 vL; out vec3 vN; out vec2 vLm; flat out int vMat; out vec4 vLight; out vec3 vO;
void main() {
  vec3 p = uMin + position * uSize; p.x *= iXf.y;
  // A shutter that goes up slides into its box.
  if (uKind == 2.0) p.y += (1.0 - iLight.a) * ${D(tt)};
  vL = p;
  float c = cos(iXf.x), s = sin(iXf.x);
  vec3 w = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z) + iPos;
  vN = vec3(c * normal.x + s * normal.z, normal.y, -s * normal.x + c * normal.z);
  vP = w; vLm = lm; vMat = int(mat + 0.5); vLight = iLight; vO = iPos;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  // A room behind a closed shutter is not drawn, nor a shutter that is all the way up.
  if ((uKind == 1.0 && iLight.a > 0.985) || (uKind == 2.0 && iLight.a < 0.015)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`,ot=(e,t,n)=>`
${k}
${A(e)}
${j}
in vec3 vP; in vec3 vL; in vec3 vN; in vec2 vLm; flat in int vMat; in vec4 vLight; in vec3 vO;
uniform sampler2D tAmb; uniform sampler2D tLight; uniform vec3 uScale; uniform float uKind; uniform vec3 uLamp; uniform vec2 uLampHalf; uniform vec3 uTint; uniform float uShade;
// Baked light is smooth and seen from a metre away: a bicubic lookup (four bilinear ones) leaves no texel steps on a wall.
// The level is given, not found: beside a jump in the lookup the card would pick a coarse one and draw the edge.
vec3 cubic(sampler2D t, vec2 uv, float lod) {
  vec2 size = vec2(textureSize(t, 0)), p = uv * size - 0.5, i = floor(p), q = p - i;
  vec2 w0 = q * (-0.5 + q * (1.0 - 0.5 * q)), w1 = 1.0 + q * q * (-2.5 + 1.5 * q), w2 = q * (0.5 + q * (2.0 - 1.5 * q)), w3 = q * q * (-0.5 + 0.5 * q);
  vec2 s0 = w0 + w1, s1 = w2 + w3, t0 = (i - 0.5 + w1 / s0) / size, t1 = (i + 1.5 + w3 / s1) / size;
  return (textureLod(t, vec2(t0.x, t0.y), lod).rgb * s0.x + textureLod(t, vec2(t1.x, t0.y), lod).rgb * s1.x) * s0.y + (textureLod(t, vec2(t0.x, t1.y), lod).rgb * s0.x + textureLod(t, vec2(t1.x, t1.y), lod).rgb * s1.x) * s1.y;
}
out vec4 fragColor;
void main() {
  if (uKind == 2.0 && vL.y > ${D(tt)}) discard;
  // A chamfer can leave a sliver without area, which has no direction to face: it is not drawn.
  if (dot(vN, vN) < 0.05) discard;
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
  if (!gl_FrontFacing) N = -N;
  Surf s = surface(vMat, vP, N);
  vec3 q = vP - vO; vec2 lx = dFdx(vLm), ly = dFdy(vLm), qy = vec2(dFdx(q.y), dFdy(q.y)), qz = vec2(dFdx(q.z), dFdy(q.z)), tl = vec2(textureSize(tLight, 0));
  float lod = max(0.0, 0.5 * log2(max(dot(lx * tl, lx * tl), dot(ly * tl, ly * tl)) + 1e-9));
  vec3 a = uKind == 1.0 ? cubic(tAmb, vLm, lod) : texture(tAmb, vLm).rgb, l = uKind == 1.0 ? cubic(tLight, vLm, lod) : texture(tLight, vLm).rgb;
  vec3 amb = max(lightOf(a), 0.0) * uScale.x * uTint, lit = max(lightOf(l), 0.0) * uScale.y * uLampK;      // a bicubic lookup can dip below nothing beside a hard edge
  // In a room the eye reads into the shade: the dim end of the lamp's light is lifted a little.
  if (uKind == 1.0) lit = pow(lit, vec3(0.84)) * 1.15;
  // The page prints its headline over the west wall above the desk: there the wall stays dim, the pool lies below.
  bool dead = false;
  if (uShade > 0.5) {
    // The end of the board's frame catches glare from the edge of the light map: it is drawn as dark as the board's own end.
    dead = q.x > -1.4895 && q.x < -1.44 && q.z < -4.0985 && q.z > -4.14 && q.y > 1.03 && q.y < 2.01;
    if (q.x < -1.44) {
      // On the wall just under the board the bake left smears. That strip takes the light of the clean wall below it.
      bool under = q.y > 0.9 && q.y < 1.075 && q.z < -2.08 && q.z > -4.14;
      if (under) {
        float to = 0.88 - q.y, det = qy.x * qz.y - qy.y * qz.x;
        if (abs(det) > 1e-12) {
          vec3 clean = max(lightOf(cubic(tLight, vLm + (lx * qz.y - ly * qz.x) * (to / det), lod)), 0.0) * uScale.y * uLampK;
          lit = mix(lit, pow(clean, vec3(0.84)) * 1.15, smoothstep(0.9, 0.95, q.y) * smoothstep(-2.08, -2.13, q.z));
        }
      }
    }
    if (q.z < -3.2 && q.x < -0.6) {
      // In the corner beyond the board the bake holds a pool of light with no lamp to explain it. It is taken down where it lies, with no edge.
      float along = q.x < -1.44 ? q.z + 4.21 : q.x + 1.49, h = q.y - 1.16;
      lit *= 1.0 - 0.9 * exp(-(along * along / 0.12 + h * h / 0.1));
    }
    // The page prints its words over the upper west side of the room: wall and ceiling fall off there in one slope, the pool stays on the desk and the low wall.
    lit *= 1.0 - 0.94 * smoothstep(0.78, 1.3, q.y) * max(1.0 - smoothstep(-0.9, 0.6, q.x), smoothstep(1.9, 2.5, q.y));
  }
  // Joints and tie holes carry no baked light of their own: they are dark wherever they are.
  if (vLm.x + vLm.y < 0.0002) { amb = vec3(0.012, 0.016, 0.026); lit = vec3(0.0); }
  // The baked light has no direction, the relief needs one: from above outside, from the lamp in a room.
  vec3 lamp = vO + uLamp, toLamp = normalize(lamp - vP);
  float rel = uKind == 1.0 ? dot(s.n - N, toLamp) : dot(s.n - N, normalize(vec3(0.0, 1.0, 0.45)));
  // A lit room throws its light on reveals, head and sill, never on the face of the piers.
  if (uKind != 1.0) lit *= 1.0 - smoothstep(0.5, 0.8, N.z);
  // Nor on the chamfer at the pier's edge, whose chart is too thin to hold its own light: only behind the face, or under the head.
  if (uKind != 1.0 && vN.y > -0.9) lit *= smoothstep(-0.004, -0.02, vL.z);
  vec3 E = amb * uSkyK * (1.0 + (uKind == 1.0 ? 0.6 : 1.6) * rel) + lit * vLight.rgb * (1.0 + 1.5 * rel);
  vec3 col = s.albedo * E * (1.0 - s.metal * 0.85);
  // What it mirrors: the sky outside, dimmed where the bake says the sky is hidden; the lamp over the desk inside.
  vec3 R = reflect(-V, s.n); float nv = max(dot(s.n, V), 0.0), fr = pow(1.0 - nv, 5.0);
  vec3 f0 = mix(vec3(0.04), s.albedo, s.metal), F = (f0 + (1.0 - f0) * fr) * (1.0 - s.rough * 0.7);
  float open = clamp(dot(amb, vec3(0.3, 0.5, 0.2)) / 0.03, 0.0, 1.0);
  vec3 env = mix(skyCol(normalize(R + vec3(0.0, 0.25, 0.0))), skyCol(vec3(0.0, 0.5, 0.86)), s.rough) * open * (uKind == 1.0 ? 0.25 : 1.0);
  if (uKind == 1.0 && R.y > 0.02) {
    float k = (lamp.y - vP.y) / R.y; vec3 hit = vP + R * k - lamp; float soft = 0.015 + s.rough * 0.45 * k;
    vec2 d = max(abs(hit.xz) - uLampHalf, 0.0);
    // Only what has some polish shows the lamp: the desk, the laptop, a handle. Plaster and carpet do not.
    env += vLight.rgb * uScale.z * uLampK * exp(-dot(d, d) / (soft * soft)) * min(1.0, 0.0016 / (soft * soft)) * step(0.0, k) * clamp((0.5 - MP[vMat].w) * 10.0, 0.0, 1.0);
  }
  col += env * F;
  if (vMat == ${t}) { float lum = dot(vLight.rgb, vec3(0.3, 0.6, 0.1)); col = mix(vLight.rgb, vec3(lum * 1.6), 0.45) * uScale.z * uLampK + vec3(0.02); }
  if (vMat == ${n}) col += vec3(0.72, 0.9, 0.82) * 0.004;
  if (dead) col = vec3(0.0035, 0.0012, 0.001) * vLight.rgb;
  fragColor = vec4(finish(col, vP), 1.0);
}
`,st=`
in vec3 position; in vec3 iPos; in vec4 iLight;
uniform mat4 projectionMatrix, viewMatrix;
out vec3 vP; out vec4 vLight; out vec2 vQ;
void main() {
  vec3 w = vec3(position.x * ${D(nt)}, (position.y + 0.5) * ${D(tt)}, ${D(-(C+.0375))}) + iPos;
  vP = w; vLight = iLight; vQ = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  if (iLight.a > 0.985) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`,ct=`
${k}
in vec3 vP; in vec4 vLight; in vec2 vQ;
uniform samplerCube tEnv; uniform vec3 uEnvAt; uniform float uFar;
out vec4 fragColor;
void main() {
  vec3 V = normalize(cameraPosition - vP);
  // Float glass is never flat: each pane leans a little and bows, so the street in it breaks from pane to pane.
  float pane = floor(vP.x / ${D(E)} + 0.5) * 7.0 + floor(vP.y / ${D(ce)}) * 3.0 + step(${D(-nt/2+1)}, vQ.x * ${D(nt)});
  vec2 lean = (vec2(hash(vec2(pane, 1.0)), hash(vec2(pane, 2.0))) - 0.5) * 0.02;
  vec3 N = normalize(vec3(lean.x + 0.012 * sin(vP.x * 2.3 + pane) + 0.006 * sin(vP.y * 5.1 + pane * 1.7), lean.y + 0.01 * sin(vP.y * 1.9 + pane * 0.7), 1.0));
  bool front = V.z > 0.0; if (!front) N.z = -N.z;
  float nv = max(dot(N, V), 0.0), F = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
  vec3 R = reflect(-V, N), refl;
  if (front) {
    // The street it mirrors is near: find where the mirrored ray lands (the far side of the square, or the ground) and look there from where the picture of the street was taken.
    float kz = R.z > 1e-3 ? (uFar - vP.z) / R.z : 1e5, ky = R.y < -1e-3 ? (0.0 - vP.y) / R.y : 1e5;
    vec3 hit = vP + R * min(min(kz, ky), 400.0);
    refl = textureLod(tEnv, hit - uEnvAt, 0.0).rgb;
  } else refl = vLight.rgb * 0.05 + vec3(0.002);
  vec3 lin = refl * F; float keep = 0.86 * (1.0 - F);
  vec3 c = uOut > 0.5 ? lin : view(lin * uExpo);
  fragColor = vec4(c, 1.0 - keep);
}
`,lt=`
in vec3 position; in vec3 normal; in vec2 lm; in float mat;
uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uMin, uSize;
out vec3 vP; out vec3 vN; out vec2 vLm; flat out int vMat;
void main() { vP = uMin + position * uSize; vN = normal; vLm = lm; vMat = int(mat + 0.5); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }
`,ut=e=>`
${k}
${A(e)}
${j}
in vec3 vP; in vec3 vN; in vec2 vLm; flat in int vMat;
uniform sampler2D tAmb; uniform sampler2D tSpill; uniform sampler2D tRefl; uniform vec3 uScale; uniform vec4 uSpillBox; uniform vec2 uRes; uniform float uReflOn;
out vec4 fragColor;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
  Surf s = surface(vMat, vP, N);
  // It rained an hour ago: water stands in the low places of the road and in the joints, the rest is damp.
  vec2 g = vP.xz + 0.9 * vec2(vnoise(vP.zx * 0.37), vnoise(vP.xz * 0.41 + 7.0)), gr = vec2(0.8 * g.x - 0.6 * g.y, 0.6 * g.x + 0.8 * g.y);
  float low = vnoise(g * 0.23 + 3.7) * 0.55 + vnoise(gr * 0.71) * 0.3 + vnoise(g * 2.9) * 0.1 + vnoise(gr * 9.0) * 0.05;
  float lying = step(0.6, N.y), road = step(vP.y, 0.05);
  float pud = smoothstep(0.52, 0.6, low + (0.5 - s.h) * 0.12 + road * 0.03) * lying;
  float damp = mix(0.45, 0.8, smoothstep(0.3, 0.7, low)) * lying;
  float wet = max(pud, damp * 0.55);
  vec3 n = normalize(mix(s.n, N, pud));
  vec3 a = texture(tAmb, vLm).rgb; vec3 amb = lightOf(a) * uScale.x * uSkyK * vec3(0.75, 1.0, 1.62);
  vec2 sp = (vP.xz - uSpillBox.xy) / uSpillBox.zw;
  vec3 spill = texture(tSpill, sp).rgb * uLampK * step(0.0, sp.x) * step(sp.x, 1.0) * step(sp.y, 1.0);
  float rel = dot(n - N, vec3(0.0, 0.0, -1.0));
  vec3 col = s.albedo * mix(1.0, 0.5, wet) * (amb * (1.0 + 1.5 * rel) + spill * (1.0 + 2.5 * rel));
  float nv = max(dot(normalize(mix(N, n, 0.25)), V), 0.0), rough = mix(mix(s.rough, 0.3, damp), 0.02, pud), F = (0.025 + 0.975 * pow(1.0 - nv, 5.0)) * mix(1.0 - rough, 1.0, pud) * lying;
  vec3 refl;
  if (uReflOn > 0.5) {
    // The mirrored street was drawn upside down from under the ground: look it up where this pixel is, pushed about by the relief, smeared downwards the rougher the stone.
    vec2 uv = gl_FragCoord.xy / uRes; float dist = length(cameraPosition - vP);
    vec2 at = vec2(uv.x, 1.0 - uv.y) + n.xz * vec2(0.5, 1.4) * (0.6 / (1.0 + dist * 0.08));
    float lod = rough * 5.0, sm = rough * 0.11;
    refl = textureLod(tRefl, at, lod).rgb * 0.4 + textureLod(tRefl, at + vec2(0.0, sm), lod + 0.5).rgb * 0.25 + textureLod(tRefl, at + vec2(0.0, 2.2 * sm), lod + 1.0).rgb * 0.2 + textureLod(tRefl, at + vec2(0.0, 4.0 * sm), lod + 1.5).rgb * 0.15;
  } else refl = skyCol(reflect(-V, n));
  col += refl * F;
  fragColor = vec4(finish(col, vP), 1.0);
}
`,dt=`in vec3 position; uniform mat4 projectionMatrix, viewMatrix; out vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,en=`${k} in vec3 vD; out vec4 fragColor; void main() { vec3 d = normalize(vD); vec3 c = skyCol(vec3(d.x, max(d.y, 0.0), d.z)); fragColor = vec4(uOut > 0.5 ? c : view(c * uExpo) + (hash(gl_FragCoord.xy) - 0.5) * uGrain, 1.0); }`,tn=`in vec3 position; in vec4 iBox; in vec4 iTile; in vec3 iCol; out vec2 vU; out vec3 vC; void main() { vU = iTile.xy + (position.xy + 0.5) * iTile.zw; vC = iCol; gl_Position = vec4(iBox.xy + (position.xy + 0.5) * iBox.zw, 0.0, 1.0); }`,nn=`precision highp float; in vec2 vU; in vec3 vC; uniform sampler2D tPatch; uniform float uScale; out vec4 fragColor; void main() { float p = texture(tPatch, vU).r; fragColor = vec4(vC * (exp2(p * 9.96722626) - 1.0) * 0.001 * uScale, 1.0); }`,rn=`in vec3 position; in vec3 normal; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; out vec3 vP; out vec3 vN; out vec3 vL; void main() { vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,an=`
${k}
in vec3 vP; in vec3 vN; in vec3 vL; uniform vec3 uLight; uniform vec3 uCard; uniform float uFade; uniform float uEdge; uniform float uShadow; uniform vec2 uHalf;
out vec4 fragColor;
void main() {
  if (uShadow > 0.5) {
    // What the folder keeps from the desk: a soft dark under and around it.
    vec2 d = max(abs(vL.xz) - uHalf + 0.004, 0.0); float k = exp(-dot(d, d) / 0.00016) * 0.34 * uFade;
    fragColor = vec4(0.0, 0.0, 0.0, k); return;
  }
  // Rounded corners, cut out of the box.
  vec2 q = abs(vL.xz) - uHalf + 0.009; if (length(max(q, 0.0)) > 0.0096) discard;
  vec3 N = normalize(vN); float up = N.y * 0.5 + 0.5;
  float grain = vnoise(vP.xz * 420.0) * 0.06 + vnoise(vP.xz * 60.0) * 0.05;
  vec3 card = uCard * (0.92 + grain);
  // The tab along the near edge, and on a leaked record a red band.
  float band = step(uHalf.y - 0.035, vL.z) * step(0.5, N.y);
  card = mix(card, vec3(0.62, 0.035, 0.02), band * uEdge);
  float lip = smoothstep(uHalf.x - 0.004, uHalf.x, abs(vL.x)) + smoothstep(uHalf.y - 0.004, uHalf.y, abs(vL.z));
  // Between the covers, the cut edges of the sheets.
  if (abs(N.y) < 0.5 && abs(vL.y) < 0.008) card = vec3(0.74, 0.72, 0.66) * (0.86 + 0.14 * smoothstep(0.0, 0.008, abs(vL.y)));
  vec3 col = card * uLight * mix(0.35, 1.0, up) * (1.0 - 0.25 * min(1.0, lip) * step(0.5, N.y)) + vec3(0.5, 0.02, 0.01) * band * uEdge * 0.05;
  fragColor = vec4(finish(col, vP), uFade);
}
`,on=new y,M=e=>new Promise(t=>on.load(`${it}${e}`,e=>{e.colorSpace=``,e.wrapS=e.wrapT=_,e.minFilter=p,e.magFilter=g,e.anisotropy=4,e.generateMipmaps=!0,t(e)},void 0,()=>t(null)));function sn(e,t,n){let r=new h(new Uint8Array([e,t,n,255]),1,1,b,a);return r.needsUpdate=!0,r}async function cn(e){let t=await fetch(`${it}${e}`);if(!t.ok)throw Error(`${e}: ${t.status}`);let n=await t.arrayBuffer(),r=new Uint8Array(n,0,2);return r[0]!==31||r[1]!==139?n:new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}async function ln(e,t){let n=t?512:1024,r=new Uint8Array(n*n*e.length).fill(128),o=document.createElement(`canvas`);o.width=o.height=n;let s=o.getContext(`2d`,{willReadFrequently:!0});(await Promise.all(e.map(async e=>{let t=await fetch(`${it}w/d_${e}.webp`);return t.ok?createImageBitmap(await t.blob()):null}))).forEach((e,t)=>{if(!e)return;s.drawImage(e,0,0,n,n);let i=s.getImageData(0,0,n,n).data,a=t*n*n;for(let e=0;e<n*n;e++)r[a+e]=i[e*4];e.close()});let c=new l(r,n,n,e.length);return c.format=oe,c.type=a,c.wrapS=c.wrapT=i,c.minFilter=p,c.magFilter=g,c.generateMipmaps=!0,c.anisotropy=4,c.needsUpdate=!0,c}var N=class{hide;mesh;n=0;geo;pos;light;xf;gp;gl;gx;stale=!0;constructor(e,t,n,r=null){this.hide=r;let i=this.geo=new ne;i.index=e.index;for(let t of Object.keys(e.attributes))i.setAttribute(t,e.attributes[t]);this.pos=new Float32Array(n*3),this.light=new Float32Array(n*4),this.xf=new Float32Array(n*2),this.gp=new Float32Array(n*3),this.gl=new Float32Array(n*4),this.gx=new Float32Array(n*2),i.setAttribute(`iPos`,new d(this.gp,3)),i.setAttribute(`iLight`,new d(this.gl,4)),i.setAttribute(`iXf`,new d(this.gx,2)),i.instanceCount=0,this.mesh=new f(i,t),this.mesh.frustumCulled=!1}add(e,t,n,r=0,i=1,a=0){let o=this.n++;return this.pos.set([e,t,n],o*3),this.xf.set([r,i],o*2),this.light.set([0,0,0,a],o*4),this.stale=!0,o}set(e,t,n,r,i){let a=this.light,o=e*4;(a[o]!==t||a[o+1]!==n||a[o+2]!==r||a[o+3]!==i)&&(a[o]=t,a[o+1]=n,a[o+2]=r,a[o+3]=i,this.stale=!0)}pack(){if(!this.stale)return;this.stale=!1;let e=0;for(let t=0;t<this.n;t++)this.hide?.(this.light[t*4+3])||(this.gp.set(this.pos.subarray(t*3,t*3+3),e*3),this.gl.set(this.light.subarray(t*4,t*4+4),e*4),this.gx.set(this.xf.subarray(t*2,t*2+2),e*2),e++);this.geo.instanceCount=e,this.mesh.visible=e>0;for(let e of[`iPos`,`iLight`,`iXf`])this.geo.attributes[e].needsUpdate=!0}};async function P(i,a,l){let h=a.getContext();if(typeof WebGL2RenderingContext>`u`||!(h instanceof WebGL2RenderingContext)||!(h.getExtension(`EXT_color_buffer_half_float`)||h.getExtension(`EXT_color_buffer_float`))||typeof DecompressionStream>`u`)throw Error(`this browser draws the plain street`);let _=Math.min(window.innerWidth,window.innerHeight)<600,[y,oe,b]=await Promise.all([fetch(`${it}w/world.json`).then(e=>e.json()),cn(`w/world.bin.gz`),M(`lut.png`)]);if(!b)throw Error(`no view transform`);b.flipY=!1,b.minFilter=b.magFilter=g,b.generateMipmaps=!1,b.needsUpdate=!0;let C=Number(l.get(`amb`))||2.2,tt=Number(l.get(`glow`)??2.5),D=y.scale??{},O=y.mats,k=e=>O.findIndex(t=>t.name===e),A={tLut:{value:b},uOut:{value:0},uExpo:{value:Number(l.get(`expo`))||1},uGrain:{value:1.6/255},uSkyK:{value:Number(l.get(`sky`))||1},uLampK:{value:1},uMist:{value:42},tDetail:{value:null}},j=e=>{let t=y.modules[e],n=new s,r=new DataView(oe,t.v,t.nv*16),i=new Uint16Array(t.nv*3),a=new Int8Array(t.nv*3),o=new Uint16Array(t.nv*2),c=new Uint8Array(t.nv);for(let e=0;e<t.nv;e++){let t=e*16;i[e*3]=r.getUint16(t,!0),i[e*3+1]=r.getUint16(t+2,!0),i[e*3+2]=r.getUint16(t+4,!0),c[e]=r.getUint8(t+6),a[e*3]=r.getInt8(t+8),a[e*3+1]=r.getInt8(t+9),a[e*3+2]=r.getInt8(t+10),o[e*2]=r.getUint16(t+12,!0),o[e*2+1]=r.getUint16(t+14,!0)}return n.setAttribute(`position`,new m(i,3,!0)),n.setAttribute(`normal`,new m(a,3,!0)),n.setAttribute(`lm`,new m(o,2,!0)),n.setAttribute(`mat`,new m(c,1,!1)),n.setIndex(new m(new Uint16Array(oe.slice(t.i,t.i+t.ni*2)),1)),n},on=sn(255,255,255),P=sn(0,0,0),F=sn(150,160,180),un=ot(O,k(`e_lamp`),k(`stair`)),I=[],dn=[on,P,F,b],er=(e,r,i,a,o,s=0,l=[0,2,0,.6,.03])=>{let u=y.modules[e],d=new c({glslVersion:v,vertexShader:at,fragmentShader:un,side:s,uniforms:{...A,uMin:{value:new t(...u.min)},uSize:{value:new t(...u.size)},uKind:{value:r},tAmb:{value:i},tLight:{value:a},uScale:{value:new t(o[0],o[1],y.lamp)},uLamp:{value:new t(l[0],l[1],l[2])},uLampHalf:{value:new n(l[3],l[4])},uTint:{value:new t(.75,1,1.62)},uShade:{value:+(e===`room0`)}}});return I.push(d),d},L=new e,tr=[],R=e=>(L.add(e),tr.push(e),e),z={},B=i.floors*i.cols,nr=i.cols+1;for(let[e,t,n]of[[`bay`,B+i.cols,0],[`leaf`,B+i.cols,0],[`shutter`,B+i.cols,2],[`core`,i.floors+1,0],[`parapet`,nr+6,0],[`fascia`,nr,0],[`plinth`,nr,0],[`plant`,1,0],[`blank`,(i.floors+2)*6,0]])z[e]=new N(j(e),er(e,n,F,P,[(D.kitA??.03)*C*(e===`shutter`?2.6:1),D.kitS??0],2),t,e===`shutter`?e=>e<.015:null),R(z[e].mesh);let rr=de/E;for(let e=0;e<i.cols;e++){let t=x(i,e);z.plinth.add(t-E/2,0,0),z.fascia.add(t-E/2,S+ce,0),z.parapet.add(t-E/2,i.top,0),z.bay.add(t,S,0),z.shutter.add(t,S,0,0,1,1)}z.plinth.add(i.x0,0,0,0,rr),z.fascia.add(i.x0,S+ce,0,0,rr),z.parapet.add(i.x0,i.top,0,0,rr),z.core.add(i.x0,S,0),z.plant.add(i.x0+de+1.2,i.top,-1.6);for(let e=0;e<i.floors;e++)z.core.add(i.x0,rt(i,e),0);for(let e=0;e<3;e++){for(let t=-1;t<i.floors;t++){let n=t<0?S+.45:rt(i,t);z.blank.add(i.x0,n,-(e+1)*E,-Math.PI/2),z.blank.add(i.x0+i.width,n,-e*E,Math.PI/2)}z.parapet.add(i.x0,i.top,-(e+1)*E,-Math.PI/2),z.parapet.add(i.x0+i.width,i.top,-e*E,Math.PI/2)}let ir=[],ar=l.get(`room`),or=e=>ar?Number(ar):((e-i.leak.row)%5+5)%5,V=[0,1,2,3,4].map(e=>{let t=y.lamps?.[e]??[e===0?(T.x0+T.x1)/2:0,2.02,-(et.g+(e===0?(T.z0+T.z1)/2:2)),e===0?.64:.033,e===0?.033:.54],n=new N(j(`room${e}`),er(`room${e}`,1,P,on,[D[`room${e}A`]??0,D[`room${e}L`]??.5],0,t),B,e=>e>.985);return R(n.mesh),n}),sr=new ae(1,1),H=new ne;H.index=sr.index,H.setAttribute(`position`,sr.attributes.position);let cr=new Float32Array(B*3),U=new Float32Array(B*4);H.setAttribute(`iPos`,new d(cr,3)),H.setAttribute(`iLight`,new d(U,4)),H.instanceCount=B;let lr=new te(_?128:256,{type:u,generateMipmaps:!0,minFilter:p}),ur=new t(0,Math.min(9,i.top*.5),5),dr=new c({glslVersion:v,vertexShader:st,fragmentShader:ct,side:2,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205,uniforms:{...A,tEnv:{value:lr.texture},uEnvAt:{value:ur},uFar:{value:y.farz}}});I.push(dr);let W=new f(H,dr);W.frustumCulled=!1,W.renderOrder=5,L.add(W);for(let e=0;e<i.floors;e++){ir.push([]);for(let t=0;t<i.cols;t++){let n=x(i,t),r=rt(i,e),a=or(e),o=e*i.cols+t;cr.set([n,r,0],o*3),U.set([0,0,0,1],o*4),ir[e].push({bay:z.bay.add(n,r,0),leaf:z.leaf.add(n-nt/2+.05,r,0),shut:z.shutter.add(n,r,0,0,1,1),room:V[a].add(n,r,0,0,1,1),v:a,glass:o})}}let G=e=>er(e,0,F,P,[(D.ctxA??.03)*C,0],2),ei=new N(j(`nbl`),G(`nbl`),1),ti=new N(j(`nbr`),G(`nbr`),1);ei.add(i.x0,0,0),ti.add(i.x0+i.width,0,0);let ni=new N(j(`bollard`),G(`bollard`),64),ri=new N(j(`tree`),G(`tree`),8),ii=new N(j(`rail`),G(`rail`),40);for(let e=-46.5;e<47;e+=3.1)ni.add(e,.13,ue.kerb+.45);for(let[e,t,n]of[[i.x0-9,ue.kerb+4.5,1.2],[i.x0+i.width+7.5,ue.kerb+5.2,3.3],[i.x0-30,46,5],[i.x0+i.width+24,40,2.1]])ri.add(e,.13,t,n);let ai=!1,oi=e=>{if(ai)return;ai=!0;let t=se(i,e)[0],n=4.4*(e>=1?36:36*e)/2/t.lens;ri.add(t.x-n*1.25-1.3,.13,t.z-4.4,.4);for(let e=0;e<6;e++)ii.add(t.x-9.4+e*2,.13,t.z-3.3);for(let e=0;e<3;e++)ii.add(t.x+2.6,.13,t.z-3.3-e*2,Math.PI/2)},si=[ei,ti,ni,ri,ii],ci=[...Object.values(z),...V,...si];for(let e of si)R(e.mesh);let li=y.modules.ground,K=new r(-36,-.6,72,36),ui=new ee(512,256,{type:u,depthBuffer:!1,minFilter:g,magFilter:g}),di=new ee(4,4,{type:u,generateMipmaps:!0,minFilter:p,magFilter:g}),ea=new n(1,1),q=new c({glslVersion:v,vertexShader:lt,fragmentShader:ut(O),uniforms:{...A,uMin:{value:new t(...li.min)},uSize:{value:new t(...li.size)},tAmb:{value:F},tSpill:{value:ui.texture},tRefl:{value:di.texture},uScale:{value:new t((D.groundA??.03)*C,0,0)},uSpillBox:{value:K},uRes:{value:ea},uReflOn:{value:0}}});I.push(q);let ta=new f(j(`ground`),q);ta.frustumCulled=!1,L.add(ta);let na=new c({glslVersion:v,vertexShader:dt,fragmentShader:en,side:1,depthWrite:!1,uniforms:{...A}});I.push(na);let ra=new f(new re(2,2,2),na);ra.frustumCulled=!1,ra.renderOrder=-10,R(ra);let ia=y.patch?.n??8,aa=y.patch?.x??8,oa=y.patch?.z??24,J=new ne;J.index=sr.index,J.setAttribute(`position`,sr.attributes.position);let sa=new Float32Array(B*4),ca=new Float32Array(B*4),la=new Float32Array(B*3);J.setAttribute(`iBox`,new d(sa,4)),J.setAttribute(`iTile`,new d(ca,4)),J.setAttribute(`iCol`,new d(la,3)),J.instanceCount=B;let ua=new c({glslVersion:v,vertexShader:tn,fragmentShader:nn,depthTest:!1,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:201,uniforms:{tPatch:{value:P},uScale:{value:D.patch??0}}});I.push(ua);let da=new f(J,ua);da.frustumCulled=!1;let eo=new e;eo.add(da);let to=new o;for(let e=0;e<i.floors;e++)for(let t=0;t<i.cols;t++){let n=e*i.cols+t,r=Math.min(ia-1,i.floors-1-e),a=x(i,t);sa.set([(a-aa-K.x)/K.z*2-1,(0-K.y)/K.w*2-1,2*aa/K.z*2,oa/K.w*2],n*4),ca.set([r/ia,1,1/ia,-1],n*4)}let no=!0,ro=new re(w.w,w.h,w.d),io=new ae(w.w+.16,w.d+.16).rotateX(-Math.PI/2),ao=new n(w.w/2,w.d/2),oo=e=>{let n=new c({glslVersion:v,vertexShader:rn,fragmentShader:an,transparent:!0,depthWrite:!e,uniforms:{...A,uLight:{value:new t},uCard:{value:new t(.52,.4,.24)},uFade:{value:1},uEdge:{value:0},uShadow:{value:+!!e},uHalf:{value:ao}}});I.push(n);let r=new f(e?io:ro,n);return r.renderOrder=e?1:2,r.visible=!1,L.add(r),r},so=Array.from({length:12},(e,t)=>{let n=oo(!1),r=oo(!0);return n.name=`folder${t+1}`,{m:n,s:r}}),Y={row:i.leak.row,col:i.leak.col},co=1,lo=[],uo=Array.from({length:i.floors},()=>Array.from({length:i.cols},()=>[0,0,0])),es=l.get(`q`)===`low`||_&&l.get(`q`)!==`high`?`low`:`high`,ts=!1,ns=new ie(.5,400,lr);ns.position.copy(ur);let X=new o;X.matrixAutoUpdate=!1;let rs=(e,t)=>{let n=e.map(e=>e.visible);e.forEach(e=>{e.visible=!1}),t(),e.forEach((e,t)=>{e.visible=n[t]})},Z={calls:0,triangles:0},is=0,Q=(e,t)=>{e&&(dn.push(e),t(e),is++)},$=e=>e.mesh.material,as=Promise.all([ln(y.layers,_).then(e=>{A.tDetail.value=e;for(let t of I)t.uniforms.tDetail&&(t.uniforms.tDetail.value=e)}),M(`w/kit_a.webp`).then(e=>Q(e,e=>{for(let t of Object.values(z))$(t).uniforms.tAmb.value=e})),M(`w/ctx_a.webp`).then(e=>Q(e,e=>{for(let t of si)$(t).uniforms.tAmb.value=e})),M(`w/ground_a.webp`).then(e=>Q(e,e=>{q.uniforms.tAmb.value=e}))]),os=()=>Promise.all([M(`w/kit_s.webp`).then(e=>Q(e,e=>{for(let t of[`bay`,`leaf`])$(z[t]).uniforms.tLight.value=e})),M(`w/patch.webp`).then(e=>Q(e,e=>{e.generateMipmaps=!1,e.minFilter=g,ua.uniforms.tPatch.value=e,no=!0})),...[0,1,2,3,4].flatMap(e=>[M(`w/room${e}_l.webp`).then(t=>Q(t,t=>{$(V[e]).uniforms.tLight.value=t})),M(`w/room${e}_a.webp`).then(t=>Q(t,t=>{$(V[e]).uniforms.tAmb.value=t}))])]);return{ready:as.then(()=>{os()}),real:!0,bay(e,t,n,r){let i=ir[e][t],a=uo[e][t];(a[0]!==n[0]||a[1]!==n[1]||a[2]!==n[2])&&(a[0]=n[0],a[1]=n[1],a[2]=n[2],la.set(n,i.glass*3),J.attributes.iCol.needsUpdate=!0,no=!0),z.bay.set(i.bay,n[0],n[1],n[2],0),z.leaf.set(i.leaf,n[0],n[1],n[2],0),z.shutter.set(i.shut,0,0,0,r),V[i.v].set(i.room,n[0],n[1],n[2],r);let o=i.glass*4;(U[o]!==n[0]||U[o+1]!==n[1]||U[o+2]!==n[2]||U[o+3]!==r)&&(U.set([n[0],n[1],n[2],r],o),H.attributes.iLight.needsUpdate=!0)},hero(e,t,n,r){Y={row:e,col:t},lo=n,co=r},changed(){let e=is;return is=0,e>0},draw(e,t){Z.calls=0,Z.triangles=0;let n=Math.max(0,Math.min(1,(t.position.z-3)/26)),r=1+tt*n*n*(3-2*n);A.uLampK.value=r,A.uMist.value=Math.max(42,t.position.z+34);for(let e of ci)e.pack();let a=()=>{Z.calls+=e.info.render.calls,Z.triangles+=e.info.render.triangles},o=x(i,Y.col),s=rt(i,Y.row),c=uo[Y.row]?.[Y.col]??[0,0,0],l=y.deskE??.8,u=or(Y.row)===0;if(so.forEach(({m:e,s:t},n)=>{let i=lo[n];if(e.visible=t.visible=!1,!i||!u)return;let a=le(n,lo.length),d=i.leak?Math.min(1,co*1.6):1,f=e.material.uniforms,p=t.material.uniforms;e.position.set(o+a.x,s+T.top+w.h/2+5e-4,-(et.g+a.z)),e.rotation.y=Math.PI/2+a.turn,t.position.set(o+a.x,s+T.top+.0012,-(et.g+a.z)),t.rotation.y=Math.PI/2+a.turn,f.uLight.value.set(c[0]*l*r+.004,c[1]*l*r+.005,c[2]*l*r+.008),f.uFade.value=d,f.uEdge.value=+!!i.leak,p.uFade.value=d,e.visible=t.visible=d>.003}),no){no=!1;let t=e.getRenderTarget();e.setRenderTarget(ui),e.setClearColor(0,1),e.clear(),e.render(eo,to),a(),e.setRenderTarget(t)}let d=[W,ta,...so.flatMap(e=>[e.m,e.s])];!ts&&A.tDetail.value&&(ts=!0,A.uOut.value=1,q.uniforms.uReflOn.value=0,rs([W,...so.flatMap(e=>[e.m,e.s]),...Object.values(z).map(e=>e.mesh),...V.map(e=>e.mesh)],()=>{ns.update(e,L)}),A.uOut.value=0);let f=es===`high`&&t.position.z>.3;if(f){X.projectionMatrix.copy(t.projectionMatrix),X.projectionMatrix.elements[9]=-t.projectionMatrix.elements[9],X.projectionMatrixInverse.copy(X.projectionMatrix).invert(),X.position.set(t.position.x,.06-t.position.y,t.position.z),X.rotation.set(-t.rotation.x,t.rotation.y,0,`YXZ`),X.updateMatrix(),X.updateMatrixWorld(!0),A.uOut.value=1;let n=e.getRenderTarget();e.setRenderTarget(di),rs(d,()=>{e.render(L,X),a()}),e.setRenderTarget(n),A.uOut.value=0}q.uniforms.uReflOn.value=+!!f,e.render(L,t),a()},resize(e,t,n){oi(e/t),ea.set(Math.round(e*n),Math.round(t*n)),di.setSize(Math.max(4,Math.round(e*n*.5)),Math.max(4,Math.round(t*n*.5)))},quality(e){es=e},stats:()=>({...Z}),dispose(){for(let e of I)e.dispose();for(let e of dn)e.dispose();A.tDetail.value?.dispose(),lr.dispose(),di.dispose(),ui.dispose(),L.traverse(e=>{e.geometry?.dispose()})}}}export{P as real};