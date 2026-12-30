// Kohaku hero, flat fallback: the koi photo bent along the swimming spine (swim.js) as one textured strip in
// plain WebGL. koi3d.js uses this only when the 3D koi cannot be shown (no WebGL2 / model failed to load).
import { N, createSwimmer } from './swim.js';

const SRC = './koi.webp';   // 1319×707, alpha, cut tight to the koi

export async function start2d(canvas, ready) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  const img = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.crossOrigin = 'anonymous'; i.src = SRC; });
  if (!gl || !img) return ready();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `attribute vec2 p; attribute vec2 uv; uniform vec2 res; varying vec2 v;
    void main() { v = uv; vec2 c = p / res * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); }`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision mediump float; uniform sampler2D t; varying vec2 v;
    void main() { gl_FragColor = texture2D(t, v); }`));
  gl.linkProgram(prog); gl.useProgram(prog);

  // resample to 2048×1024 so mipmaps can be built (fine fin rays alias without them)
  const pot = document.createElement('canvas'); pot.width = 2048; pot.height = 1024;
  const pc = pot.getContext('2d'); pc.imageSmoothingQuality = 'high'; pc.drawImage(img, 0, 0, 2048, 1024);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pot);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const data = new Float32Array((N + 1) * 8);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const aP = gl.getAttribLocation(prog, 'p'), aUV = gl.getAttribLocation(prog, 'uv');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aUV);
  gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 16, 8);
  const uRes = gl.getUniformLocation(prog, 'res');

  const koi = createSwimmer();
  let W = 0, H = 0, half = 0;
  const resize = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    half = (koi.resize(W, H) * img.height) / img.width / 2;
  };
  resize(); addEventListener('resize', resize);

  const draw = () => {
    const sp = koi.spine();
    for (let i = 0; i <= N; i++) {
      const { x, y, a } = sp[i], nx = -Math.sin(a), ny = Math.cos(a), s = i / N;
      data.set([x + nx * half, y + ny * half, s, 0, x - nx * half, y - ny * half, s, 1], i * 8);
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, W, H);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
  };
  for (let k = 0; k < 90; k++) koi.step(1 / 60, -Infinity);
  draw(); ready();
  if (reduced) return;
  let prev = performance.now();
  const frame = (now) => { koi.step(Math.min(0.05, (now - prev) / 1000), now); prev = now; draw(); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
