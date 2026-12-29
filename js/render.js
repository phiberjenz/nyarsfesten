// WebGL 2: spårbuffert med efterglöd -> bloom -> scen (himmel + stad) -> vatten, snö och tonkurva.
const SKY = 0.70; // andel av skärmhöjden ovanför vattenlinjen
class Renderer {
  constructor(canvas, max) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.canvas = canvas; this.scale = 1; this.max = max;
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl.getExtension('OES_texture_float_linear');
    this.data = new Float32Array(max * 9);
    const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;`;
    const VS = `#version 300 es
out vec2 uv; void main(){ uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(uv*2.-1.,0,1); }`;
    this.pStar = this.prog(`#version 300 es
layout(location=0) in vec4 seg; layout(location=1) in float r; layout(location=2) in vec4 c;
uniform float A; out vec3 q; flat out vec2 k; flat out vec4 col;
void main(){ vec2 d=seg.zw-seg.xy; float L=length(d); vec2 t=L>1e-6?d/L:vec2(1,0), n=vec2(-t.y,t.x);
 vec2 s=vec2(gl_VertexID&1,gl_VertexID>>1); float a=mix(-r,L+r,s.x), b=mix(-r,r,s.y);
 vec2 p=seg.xy+t*a+n*b; q=vec3(a,b,0); k=vec2(L,r); col=c;
 gl_Position=vec4(p.x*2./A, p.y*2.-1.,0,1); }`, `#version 300 es
precision highp float; in vec3 q; flat in vec2 k; flat in vec4 col; uniform float soft; out vec4 o;
void main(){ float x=q.x-clamp(q.x,0.,k.x); float d=length(vec2(x,q.y))/k.y; if(d>1.) discard;
 float f=soft>.5? exp(-d*d*3.5)*(1.-d*d) : pow(1.-d*d,1.6)*mix(.55,1.,clamp(q.x/max(k.x,1e-6),0.,1.));
 o=soft>.5? vec4(col.rgb*col.a*f,col.a*f) : vec4(col.rgb*f,1); }`);
    this.pFade = this.prog(VS, FS + `uniform sampler2D t; uniform float d; void main(){ vec3 c=texture(t,uv).rgb*d-.0006; o=vec4(max(c,0.),1); }`);
    this.pDown = this.prog(VS, FS + `uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture(t,uv).rgb*4.;
 for(int i=0;i<4;i++) c+=texture(t,uv+p*(vec2(i&1,i>>1)*2.-1.)).rgb; o=vec4(c/8.,1); }`);
    this.pUp = this.prog(VS, FS + `uniform sampler2D t; uniform vec2 p; uniform float g; void main(){ vec3 c=vec3(0);
 for(int i=0;i<4;i++){ vec2 s=vec2(i&1,i>>1)*2.-1.; c+=texture(t,uv+p*s*.5).rgb*2.; }
 c+=texture(t,uv+p*vec2(1,0)).rgb+texture(t,uv-p*vec2(1,0)).rgb+texture(t,uv+p*vec2(0,1)).rgb+texture(t,uv-p*vec2(0,1)).rgb; o=vec4(c/12.*g,1); }`);
    const LIB = `
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
uniform vec4 L[6]; uniform vec3 LC[6];
vec3 lit(vec2 p,float w){ vec3 s=vec3(0); for(int i=0;i<6;i++){ vec2 d=p-L[i].xy; s+=LC[i]/(w+dot(d,d)*7.); } return s; }`;
    this.pScene = this.prog(VS, FS + LIB + `
uniform sampler2D trail,bloom,city,glow,smoke; uniform float A,T;
void main(){ vec2 p=vec2((uv.x-.5)*A,uv.y);
 vec3 c=mix(vec3(.030,.066,.072),vec3(.0035,.0085,.014),pow(uv.y,.5));
 c+=vec3(.060,.034,.016)*exp(-uv.y*5.5);
 vec2 g=p*62.; vec2 id=floor(g); float s=h2(id); vec2 o2=vec2(h2(id+7.),h2(id+13.))*.7+.15;
 if(s>.93){ float d=length(fract(g)-o2); c+=vec3(.75,.88,1.)*smoothstep(.085,.0,d)*(s-.93)*9.*smoothstep(.15,.6,uv.y)*(.75+.25*sin(T*2.+s*900.)); }
 mat2 M=mat2(.8,.6,-.6,.8); vec2 k=M*(p*vec2(1.5,3.4))+vec2(T*.01,0); float cl=0.,am=.5; for(int i=0;i<5;i++){ cl+=am*vn(k); k=M*k*2.07+vec2(T*.006,3.7); am*=.5; } cl=smoothstep(.42,.85,cl);
 vec3 F=lit(p,.35);
 c+=cl*(vec3(.007,.011,.013)+F*.022);
 c+=F*.008;
 vec4 sm=texture(smoke,uv); c=c*(1.-sm.a)+sm.rgb;
 vec3 tr=texture(trail,uv).rgb, bl=texture(bloom,uv).rgb;
 c+=tr*1.5;
 vec4 b=texture(city,uv); vec3 e=texture(glow,uv).rgb;
 vec3 wall=b.rgb*b.rgb*(vec3(.105,.112,.120)+lit(p,.12)*.34)+e*e*1.25;
 c=c*(1.-b.a)+wall; c+=e*e*(1.-b.a)*1.1;
 c+=bl*mix(1.,.42,b.a);
 o=vec4(c,1); }`);
    this.pFinal = this.prog(VS, FS + LIB + `
uniform sampler2D scene,boatC,boatG; uniform float A,T,S,snow; uniform vec2 px; uniform vec3 boat;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec4 boatAt(vec2 p){ if(p.x<0.||p.x>1.||p.y<0.||p.y>1.) return vec4(0); vec4 b=texture(boatC,p); vec3 g=texture(boatG,p).rgb;
 return vec4(b.rgb*b.rgb*(vec3(.05,.07,.08)+lit(vec2(boat.x,.05),.3)*.3)+g*g*1.3,max(b.a,g.r)); }
void main(){ vec3 c; float y=(uv.y-(1.-S))/S; float x=(uv.x-.5)*A;
 if(y>=0.) c=texture(scene,vec2(uv.x,y)).rgb;
 else { float d=-y; float z=1./(d+.012);
  vec2 w=vec2(x*z*.62,z*1.5); float amp=smoothstep(0.,.06,d);
  float n1=vn(w*vec2(1.7,2.2)+vec2(T*.35,T*.9))-.5, n2=vn(w*vec2(4.3,5.1)+vec2(-T*.6,T*1.3))-.5;
  float n=n1*.65+n2*.35; c=vec3(0); float W=0.;
  float m=d*(1.+3.2*d);
  for(int i=0;i<7;i++){ float f=(float(i)-3.)/3.; float jit=h2(gl_FragCoord.xy+float(i)*17.)-.5; float wt=1.-abs(f)*.65;
   vec2 q=vec2(uv.x+(n*.075+n2*.03+f*.004)*amp*(.25+d*2.4)/A*2., m+ (n1*.5+(f+jit*.3)*.42)*amp*(.02+d*.42));
   q.y=abs(q.y); c+=min(texture(scene,vec2(q.x,min(q.y,.985))).rgb,vec3(5.))*wt; W+=wt; }
  c/=W; float fr=mix(.80,.42,smoothstep(0.,.42,d)); c*=fr*vec3(.86,.97,1.);
  c+=vec3(.002,.007,.009); c+=lit(vec2(x,m),.5)*.010*(n+.6);
  c*=1.+n*1.0*amp;
  c*=mix(.55,1.,smoothstep(0.,.006,d)); }
 // båten
 { vec2 bs=vec2(.205,.064); vec2 q=vec2((x-boat.x)*boat.z/bs.x+.5,(y-boat.y)/bs.y); vec4 b=boatAt(q); c=c*(1.-b.a)+b.rgb*step(.01,b.a);
   if(q.y<0.&&q.y>-1.6){ float r=vn(vec2(x*60.,y*190.+T*2.))-.5; vec4 m=boatAt(vec2(q.x+r*.05,-q.y*.8+r*.13)); c=mix(c,m.rgb*.55,m.a*.62*(1.+q.y*.45)); } }
 // snö i tre djup
 for(int i=0;i<3;i++){ float k=float(i), f=11.+k*9.; vec2 p=vec2(x*S,uv.y)*f; p.y+=T*(1.05+k*.12); p.x+=sin(T*.35+k*2.+p.y*.35)*.55+T*.16; vec2 id=floor(p);
  float s=h2(id+k*31.); vec2 q=fract(p)-.5-(vec2(s,h2(id+5.))-.5)*.6; float r=(.030+.035*s); c+=snow*step(.70,s)*smoothstep(r,r*.25,length(q))*(vec3(.10,.12,.13)+lit(vec2(x,.4),.6)*.06)*(1.-k*.2); }
 vec2 v=uv-.5; c*=1.-dot(v,v)*.45;
 c=pow(aces(c*1.15),vec3(1./2.2)); c+=(h2(gl_FragCoord.xy+fract(T)*91.)-.5)/160.; o=vec4(c,1); }`);
    this.vaoEmpty = gl.createVertexArray();
    this.vao = gl.createVertexArray(); this.buf = gl.createBuffer();
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    [[0, 4, 0], [1, 1, 16], [2, 4, 20]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, o); gl.vertexAttribDivisor(l, 1); });
    const b = drawBoat(); this.boatC = this.image(b.color); this.boatG = this.image(b.glow);
    this.L = new Float32Array(24); this.LC = new Float32Array(18);
    this.resize();
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  tex() { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  image(c) { const gl = this.gl, t = this.tex(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); return t; }
  target(w, h) {
    const gl = this.gl, t = this.tex(); w = Math.max(1, w | 0); h = Math.max(1, h | 0);
    this.hdr ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h };
  }
  resize() {
    const gl = this.gl, dpr = Math.min(devicePixelRatio || 1, 2) * this.scale;
    const W = Math.max(2, Math.round(innerWidth * dpr)), H = Math.max(2, Math.round(innerHeight * dpr)), h = Math.round(H * SKY);
    if (this.W === W && this.H === H) return;
    for (const o of [this.a, this.b, this.scene, this.smoke, ...(this.mips || [])]) if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); }
    for (const t of [this.cityC, this.cityG]) if (t) gl.deleteTexture(t);
    this.canvas.width = this.W = W; this.canvas.height = this.H = H; this.h = h; this.A = W / h; this.px = 1 / h; this.dpr = dpr;
    this.a = this.target(W, h); this.b = this.target(W, h); this.scene = this.target(W, h); this.smoke = this.target(W / 5, h / 5);
    this.mips = []; for (let i = 1; i <= 6; i++) this.mips.push(this.target(W >> i, h >> i));
    const c = drawCity(W, h); this.cityC = this.image(c.color); this.cityG = this.image(c.glow);
  }
  pass(pr, dst, tex, set) {
    const gl = this.gl; gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : this.W, dst ? dst.h : this.H);
    Object.keys(tex).forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(pr.u[n], i); });
    if (pr.u.L) { gl.uniform4fv(pr.u.L, this.L); gl.uniform3fv(pr.u.LC, this.LC); }
    if (set) set(pr.u); gl.bindVertexArray(this.vaoEmpty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  stars(dst, from, n, soft) {
    if (!n) return; const gl = this.gl; gl.useProgram(this.pStar.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h);
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, from * 9, n * 9);
    gl.uniform1f(this.pStar.u.A, this.A); gl.uniform1f(this.pStar.u.soft, soft ? 1 : 0); gl.enable(gl.BLEND);
    if (soft) { gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else { gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
  }
  // sim.write fyller this.data och svarar med antal rökpuffar och stjärnor
  frame(sim, T, dt, boat, snow) {
    const gl = this.gl, { smoke, stars } = sim.write(this.data, this.px * this.dpr);
    this.L.fill(0); this.LC.fill(0);
    sim.lights.slice(0, 6).forEach((l, i) => { this.L[i * 4] = l.x; this.L[i * 4 + 1] = l.y; for (let k = 0; k < 3; k++) this.LC[i * 3 + k] = l.c[k] * l.i; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.smoke.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.stars(this.smoke, 0, smoke, true);
    [this.a, this.b] = [this.b, this.a];
    this.pass(this.pFade, this.a, { t: this.b.t }, u => gl.uniform1f(u.d, Math.exp(-dt * 4.6)));
    this.stars(this.a, smoke, stars, false);
    let src = this.a; for (const m of this.mips) { this.pass(this.pDown, m, { t: src.t }, u => gl.uniform2f(u.p, 1 / src.w, 1 / src.h)); src = m; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = 5; i > 0; i--) { const s = this.mips[i]; this.pass(this.pUp, this.mips[i - 1], { t: s.t }, u => { gl.uniform2f(u.p, 1 / s.w, 1 / s.h); gl.uniform1f(u.g, 1.05); }); }
    gl.disable(gl.BLEND);
    this.pass(this.pScene, this.scene, { trail: this.a.t, bloom: this.mips[0].t, city: this.cityC, glow: this.cityG, smoke: this.smoke.t }, u => { gl.uniform1f(u.A, this.A); gl.uniform1f(u.T, T); });
    this.pass(this.pFinal, null, { scene: this.scene.t, boatC: this.boatC, boatG: this.boatG }, u => { gl.uniform1f(u.A, this.A); gl.uniform1f(u.T, T % 3600); gl.uniform1f(u.S, SKY); gl.uniform1f(u.snow, snow); gl.uniform3f(u.boat, boat.x, boat.y, boat.d); });
  }
}
