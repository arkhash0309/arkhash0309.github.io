/**
 * Draws one set of points with WebGL and morphs it between formations.
 * Positions are CSS pixels inside the canvas; every point keeps its identity
 * (one paper from the corpus) through every formation.
 */

export type Frame = { x: number; y: number; w: number; h: number };

/** Colour slots: 0 neutral, 1 blue, 2 amber, 3 magenta. */
export type Formation = {
  /** x, y, size, alpha per point */
  a: Float32Array;
  /** colour slot per point */
  c: Float32Array;
  /** 0 = still, -1 = streams across the frame, 0..1 = streams up to a gate at that fraction */
  f: Float32Array;
  frame: Frame;
};

type RGB = [number, number, number];
export type FieldTheme = { colors: [RGB, RGB, RGB, RGB]; glow: number };

const DURATION = 1500;

const VERT = `
attribute vec4 aA; attribute vec4 aB; attribute vec2 aC; attribute vec2 aF;
attribute float aSeed; attribute float aHi;
uniform vec2 uRes; uniform float uDpr, uMix, uTime, uSearch, uDrift; uniform mediump float uGlow;
uniform vec4 uFrA, uFrB; uniform vec3 uCol[4];
varying vec3 vCol; varying float vAlpha;

vec3 place(vec4 a, float f, vec4 fr) {
  if (f == 0.0) return vec3(a.xy, a.w);
  float sp = uTime * 0.045 * (0.75 + 0.5 * aSeed);
  float s0 = fract(aSeed * 71.7);
  float u; float al = a.w;
  if (f < 0.0) {
    u = fract(s0 + sp);
    al *= smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.95, 1.0, u));
  } else {
    float ph = fract(s0 + sp / f);
    u = min(ph * 1.35, 1.0) * f;
    al *= smoothstep(0.0, 0.05, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
  }
  float amp = mix(1.0, 0.42, smoothstep(0.0, 0.26, u));
  float cy = fr.y + fr.w * 0.5; // fr is (x, y, width=z, height=w)
  return vec3(fr.x + u * fr.z, cy + (a.y - cy) * amp, al);
}
vec3 slot(float i) {
  if (i < 0.5) return uCol[0];
  if (i < 1.5) return uCol[1];
  if (i < 2.5) return uCol[2];
  return uCol[3];
}
void main() {
  float t = clamp(uMix * 1.55 - aSeed * 0.55, 0.0, 1.0);
  t = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  vec3 p = place(aA, aF.x, uFrA), q = place(aB, aF.y, uFrB);
  vec3 m = mix(p, q, t);
  vec2 d = q.xy - p.xy;
  m.xy += vec2(-d.y, d.x) * sin(t * 3.14159) * 0.13 * (aSeed - 0.5);
  m.xy += uDrift * vec2(sin(uTime * 0.7 + aSeed * 40.0), cos(uTime * 0.6 + aSeed * 57.0));
  float size = mix(aA.z, aB.z, t);
  vAlpha = m.z;
  vCol = mix(slot(aC.x), slot(aC.y), t);
  if (uSearch > 0.0) {
    vAlpha = mix(vAlpha, aHi > 0.5 ? 1.0 : vAlpha * 0.22, uSearch);
    size *= mix(1.0, aHi > 0.5 ? 2.1 : 0.9, uSearch);
    vCol = mix(vCol, aHi > 0.5 ? uCol[2] : uCol[0], uSearch);
  }
  vec2 clip = m.xy / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = size * uDpr * uGlow;
}`;

const FRAG = `
precision mediump float;
varying vec3 vCol; varying float vAlpha; uniform mediump float uGlow;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float r = 1.0 / uGlow;
  float core = 1.0 - smoothstep(r * 0.72, r * 1.08, d);
  float halo = uGlow > 1.01 ? pow(max(0.0, 1.0 - d), 2.0) * 0.26 : 0.0;
  float al = max(core, halo) * vAlpha;
  if (al < 0.004) discard;
  gl_FragColor = vec4(vCol * al, al);
}`;

export class PointField {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private bufs: Record<string, WebGLBuffer> = {};
  private locs: Record<string, WebGLUniformLocation | null> = {};
  private from: Formation | null = null;
  private to: Formation | null = null;
  private seed: Float32Array;
  private start = 0;
  private mix = 1;
  private search = 0;
  private searchTarget = 0;
  private raf = 0;
  private last = 0;
  private visible = true;
  private dirty = true;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private t0 = performance.now();
  drift = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    readonly n: number,
    private theme: FieldTheme,
    private still: boolean
  ) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.prog = this.link();
    this.seed = new Float32Array(n);
    for (let i = 0; i < n; i++) this.seed[i] = ((i * 0.61803398875) % 1 + 1) % 1;
    gl.useProgram(this.prog);
    this.attrib('aSeed', this.seed, 1);
    this.attrib('aHi', new Float32Array(n), 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private link() {
    const { gl } = this;
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'Shader failed to link');
    return p;
  }

  private attrib(name: string, data: Float32Array, size: number) {
    const { gl } = this;
    const buf = (this.bufs[name] ??= gl.createBuffer()!);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }

  private u(name: string) {
    return (this.locs[name] ??= this.gl.getUniformLocation(this.prog, name));
  }

  resize(w: number, h: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  setTheme(theme: FieldTheme) {
    this.theme = theme;
    this.kick();
  }

  setHighlight(ids: number[] | null) {
    if (ids) {
      const hi = new Float32Array(this.n);
      for (const i of ids) hi[i] = 1;
      this.gl.useProgram(this.prog);
      this.attrib('aHi', hi, 1);
    }
    this.searchTarget = ids ? 1 : 0;
    if (this.still) this.search = this.searchTarget;
    this.kick();
  }

  /** Move to a formation. `animate: false` snaps (first paint, resize, reduced motion). */
  go(next: Formation, animate: boolean) {
    const jump = !animate || this.still || !this.to;
    this.from = jump ? next : this.mix >= 1 ? this.to : this.snapshot();
    this.to = next;
    this.mix = jump ? 1 : 0;
    this.start = performance.now();
    const n = this.n;
    const c = new Float32Array(n * 2);
    const f = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      c[i * 2] = this.from!.c[i];
      c[i * 2 + 1] = next.c[i];
      f[i * 2] = this.from!.f[i];
      f[i * 2 + 1] = next.f[i];
    }
    this.gl.useProgram(this.prog);
    this.attrib('aA', this.from!.a, 4);
    this.attrib('aB', next.a, 4);
    this.attrib('aC', c, 2);
    this.attrib('aF', f, 2);
    this.kick();
  }

  /** Freeze an interrupted morph so the next one starts from what is on screen. */
  private snapshot(): Formation {
    const { from, to, n } = this;
    const a = new Float32Array(n * 4);
    const c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let t = Math.min(1, Math.max(0, this.mix * 1.55 - this.seed[i] * 0.55));
      t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      for (let k = 0; k < 4; k++) a[i * 4 + k] = from!.a[i * 4 + k] * (1 - t) + to!.a[i * 4 + k] * t;
      c[i] = t < 0.5 ? from!.c[i] : to!.c[i];
    }
    return { a, c, f: new Float32Array(n), frame: to!.frame };
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.kick();
  }

  private flowing() {
    return !!this.to && (this.to.f[0] !== 0 || (this.mix < 1 && !!this.from && this.from.f[0] !== 0));
  }

  /** `dirty` marks a change that must be drawn on the next frame. */
  private kick(dirty = true) {
    if (dirty) this.dirty = true;
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.visible || !this.to || !this.w) return;
    // Ambient movement is slow, so about 30 frames a second is plenty and saves battery.
    if (this.mix >= 1 && this.search === this.searchTarget && !this.dirty && now - this.last < 30) return this.kick(false);
    this.last = now;
    this.dirty = false;
    if (this.mix < 1) this.mix = Math.min(1, (now - this.start) / DURATION);
    if (this.search !== this.searchTarget) {
      const d = this.searchTarget - this.search;
      this.search = Math.abs(d) < 0.02 ? this.searchTarget : this.search + d * 0.14;
    }
    this.draw(now);
    const busy = this.mix < 1 || this.search !== this.searchTarget;
    if (busy || (!this.still && (this.drift > 0 || this.flowing()))) this.kick(false);
  };

  private draw(now: number) {
    const { gl, theme } = this;
    gl.useProgram(this.prog);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.u('uRes'), this.w, this.h);
    gl.uniform1f(this.u('uDpr'), this.dpr);
    gl.uniform1f(this.u('uMix'), this.mix);
    gl.uniform1f(this.u('uTime'), this.still ? 8 : 8 + (now - this.t0) / 1000);
    gl.uniform1f(this.u('uGlow'), theme.glow);
    gl.uniform1f(this.u('uSearch'), this.search);
    gl.uniform1f(this.u('uDrift'), this.still ? 0 : this.drift);
    const fa = this.from!.frame;
    const fb = this.to!.frame;
    gl.uniform4f(this.u('uFrA'), fa.x, fa.y, fa.w, fa.h);
    gl.uniform4f(this.u('uFrB'), fb.x, fb.y, fb.w, fb.h);
    gl.uniform3fv(this.u('uCol[0]'), theme.colors.flat());
    gl.drawArrays(gl.POINTS, 0, this.n);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    Object.values(this.bufs).forEach((b) => this.gl.deleteBuffer(b));
    this.gl.deleteProgram(this.prog);
  }
}
