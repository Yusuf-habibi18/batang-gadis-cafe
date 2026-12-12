/**
 * Uap panas di atas hidangan: shader WebGL kecil tanpa pustaka. Digambar di kanvas beresolusi
 * rendah (uap memang lembut) dan berhenti saat tidak terlihat.
 * - Presisi harus `highp`: di GPU HP `mediump` hanya 16 bit, pola acaknya menjadi nol dan uapnya hilang.
 * - Tanpa WebGL/highp: uap digambar sederhana dengan kanvas 2D.
 * - "Kurangi gerakan": satu gambar diam, tidak bergerak.
 */
import { tenang } from './gulir.ts';

type Sumber = [x: number, y: number, lebar: number, tinggi: number];
type Gambar = (detik: number) => void;

const VERT = 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;varying vec2 u;uniform float t;uniform float r;uniform vec4 s[3];
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}
void main(){float a=0.;vec2 p=vec2(u.x*r,u.y);
for(int i=0;i<3;i++){vec4 q=s[i];float y=(p.y-q.y)/q.w;float k=float(i)*9.;
float w=(b(vec2(p.x*2.2+k,p.y*1.7-t*.16))-.47)*.42*max(y,0.);
float x=(p.x-q.x*r+w)/(q.z*(.55+y*.75));
float m=exp(-x*x*2.4)*smoothstep(0.,.16,y)*(1.-smoothstep(.35,1.,y));
float d=b(vec2(p.x*5.+w*9.+k,p.y*3.1-t*.42));
a+=m*smoothstep(.33,.68,d);}
a=min(a*1.2,.68);gl_FragColor=vec4(vec3(1.,.965,.91)*a,a);}`;

function denganWebGL(cv: HTMLCanvasElement, sumber: Sumber[]): Gambar | null {
  // preserveDrawingBuffer: gambar diam ("kurangi gerakan") tetap ada setelah dipajang
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: tenang.matches });
  if (!gl) return null;
  if (!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) return null;
  const pr = gl.createProgram()!;
  for (const [jenis, isi] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(jenis)!;
    gl.shaderSource(sh, isi);
    gl.compileShader(sh);
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const tiga = [...sumber, [9, 9, 0.1, 0.1], [9, 9, 0.1, 0.1]].slice(0, 3);
  gl.uniform4fv(gl.getUniformLocation(pr, 's'), new Float32Array(tiga.flat()));
  const uT = gl.getUniformLocation(pr, 't');
  const uR = gl.getUniformLocation(pr, 'r');
  return (detik) => {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(uR, cv.width / cv.height);
    gl.uniform1f(uT, detik);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Cadangan: gumpalan lembut yang naik, melebar, lalu memudar. */
function denganKanvas2D(cv: HTMLCanvasElement, sumber: Sumber[]): Gambar | null {
  const c = cv.getContext('2d');
  if (!c) return null;
  const N = 9;
  return (detik) => {
    const { width: W, height: H } = cv;
    c.clearRect(0, 0, W, H);
    for (const [k, [x, y, l, t]] of sumber.entries())
      for (let i = 0; i < N; i++) {
        const f = (detik * 0.13 + i / N + k * 0.37) % 1;
        const px = (x + Math.sin(f * 5 + i * 2.1 + k) * 0.04 * (0.4 + f)) * W;
        const py = (1 - y - f * t * 0.85) * H;
        const r = l * H * (0.35 + f * 0.75);
        const g = c.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, `rgb(255 246 232 / ${(Math.sin(f * Math.PI) * 0.2).toFixed(3)})`);
        g.addColorStop(1, 'rgb(255 246 232 / 0)');
        c.fillStyle = g;
        c.fillRect(px - r, py - r, r * 2, r * 2);
      }
  };
}

/** data-uap = "x,y,lebar,tinggi; ..." dalam pecahan kanvas (y dari bawah). */
export function pasangUap(awal: HTMLCanvasElement) {
  const sumber = awal.dataset.uap!.split(';').map((x) => x.split(',').map(Number) as Sumber);
  let cv = awal;
  let gambar = denganWebGL(cv, sumber);
  if (!gambar) {
    // Kanvas yang sudah pernah diminta WebGL tidak bisa dipakai 2D, jadi diganti salinannya
    cv = awal.cloneNode() as HTMLCanvasElement;
    awal.replaceWith(cv);
    gambar = denganKanvas2D(cv, sumber);
    if (!gambar) return;
  }

  let raf = 0;
  let lalu = 0;
  let detik = 40;
  const putar = (t: number) => {
    raf = requestAnimationFrame(putar);
    if (t - lalu < 30) return; // ±30 gambar per detik sudah cukup untuk uap
    detik = 40 + ((t / 1000) % 600); // angka tetap kecil supaya hitungannya teliti
    lalu = t;
    gambar?.(detik);
  };
  const atur = (jalan: boolean) => {
    if (jalan && !tenang.matches) raf ||= requestAnimationFrame(putar);
    else raf = (cancelAnimationFrame(raf), 0);
  };
  new ResizeObserver(() => {
    const k = (innerWidth < 900 ? 260 : 420) / Math.max(cv.clientWidth, cv.clientHeight, 1);
    cv.width = Math.round(cv.clientWidth * k) || 1;
    cv.height = Math.round(cv.clientHeight * k) || 1;
    gambar?.(detik);
  }).observe(cv);
  let terlihat = true;
  new IntersectionObserver(([e]) => atur((terlihat = e.isIntersecting))).observe(cv);

  // HP sering membuang WebGL saat pindah aplikasi; pasang lagi ketika kembali
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    gambar = null;
  });
  cv.addEventListener('webglcontextrestored', () => {
    gambar = denganWebGL(cv, sumber);
    gambar?.(detik);
    atur(terlihat);
  });
  cv.classList.add('is-hidup');
}
