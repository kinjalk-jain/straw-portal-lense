import fragmentSource from './portal.frag.glsl?raw';
import { FILTERS } from '../filters.js';
import { drawTag, loadTagFont, TAG_TOP } from './tag.js';

export const STORY = { width: 1080, height: 1920 };
const STRAWS_ACROSS = 62; // about 3,000 straws, like the real bundle
const VERTEX = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const UNIFORMS = ['src', 'tagT', 'res', 'fit', 'fo', 'C', 'mir', 'tpp', 'R', 'S', 'tagY', 'on', 'np', 'pal'];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// Soft out-of-focus lights shown behind the portal until the camera opens.
function idleScene() {
  const canvas = document.createElement('canvas');
  canvas.width = 270;
  canvas.height = 480;
  const c = canvas.getContext('2d');
  c.fillStyle = '#121014';
  c.fillRect(0, 0, 270, 480);
  for (const [x, y, r, colour] of [[70, 110, 150, '#8a4a2c'], [210, 150, 140, '#c98a52'], [140, 230, 120, '#e0b98a'], [230, 290, 130, '#3d5a73'], [40, 300, 140, '#4a2a3c']]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, `${colour}00`);
    c.fillStyle = g;
    c.fillRect(0, 0, 270, 480);
  }
  return canvas;
}

export class PortalRenderer {
  constructor(canvas, video) {
    this.canvas = canvas;
    this.video = video;
    this.idle = idleScene();
    this.live = false;
    this.paused = false;
    this.maxWidth = STORY.width;
    this.view = { x: 540, y: 790, r: 375, filter: 1, mirror: false };
    this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    this.supported = Boolean(this.gl);
    if (!this.supported) return;
    this.setup();
    canvas.addEventListener('webglcontextlost', this.onLost);
    canvas.addEventListener('webglcontextrestored', this.onRestored);
  }

  onLost = (e) => {
    e.preventDefault();
    this.lost = true;
  };

  onRestored = () => {
    this.lost = false;
    this.setup();
    this.idleDrawn = '';
  };

  setup() {
    const { gl } = this;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    gl.useProgram(program);
    this.u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]));

    const texture = (unit, minFilter) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
    };
    texture(1, gl.LINEAR);
    texture(0, gl.LINEAR_MIPMAP_LINEAR);
    gl.uniform1i(this.u.src, 0);
    gl.uniform1i(this.u.tagT, 1);
    this.uploadTag();
    loadTagFont().then(() => this.uploadTag(), () => {});
  }

  uploadTag() {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawTag());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0);
  }

  // Draws one frame. Returns false when there is no picture to draw yet.
  draw(override = {}) {
    const { gl, u, video, live } = this;
    if (this.lost || (live && video.readyState < 2)) return false;
    const v = { ...this.view, ...override };
    const source = live ? video : this.idle;
    const sw = live ? video.videoWidth : source.width;
    const sh = live ? video.videoHeight : source.height;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);

    // Crop the source to fill a 9:16 frame.
    const aspect = sw / sh;
    const fx = Math.min(1, 9 / 16 / aspect);
    const fy = Math.min(1, aspect / (9 / 16));
    const colours = FILTERS[v.filter].colours;
    const palette = new Float32Array(24);
    (colours ?? ['#ffffff']).forEach((hex, i) => palette.set(rgb(hex), i * 3));

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u.res, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u.fit, fx, fy);
    gl.uniform2f(u.fo, (1 - fx) / 2, (1 - fy) / 2);
    gl.uniform2f(u.C, v.x, v.y);
    gl.uniform1f(u.mir, live && v.mirror ? 1 : 0);
    gl.uniform1f(u.tpp, (sw * fx) / STORY.width);
    gl.uniform1f(u.R, v.r);
    gl.uniform1f(u.S, v.straw ?? (v.r * 2) / STRAWS_ACROSS);
    gl.uniform1f(u.on, colours ? (v.closeUp ? 2 : 1) : 0);
    gl.uniform1f(u.tagY, live ? TAG_TOP : -1);
    gl.uniform1i(u.np, colours ? colours.length : 1);
    gl.uniform3fv(u.pal, palette);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  fit() {
    const css = this.canvas.clientWidth || 360;
    const width = Math.min(this.maxWidth, Math.round(css * (window.devicePixelRatio || 1)));
    if (this.canvas.width === width) return;
    this.canvas.width = width;
    this.canvas.height = Math.round((width * 16) / 9);
    this.idleDrawn = '';
  }

  start() {
    let last = 0;
    let slow = 0;
    const frame = (t) => {
      this.raf = requestAnimationFrame(frame);
      if (document.hidden || this.paused) return;
      this.fit();
      if (this.live) {
        this.draw();
        // Slower phones get a lighter preview. Saved pictures stay full size.
        const dt = t - last;
        if (dt < 400) slow = dt > 48 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 40 && this.maxWidth > 640) {
          this.maxWidth = this.maxWidth > 720 ? 720 : 640;
          slow = 0;
        }
        this.idleDrawn = '';
      } else {
        const key = JSON.stringify(this.view);
        if (key !== this.idleDrawn && this.draw()) this.idleDrawn = key;
      }
      last = t;
    };
    this.raf = requestAnimationFrame(frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
  }

  // Close-ups of the real effect, one per filter, for the filter reel.
  thumbnails() {
    this.canvas.width = 270;
    this.canvas.height = 480;
    const out = document.createElement('canvas');
    out.width = out.height = 150;
    const c = out.getContext('2d');
    return FILTERS.map(({ colours }, filter) => {
      if (!colours) return null;
      this.draw({ filter, x: 540, y: 960, r: 900, straw: 96, closeUp: true });
      c.drawImage(this.canvas, 60, 165, 150, 150, 0, 0, 150, 150);
      return out.toDataURL('image/jpeg', 0.88);
    });
  }

  // Draws at 2160 x 3840, then scales to Instagram's native 1080 x 1920 for clean straw edges.
  async capture(name) {
    const { canvas } = this;
    canvas.width = STORY.width * 2;
    canvas.height = STORY.height * 2;
    const ok = this.draw();
    const out = document.createElement('canvas');
    out.width = STORY.width;
    out.height = STORY.height;
    const c = out.getContext('2d');
    c.imageSmoothingQuality = 'high';
    if (ok) c.drawImage(canvas, 0, 0, STORY.width, STORY.height);
    this.fit();
    this.draw();
    if (!ok) throw new Error('No camera picture yet');
    const file = (type, ext, quality) =>
      new Promise((resolve, reject) =>
        out.toBlob((b) => (b ? resolve(new File([b], `${name}.${ext}`, { type })) : reject(new Error('Encoding failed'))), type, quality),
      );
    const [png, jpg] = await Promise.all([file('image/png', 'png'), file('image/jpeg', 'jpg', 0.96)]);
    return { png, jpg };
  }
}
