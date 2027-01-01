/* 땅: 깎인 깊이(uM)로 굴을 그린다. 지층마다 깎이는 모습이 다르다 */
const GROUND_GLSL = `varying vec2 v; uniform sampler2D uG, uM; uniform vec4 uA, uB; uniform vec2 uC; uniform float uV;
float F(vec2 w){ return (texture2D(uM, vec2((clamp(w.x, 0., 431.) + .5) / 432., (mod(w.y, 1024.) + .5) / 1024.)).r - .5) * 64.; }
vec3 T(float i, vec2 w){ float c = mod(i, 5.), r = floor(i / 5.); return texture2D(uG, (vec2(c * 216. + clamp(w.x < 216. ? w.x : 431. - w.x, 0., 215.), r * 256. + 255. - mod(w.y, 256.)) + .5) / vec2(1080., 768.)).rgb; }
float N(vec2 w){ return 1.1 * sin(w.x * .23 + w.y * .17) + .8 * sin(w.y * .41 - w.x * .13) + .5 * sin(w.x * .61 + w.y * .07); }
void main(){
  vec2 p = floor(gl_FragCoord.xy), w = vec2(p.x + uV, p.y + uA.x); float k = w.y < uA.z ? uB.z : uB.w; vec2 tip = uB.xy; vec3 c = T(k, w); bool rock = k == 2. || k == 5., sand = k == 3., hot = k == 4.;
  float f0 = F(w), f = f0 + N(w) * .55, near = 0.; if (w.y < 0. && w.y < -112.) f = -20.;
  if (rock) { vec3 cr = T(k == 2. ? 6. : 7., w); f += (dot(c, vec3(.33)) - .32) * 5.; float dt = length((w - tip) * vec2(1., .95)); near = max(clamp(1.15 - dt / 78., 0., 1.) * uC.x, clamp(1. + f0 / 15., 0., 1.) * .8); if (near > .30 + .16 * sin(w.x * .5) * sin(w.y * .37)) c = cr; }
  if (f <= 0.) { float d = -f, lit = F(w + vec2(-2., 2.)) - f0;
    if (sand) { if (d < 2.6) c = mix(c, vec3(.98, .9, .68), .55); else if (d < 7.) c *= .92; }
    else { if (d < 1.2) c = vec3(.07, .05, .085); else if (d < 3.8) c = lit > .4 ? min(c * 1.75 + .05, 1.) : c * 1.12; else if (d < 8.) c *= .84; }
    if (hot || k == 5.) { float a = clamp((tip.y - w.y) / 175., 0., 1.), h = clamp(1.15 - d / (5.2 - 3.4 * a), 0., 1.) * (1. - a) * step(w.y, tip.y + 7.) * step(abs(w.x - tip.x), 84.) * uC.x * (hot ? 1. : .55); h = floor(h * 6. + mod(p.x + p.y, 2.) * .5) / 6.; if (h > .1) c = h > .82 ? vec3(1., .95, .69) : h > .62 ? vec3(.99, .79, .29) : h > .42 ? vec3(.94, .5, .16) : h > .22 ? vec3(.78, .25, .12) : vec3(.42, .11, .09); }
  } else {
    c = T(9. + k, w); float u = 26. - min(f0, 26.), g = fract((w.y + u * u * .021) / 7.); if (!sand) c *= g < .16 ? 1.45 : g > .8 ? .72 : 1.; if (F(w + vec2(-7., 7.)) + N(w) * .55 < 0.) c *= .55; else if (f < 2.) c *= .8;
    if (sand) { float r = uA.w - abs(w.x - tip.x) * .35 + 4. * sin(w.x * .21 + 1.) - w.y; if (r > 0.) { c = T(8., w); if (r < 2.) c = vec3(.98, .91, .7); } }
  }
  gl_FragColor = vec4(c, 1.); }`;
/* 빛: 배의 불빛과 터지는 빛만큼만 밝다. 단계가 지는 도트식 그라데이션 */
const COMPOSE_GLSL = `varying vec2 v; uniform sampler2D uS; uniform vec4 uL[16], uK[16], uR; uniform vec3 uAmb, uCone;
float B(vec2 p){ vec2 a = mod(p, 2.), b = mod(floor(p / 2.), 2.); return (mod(a.x * 2. + a.y * 3., 4.) * 4. + mod(b.x * 2. + b.y * 3., 4.)) / 16.; }
void main(){ vec2 p = floor(gl_FragCoord.xy); vec2 q = vec2(p.x, uR.y - 1. - p.y); vec3 l = vec3(0.);
  for (int i = 0; i < 16; i++) { if (uL[i].w < .5) break; float d = max(0., 1. - length(q - uL[i].xy) / uL[i].z); l += uK[i].rgb * d * d * 1.5; }
  if (uCone.z > 0.) { vec2 d = q - uCone.xy; float r = length(d), a = abs(atan(d.x, -d.y)); l += vec3(1., .86, .62) * uCone.z * clamp(1.2 - a / .62, 0., 1.) * clamp(1.05 - r / 190., 0., 1.); }
  l = uAmb + floor(l * 9. + B(p) * .85) / 9.; vec2 s = (clamp(p + vec2(uR.z, uR.w), vec2(0.), uR.xy - 1.) + .5) / uR.xy; gl_FragColor = vec4(min(texture2D(uS, s).rgb * min(l, vec3(1.7)), 1.), 1.); }`;
/* 마무리: 도트 크기로 또렷하게 키우고, 아주 옅은 가로줄과 가장자리 어둠 */
const FINAL_GLSL = `varying vec2 v; uniform sampler2D uS; uniform vec4 uR, uF; uniform float uX, uZ;
vec3 S(vec2 u){ vec2 t = u * uR.xy, f = fract(t - .5), k = uR.zw / uR.xy; f = clamp((f - .5) * k + .5, 0., 1.); return texture2D(uS, (floor(t - .5) + .5 + f) / uR.xy).rgb; }
void main(){ vec2 z = (v - vec2(.5, .56)) * uZ + vec2(.5, .56), e = vec2(uX / uR.x, 0.); vec3 c = uX > .15 ? vec3(S(z + e).r, S(z).g, S(z - e).b) : S(z); float y = fract(v.y * uR.y / 3.); c *= uR.w * 3. / uR.y > 2.5 ? (y < .18 ? .93 : 1.) : 1.; vec2 d = v - .5; c *= 1. - dot(d, d) * .30; gl_FragColor = vec4(mix(c, uF.rgb, min(uF.a, .75)), 1.); }`;
