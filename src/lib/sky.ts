/**
 * Atmospheric sky: one full-screen WebGL quad (Canvas 2D fallback).
 * Renders at reduced resolution — a sky has no hard edges, so nobody can tell.
 */

const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FS = `precision mediump float;
uniform vec2 u_res;uniform vec2 u_sun;uniform float u_alt;uniform float u_time;uniform float u_cloud;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/u_res;float aspect=u_res.x/max(u_res.y,1.);float y=clamp(uv.y,0.,1.);
  float nightT=smoothstep(.03,-.15,u_alt);float twiT=exp(-pow((u_alt-.015)/.13,2.));float noonT=smoothstep(.10,.72,u_alt);
  vec3 zN=vec3(.039,.055,.102),hN=vec3(.13,.11,.15);
  vec3 zT=vec3(.165,.16,.275),hT=vec3(.86,.46,.27);
  vec3 zD=vec3(.12,.33,.58),hD=vec3(.86,.89,.9);
  vec3 zM=vec3(.2,.35,.53),hM=vec3(.93,.75,.57);
  vec3 zen=mix(zM,zD,noonT);vec3 hor=mix(hM,hD,noonT);
  zen=mix(zen,zT,twiT*.88);hor=mix(hor,hT,twiT*.94);
  zen=mix(zen,zN,nightT);hor=mix(hor,hN,nightT);
  vec3 col=mix(hor,zen,pow(y,mix(.56,.72,noonT)));
  col+=vec3(.26,.12,.04)*exp(-pow((y-.14)/.13,2.))*twiT;
  vec2 d=(uv-u_sun)*vec2(aspect,1.);float dist=length(d);
  float above=smoothstep(-.08,.04,u_alt);
  vec3 tint=mix(vec3(1.,.58,.26),vec3(1.,.96,.86),noonT);
  float veil=1.-u_cloud*.55;
  col+=tint*(exp(-dist*2.5)*mix(.5,.22,noonT)+exp(-dist*11.5)*.6)*above*veil;
  col+=vec3(1.,.98,.92)*smoothstep(.036,.018,dist)*smoothstep(-.02,.03,u_alt)*.95*veil;
  col+=vec3(.16,.095,.045)*exp(-pow(y/.18,2.))*nightT;
  if(nightT>.08&&y>.22){vec2 g=floor(gl_FragCoord.xy/2.);float s=hash(g);
    if(s>.9955){float tw=.62+.38*sin(u_time*1.6+s*900.);col+=vec3(.94,.96,1.)*tw*mix(.45,.98,fract(s*173.))*nightT*smoothstep(.2,.48,y);}}
  // Real cloud cover (Open-Meteo): perspective sheet, thicker toward the horizon, lit by the sun.
  if(u_cloud>.02){
    float py=1./(y+.22);
    vec2 cp=vec2((uv.x-.5)*aspect*py*1.25+u_time*.006,py*1.7+u_time*.0012);
    float n=fbm(cp);
    float thr=mix(.74,.30,u_cloud);
    float dens=smoothstep(thr,thr+.2,n)*smoothstep(.05,.3,y)*mix(.85,1.,u_cloud);
    float lit=clamp(1.-dist*1.1,0.,1.);
    vec3 cDay=mix(vec3(.97,.97,.96),vec3(.66,.7,.76),smoothstep(.45,.95,n))+vec3(.06,.05,.03)*lit;
    vec3 cTwi=mix(vec3(1.,.68,.46),vec3(.44,.32,.38),smoothstep(.4,.95,n));
    vec3 cNight=vec3(.075,.085,.115)+vec3(.035,.03,.02)*(1.-y);
    vec3 cc=mix(cDay,cTwi,twiT);cc=mix(cc,cNight,nightT);
    col=mix(col,cc,dens*.9);
    col=mix(col,vec3(dot(col,vec3(.3,.4,.3))),u_cloud*.28*(1.-nightT));
  }
  col+=(hash(gl_FragCoord.xy+fract(u_time*.01))-.5)*.012;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

export class Sky {
  private gl: WebGLRenderingContext | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  constructor(private canvas: HTMLCanvasElement, private scale = 0.5) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (gl && this.initGL(gl)) this.gl = gl;
    else this.ctx = canvas.getContext('2d');
  }

  private initGL(gl: WebGLRenderingContext) {
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return false;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['u_res', 'u_sun', 'u_alt', 'u_time', 'u_cloud']) this.u[n] = gl.getUniformLocation(prog, n);
    return true;
  }

  private resize() {
    const w = Math.max(1, Math.round(this.canvas.clientWidth * this.scale));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * this.scale));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    return [w, h];
  }

  /** sunX/sunY in 0..1 (y up), altDeg in degrees, time in seconds (stars, cloud drift), cloud 0..1. */
  draw(sunX: number, sunY: number, altDeg: number, time: number, cloud = 0) {
    const [w, h] = this.resize();
    const alt = altDeg * Math.PI / 180;
    if (this.gl) {
      const gl = this.gl;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(this.u.u_res, w, h);
      gl.uniform2f(this.u.u_sun, sunX, sunY);
      gl.uniform1f(this.u.u_alt, alt);
      gl.uniform1f(this.u.u_time, time % 4000);
      gl.uniform1f(this.u.u_cloud, cloud);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }
    const c = this.ctx; if (!c) return;
    const g = c.createLinearGradient(0, 0, 0, h);
    const [a, b, d] = altDeg < -5 ? ['#0B0E1A', '#1A1B29', '#2b2228'] : altDeg < 9 ? ['#282742', '#924D43', '#EAA166'] : ['#2A5B8D', '#7EA4BE', '#E2DDD1'];
    g.addColorStop(0, a); g.addColorStop(0.7, b); g.addColorStop(1, d);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (cloud > 0.3) { c.fillStyle = `rgba(150,155,165,${(cloud - 0.3) * 0.5})`; c.fillRect(0, 0, w, h); }
    if (altDeg > -4) {
      const sx = sunX * w, sy = (1 - sunY) * h;
      const r = c.createRadialGradient(sx, sy, 2, sx, sy, w * 0.24);
      r.addColorStop(0, 'rgba(255,250,232,.95)'); r.addColorStop(0.2, 'rgba(255,212,140,.4)'); r.addColorStop(1, 'rgba(255,190,120,0)');
      c.fillStyle = r; c.fillRect(0, 0, w, h);
    }
  }
}
