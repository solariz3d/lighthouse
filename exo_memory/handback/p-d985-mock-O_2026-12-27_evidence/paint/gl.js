'use strict';
// gl.js: draws the car in the hub's own surroundings. The surroundings are one picture taken all round from the car's table, laid on the floor and on a wall round it,
// and it is what the paint mirrors. A design is not drawn over the car: each point of the paint asks every layer whether it lies there, so what is seen while pointing is what stays.
(function () {
const VS = `#version 300 es
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec2 aT;
uniform mat4 uVP; uniform mat3 uR; uniform float uS; uniform float uFlip; out vec3 vP; out vec3 vN; out vec3 vW; out vec2 vT; out float vA; flat out int vPart;
void main(){ vP=aP.xyz*uS; vN=aN.xyz; vA=max(0.,aN.w); vT=aT; vPart=int(aP.w+.5); vW=uR*vP; gl_Position=uVP*vec4(vW*vec3(1.,uFlip,1.),1.); }`;
const ENV = `uniform sampler2D uEnv; const float PI=3.14159265;
vec2 at(vec3 d){ return vec2(atan(d.x,d.z)/(2.*PI)+.5, acos(clamp(d.y,-1.,1.))/PI); }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
vec3 env(vec3 d,float l){ vec3 c=lin(textureLod(uEnv,at(d),l).rgb); float y=max(c.r,max(c.g,c.b)); return c*(1.+5.*y*y*y); }
vec3 show(vec3 c){ c=mix(c,1.-exp(-c*1.1),smoothstep(.5,1.4,c)); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;
const FS = (L) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
in vec3 vP; in vec3 vN; in vec3 vW; in vec2 vT; in float vA; flat in int vPart; out vec4 o;
uniform vec3 uEye; uniform mat3 uR; uniform sampler2D uSkin; uniform sampler2DArray uTex; uniform bool uGlass; uniform float uFlip; uniform int uHot; uniform float uHotK;
uniform vec4 uCol[32]; uniform vec4 uFin[32];                       // a part: its colour (w: 1 takes designs, 2 as well wears the skin's picture) and its rough, metal, coat, pearl
uniform int uN; uniform mat4 uM[${L}]; uniform vec4 uZ[${L}]; uniform vec4 uD[${L}]; uniform vec4 uA[${L}]; uniform vec4 uF[${L}];
// uM: car to the design's own square. uZ: how deep. uD: the way it was laid, or the eye it was painted from (w 1). uA: opacity, mirrored, its picture, the mirrored one reads the right way round
${ENV}
float side(int i,vec3 q,vec3 m,bool other,out vec4 t){
  vec4 h=uM[i]*vec4(q,1.); vec2 k=h.xy/h.w; float z=dot(uZ[i].xyz,q)+uZ[i].w; vec2 gx=dFdx(k),gy=dFdy(k);
  if(other&&uA[i].w>.5) k.x=1.-k.x;
  t=textureLod(uTex,vec3(k,uA[i].z),clamp(log2(${1024}.*max(length(gx),length(gy))),0.,8.));
  vec3 d=uD[i].w>.5?normalize(q-uD[i].xyz):uD[i].xyz; float c=dot(normalize(m),-d);
  if(h.w<=0.||k.x<0.||k.y<0.||k.x>1.||k.y>1.||abs(z)>1.) return 0.;
  return t.a*smoothstep(${Math.cos((NUM.limit.angle + NUM.limit.soft / 2) * Math.PI / 180).toFixed(4)},${Math.cos((NUM.limit.angle - NUM.limit.soft / 2) * Math.PI / 180).toFixed(4)},c);
}
void main(){
  vec3 E=uEye; if(uFlip<0.){ vec3 w=vW*vec3(1.,-1.,1.); vec3 f=mix(uEye,w,uEye.y/(uEye.y-w.y)); if(length(f.xz)>3.5) discard; E.y=-E.y; }
  vec3 n=normalize(vN), W=normalize(uR*n), V=normalize(E-vW); if(dot(W,V)<0.&&!gl_FrontFacing) W=-W;
  vec4 col=uCol[vPart]; vec4 fin=uFin[vPart]; vec3 base=col.w>1.5?lin(texture(uSkin,vT).rgb):lin(col.rgb);
  if(col.w>.5) for(int i=0;i<uN;i++){ vec4 t; float a=side(i,vP,n,false,t); vec4 t2; float b=side(i,vec3(-vP.x,vP.yz),vec3(-n.x,n.yz),true,t2)*uA[i].y; if(b>a){a=b;t=t2;}
    a*=uA[i].x; if(a>0.){ base=mix(base,lin(t.rgb/max(t.a,.001)),a); fin=mix(fin,uF[i],a); } }
  float ao=vA, rough=fin.x, metal=fin.y, coat=fin.z, pearl=fin.w, nv=max(dot(W,V),0.);
  vec3 R=reflect(-V,W); vec3 up=env(W,8.5)*.75+env(normalize(W+vec3(0,1.2,0)),9.)*.55;
  vec3 key=normalize(vec3(-.35,.85,.75)); float kl=max(dot(W,key),0.);
  vec3 sheen=pearl*vec3(.35,.12,.5)*pow(1.-nv,2.)+pearl*vec3(.0,.12,.1)*nv; vec3 b2=base+sheen*(.25+base);
  vec3 dif=b2*(1.-metal)*(up*mix(.35,1.,ao)*ao+vec3(1.,.96,.9)*kl*.85*ao);
  float F=.04+.96*pow(1.-nv,5.); float occ=smoothstep(.0,.7,ao);
  vec3 spec=env(R,rough*8.)*mix(vec3(mix(.03,.05,1.-rough)),b2,metal)*mix(occ,1.,.15)*(metal>.5?1.35:1.);
  vec3 cl=env(R,.8)*F*coat*occ; float sp=pow(max(dot(normalize(key+V),W),0.),mix(900.,12.,rough))*mix(1.6,.12,rough)*occ; 
  vec3 c=dif+spec+cl+sp*mix(vec3(1.),b2,metal);
  if(vPart==uHot) c=mix(c,vec3(.10,.28,.95)+c*.6,.55*uHotK);
  o=uGlass?vec4(show(env(R,1.)*(.08+F)+base*.03),clamp(.28+F,0.,1.)):vec4(show(c),uFlip<0.?.30*exp(-vW.y*.55)*clamp(1.35-normalize(uEye-vW*vec3(1.,-1.,1.)).y,.35,1.):1.);
}`;
const BVS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=a; gl_Position=vec4(a,.9999,1.); }`;
const BFS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec3 uEye; uniform mat3 uC; uniform vec2 uF; uniform mat3 uRi; uniform sampler2D uFloor; uniform float uHigh; uniform float uSh; ${ENV}
void main(){ vec3 d=normalize(uC*vec3(v*uF,-1.)); vec3 E=vec3(0.,uHigh,0.); vec2 q=uEye.xz, g=d.xz; float a=max(dot(g,g),1e-6), b=dot(q,g), h=b*b-a*(dot(q,q)-7.*7.), t=h>0.?(-b+sqrt(h))/a:-b/a; if(t<0.) t=60.; bool fl=false; if(d.y<0.){ float f=-uEye.y/d.y; if(f<t){t=f;fl=true;} }
  vec3 P=uEye+d*t; vec3 c=lin(textureLod(uEnv,at(normalize(P-E)),0.).rgb); if(fl){ vec3 L=uRi*P; vec2 k=L.xz/9.+.5; if(k.x>0.&&k.y>0.&&k.x<1.&&k.y<1.){ float s=texture(uFloor,k).r; c*=mix(1.,mix(.16,1.,s),uSh); } }
  o=vec4(pow(c,vec3(1./2.2)),1.); }`;

const M = {
  persp: (f, a, n, z) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]; },
  mul: (a, b) => { const r = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; },
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], by: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  look: (e, t) => { const z = M.unit(M.sub(e, t)), x = M.unit(M.cross([0, 1, 0], z)), y = M.cross(z, x); return { x, y, z, view: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -M.dot(x, e), -M.dot(y, e), -M.dot(z, e), 1] }; },
  spin: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]]; },   // turned about the table's middle
};
const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
const picture = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('a picture of the page did not load')); i.src = src; });

async function make(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('this browser has no WebGL2');
  const L = NUM.layers.most + 1;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
  const car = prog(VS, FS(L)), bg = prog(BVS, BFS);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); { const a = gl.getAttribLocation(bg.p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); }
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = (img, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
  const env = tex(await picture(PICTURES.round), gl.CLAMP_TO_EDGE), skin = tex(await picture(PICTURES.skin), gl.REPEAT);
  const designs = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, designs); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, NUM.picture, NUM.picture, L);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.CLAMP_TO_EDGE);
  const open = (o) => { const pos = new Int16Array(bytes(o.pos).buffer), nor = new Int8Array(bytes(o.nor).buffer), uv = new Float32Array(bytes(o.uv).buffer), idx = new Uint32Array(bytes(o.idx).buffer), glass = new Uint32Array(bytes(o.glass).buffer);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const put = (d, k, n, t, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, t, norm, 0, 0); };
    put(pos, 0, 4, gl.SHORT, false); put(nor, 1, 4, gl.BYTE, true); put(uv, 2, 2, gl.FLOAT, false); const all = new Uint32Array(idx.length + glass.length); all.set(idx); all.set(glass, idx.length); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, all, gl.STATIC_DRAW); gl.bindVertexArray(null);
    const fl = gl.createTexture(), s = bytes(o.floor.see); gl.bindTexture(gl.TEXTURE_2D, fl); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, o.floor.n, o.floor.n, 0, gl.RED, gl.UNSIGNED_BYTE, s); for (const w of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    const P = new Float32Array(pos.length / 4 * 3); for (let i = 0; i < pos.length / 4; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = pos[i * 4 + k] * o.scale;
    return { o, vao, n: idx.length, g: glass.length, fl, P, pos, nor, idx }; };
  const cars = {}; for (const k of Object.keys(CARS)) cars[k] = open(CARS[k]);
  /** the first thing under a line, on the car: { p, n, part } or null */
  const hit = (c, e, d) => { const { P, idx, nor, pos } = c; let best = 1e9, bi = -1, bu = 0, bv = 0;
    for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, q = idx[t + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], e1x = P[b] - ax, e1y = P[b + 1] - ay, e1z = P[b + 2] - az, e2x = P[q] - ax, e2y = P[q + 1] - ay, e2z = P[q + 2] - az;
      const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-12 && det < 1e-12) continue; const inv = 1 / det, tx = e[0] - ax, ty = e[1] - ay, tz = e[2] - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv; if (v < 0 || u + v > 1) continue; const s = (e2x * qx + e2y * qy + e2z * qz) * inv; if (s > 1e-4 && s < best) { best = s; bi = t; bu = u; bv = v; } }
    if (bi < 0) return null; const k = [idx[bi], idx[bi + 1], idx[bi + 2]], w = [1 - bu - bv, bu, bv]; let n = [0, 1, 2].map((j) => w[0] * nor[k[0] * 4 + j] + w[1] * nor[k[1] * 4 + j] + w[2] * nor[k[2] * 4 + j]); n = M.unit(n); if (M.dot(n, d) > 0) n = M.by(n, -1);
    return { p: M.add(e, M.by(d, best)), n, part: pos[k[0] * 4 + 3] }; };
  const draw = (S) => { const w = canvas.width, h = canvas.height, c = cars[S.car], A = S.angle; gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    const r = [Math.cos(A), 0, -Math.sin(A), 0, 1, 0, Math.sin(A), 0, Math.cos(A)], ri = [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]], t = Math.tan(S.fov / 2), v = S.v;
    gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.useProgram(bg.p); gl.uniform3fv(bg.u.uEye, S.eye); gl.uniformMatrix3fv(bg.u.uC, false, [...v.x, ...v.y, ...v.z]); gl.uniform2f(bg.u.uF, t * w / h, t); gl.uniformMatrix3fv(bg.u.uRi, false, ri); gl.uniform1f(bg.u.uHigh, 2.24); gl.uniform1f(bg.u.uSh, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, env); gl.uniform1i(bg.u.uEnv, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, c.fl); gl.uniform1i(bg.u.uFloor, 1); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.useProgram(car.p); const u = car.u; gl.uniformMatrix4fv(u.uVP, false, S.vp); gl.uniformMatrix3fv(u.uR, false, r); gl.uniform1f(u.uS, c.o.scale); gl.uniform3fv(u.uEye, S.eye);
    gl.uniform1i(u.uEnv, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, skin); gl.uniform1i(u.uSkin, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, designs); gl.uniform1i(u.uTex, 2);
    gl.uniform4fv(u.uCol, S.cols); gl.uniform4fv(u.uFin, S.fins); gl.uniform1i(u.uHot, S.hot); gl.uniform1f(u.uHotK, S.hotK); gl.uniform1i(u.uN, S.n); if (S.n) { gl.uniformMatrix4fv(u.uM, false, S.M); gl.uniform4fv(u.uZ, S.Z); gl.uniform4fv(u.uD, S.D); gl.uniform4fv(u.uA, S.A); gl.uniform4fv(u.uF, S.F); }
    gl.bindVertexArray(c.vao); gl.uniform1i(u.uGlass, 0);
    gl.uniform1f(u.uFlip, -1); gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, 0); gl.colorMask(true, true, true, true); gl.depthFunc(gl.EQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, 0);
    gl.disable(gl.BLEND); gl.depthFunc(gl.LESS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(u.uFlip, 1); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1i(u.uGlass, 1); if (c.g) gl.drawElements(gl.TRIANGLES, c.g, gl.UNSIGNED_INT, c.n * 4); gl.depthMask(true); gl.bindVertexArray(null); };
  const put = (slot, canvas2) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, designs); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, slot, NUM.picture, NUM.picture, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); };
  return { gl, cars, hit, draw, put };
}
window.GLCAR = { make, M };
})();
