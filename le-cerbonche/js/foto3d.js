/* Foto 3D: ogni fotografia viene "stesa" su una geometria con la profondità vera della scena
   (pavimento, pareti, cielo, alberi) e poi ripresa da una telecamera che si muove davvero.
   WebGL2 puro, nessuna libreria. */
(function () {
  'use strict';

  const VS = `#version 300 es
  in vec2 uv; in float iz;
  uniform vec2 uCover; uniform vec2 uShift; uniform vec3 uCam; uniform float uAsp, uF, uZoom; uniform vec2 uRot; uniform vec3 uPlace;
  out vec2 vUv; out float vIz;
  void main() {
    float z = 1. / max(iz, .012);
    vec3 p = vec3((uv.x - .5) * uAsp / uF, (.5 - uv.y) / uF, 1.) * z - uCam;
    float cy = cos(uRot.x), sy = sin(uRot.x), cp = cos(uRot.y), sp = sin(uRot.y);
    p = vec3(cy * p.x - sy * p.z, p.y, sy * p.x + cy * p.z);
    p = vec3(p.x, cp * p.y - sp * p.z, sp * p.y + cp * p.z);
    vec2 c = vec2(p.x, p.y) * uF * 2. * uZoom / uCover;
    c -= uShift * p.z;
    c = c * uPlace.z + uPlace.xy * p.z;
    vUv = uv; vIz = iz;
    gl_Position = vec4(c, (p.z * 1.0004 - .05), p.z);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec2 vUv; in float vIz; out vec4 o;
  uniform sampler2D uTex, uMask; uniform float uPortal, uAlpha, uDiss, uFlood, uExp; uniform vec3 uPaper; uniform vec2 uSun; uniform float uAsp;
  void main() {
    vec3 c = texture(uTex, vUv).rgb;
    float l = dot(c, vec3(.3, .59, .11));
    float a = uAlpha;
    if (uPortal > 0.) a *= 1. - uPortal * texture(uMask, vUv).r;
    if (uDiss > 0.) {                                   // si scioglie dal vicino al lontano
      float t = clamp(vIz * 1.05 + l * .1, 0., 1.);
      a *= smoothstep(uDiss * 1.25 - .25, uDiss * 1.25, 1. - t * .999);
    }
    c *= uExp;
    if (uFlood > 0.) {                                  // la luce della finestra invade la stanza
      vec2 d = (vUv - uSun) * vec2(uAsp, 1.);
      float g = uFlood * uFlood * 2.6 * exp(-dot(d, d) * mix(7., .25, uFlood)) + uFlood * smoothstep(.55, 1., l);
      c = mix(c, uPaper, clamp(g + smoothstep(.72, 1., uFlood), 0., 1.));
    }
    o = vec4(c * a, a);
  }`;

  const inPoly = (x, y, p) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };

  /* geometrie generiche: "room" = stanza (punto di fuga e parete di fondo), "ground" = prato e orizzonte */
  function depthFn(g) {
    g = g || { room: [.5, .45, .3, .28, .7, .66] };
    if (g.fn) return g.fn;
    let base;
    if (g.room) {
      const [vx, vy, l, t, r, b] = g.room, m = g.soft || 1;
      base = (x, y) => .22 * (1 - m + m * Math.min(4, Math.max(1, (x - vx) / (r - vx), (vx - x) / (vx - l), (y - vy) / (b - vy), (vy - y) / (vy - t))));
    } else {
      const [h, near, far] = g.ground; // riga d'orizzonte, 1/z in basso, 1/z dietro
      base = (x, y) => y > h ? Math.max(far, near * (y - h) / (1 - h)) : far;
    }
    const ob = g.objects || [];
    return (x, y) => { let d = base(x, y); for (const o of ob) if (inPoly(x, y, o.p)) d = Math.max(o.over ? 0 : d, o.z); return d; };
  }

  class Foto3D {
    constructor(canvas, opt) {
      this.cv = canvas; this.opt = Object.assign({ dpr: 2, grid: [180, 120] }, opt);
      const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' });
      if (!gl) throw new Error('no webgl2');
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const p = this.p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(p, 0, 'uv'); gl.bindAttribLocation(p, 1, 'iz'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(p); this.u = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; this.u[k] = gl.getUniformLocation(p, k); }
      gl.uniform1i(this.u.uTex, 0); gl.uniform1i(this.u.uMask, 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      this.black = this.tex(null); this.paper = opt.paper || [1, 1, 1];
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; canvas.dispatchEvent(new CustomEvent('foto3d-perso')); });
      this.resize();
    }
    resize() {
      const r = this.cv.getBoundingClientRect(), d = Math.min(this.opt.dpr, window.devicePixelRatio || 1);
      const w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
      this.gl.viewport(0, 0, w, h); this.asp = w / h;
    }
    tex(img) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (img) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      } else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    static async load(src) {
      if (location.protocol === 'file:') { const n = src.split('/').pop().replace(/\W/g, '_'), F = window.FOTO = window.FOTO || {}; if (!F[n]) await new Promise((ok, no) => { const t = document.createElement('script'); t.src = 'js/foto/' + n + '.js'; t.onload = ok; t.onerror = no; document.head.append(t); }); src = F[n]; }
      const one = s => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = s; });
      return one(src).catch(() => one(src.replace(/\.avif$/, '.jpg')));
    }
    /* scena: { src, geo, f, blur, mask, leaf } */
    async scene(s) {
      const [img, mask] = await Promise.all([Foto3D.load(s.src), s.mask ? Foto3D.load(s.mask) : null]);
      const gl = this.gl, [nx, ny] = s.grid || this.opt.grid, A = img.naturalWidth / img.naturalHeight, fn = depthFn(s.geo);
      let leaf = null;
      if (mask) { const c = document.createElement('canvas'); c.width = nx + 1; c.height = ny + 1; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(mask, 0, 0, nx + 1, ny + 1); leaf = x.getImageData(0, 0, nx + 1, ny + 1).data; }
      let d = new Float32Array((nx + 1) * (ny + 1));
      for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) d[k] = fn(i / nx, j / ny, leaf ? leaf[k * 4 + 1] / 255 : 0);
      for (let b = 0; b < (s.blur == null ? 1 : s.blur); b++) {
        const e = d.slice();
        for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const k = j * (nx + 1) + i; e[k] = (d[k] * 4 + d[k - 1] + d[k + 1] + d[k - nx - 1] + d[k + nx + 1]) / 8; }
        d = e;
      }
      const v = new Float32Array(d.length * 3), ix = new Uint32Array(nx * ny * 6);
      for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { v[k * 3] = i / nx; v[k * 3 + 1] = j / ny; v[k * 3 + 2] = d[k]; }
      for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; ix.set([a, c, b, b, c, e], q); q += 6; }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
      return { vao, vb, ib, n: ix.length, tex: this.tex(img), mask: mask ? this.tex(mask) : null, A, f: s.f || .9, sun: s.sun || [.5, .5], fn };
    }
    free(sc) { const gl = this.gl; if (!sc) return; gl.deleteTexture(sc.tex); if (sc.mask) gl.deleteTexture(sc.mask); gl.deleteBuffer(sc.vb); gl.deleteBuffer(sc.ib); gl.deleteVertexArray(sc.vao); }
    clear() { const gl = this.gl; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    cover(sc) { return this.asp > sc.A ? [sc.A, sc.A / this.asp] : [this.asp, 1]; }
    shift(sc, focus, zoom) {
      const c = this.cover(sc), z = zoom || 1, mx = Math.max(0, sc.A / c[0] - 1 / z), my = Math.max(0, 1 / c[1] - 1 / z);
      return [Math.max(-mx, Math.min(mx, (focus[0] - .5) * 2 * sc.A / c[0])) * z, Math.max(-my, Math.min(my, (.5 - focus[1]) * 2 / c[1])) * z];
    }
    /* dove cade sullo schermo un punto della foto (coordinate −1…1) */
    project(sc, uv, o) {
      const z = 1 / sc.fn(uv[0], uv[1], 0), cam = o.cam || [0, 0, 0], r = o.rot || [0, 0], c = this.cover(sc), zo = o.zoom || 1, s = this.shift(sc, o.focus || [.5, .5], zo);
      let x = (uv[0] - .5) * sc.A / sc.f * z - cam[0], y = (.5 - uv[1]) / sc.f * z - cam[1], w = z - cam[2];
      [x, w] = [Math.cos(r[0]) * x - Math.sin(r[0]) * w, Math.sin(r[0]) * x + Math.cos(r[0]) * w];
      [y, w] = [Math.cos(r[1]) * y - Math.sin(r[1]) * w, Math.sin(r[1]) * y + Math.cos(r[1]) * w];
      return [x * sc.f * 2 * zo / c[0] / w - s[0], y * sc.f * 2 * zo / c[1] / w - s[1], w];
    }
    draw(sc, o) {
      const gl = this.gl, u = this.u, c = this.cover(sc), z = o.zoom || 1, s = this.shift(sc, o.focus || [.5, .5], z), cam = o.cam || [0, 0, 0], r = o.rot || [0, 0], pl = o.place || [0, 0, 1];
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u.uCover, c[0], c[1]); gl.uniform2f(u.uShift, s[0], s[1]); gl.uniform3f(u.uCam, cam[0], cam[1], cam[2]); gl.uniform1f(u.uAsp, sc.A); gl.uniform1f(u.uF, sc.f); gl.uniform1f(u.uZoom, z);
      gl.uniform2f(u.uRot, r[0], r[1]); gl.uniform3f(u.uPlace, pl[0], pl[1], pl[2]);
      gl.uniform1f(u.uPortal, sc.mask ? o.portal || 0 : 0); gl.uniform1f(u.uAlpha, o.alpha == null ? 1 : o.alpha); gl.uniform1f(u.uDiss, o.diss || 0); gl.uniform1f(u.uFlood, o.flood || 0); gl.uniform1f(u.uExp, o.exp || 1);
      gl.uniform3f(u.uPaper, this.paper[0], this.paper[1], this.paper[2]); gl.uniform2f(u.uSun, sc.sun[0], sc.sun[1]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sc.mask || this.black); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sc.tex);
      gl.bindVertexArray(sc.vao); gl.drawElements(gl.TRIANGLES, sc.n, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
    }
  }
  Foto3D.depthFn = depthFn; Foto3D.inPoly = inPoly;
  window.Foto3D = Foto3D;
})();
