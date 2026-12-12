/**
 * Uap panas di atas hidangan: shader WebGL kecil tanpa pustaka. Digambar di kanvas beresolusi
 * rendah (uap memang lembut), berhenti saat tidak terlihat, dan tidak jalan bila pengguna
 * memilih "kurangi gerakan" atau WebGL tidak ada (halaman tetap utuh tanpa uap).
 */
import { tenang } from './gulir.ts';

const VERT = 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision mediump float;varying vec2 u;uniform float t;uniform float r;uniform vec4 s[3];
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

/** data-uap = "x,y,lebar,tinggi; ..." dalam pecahan kanvas (y dari bawah). */
export function pasangUap(cv: HTMLCanvasElement) {
  if (tenang.matches) return;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const pr = gl.createProgram()!;
  for (const [jenis, isi] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(jenis)!;
    gl.shaderSource(sh, isi);
    gl.compileShader(sh);
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);

  const sumber = cv.dataset.uap!.split(';').map((x) => x.split(',').map(Number));
  while (sumber.length < 3) sumber.push([9, 9, 0.1, 0.1]);
  gl.uniform4fv(gl.getUniformLocation(pr, 's'), new Float32Array(sumber.flat()));
  const uT = gl.getUniformLocation(pr, 't');
  const uR = gl.getUniformLocation(pr, 'r');
  const ukur = () => {
    const k = (innerWidth < 900 ? 260 : 420) / Math.max(cv.clientWidth, cv.clientHeight, 1);
    cv.width = Math.round(cv.clientWidth * k) || 1;
    cv.height = Math.round(cv.clientHeight * k) || 1;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(uR, cv.width / cv.height);
  };
  new ResizeObserver(ukur).observe(cv);

  let raf = 0;
  let lalu = 0;
  const gambar = (t: number) => {
    raf = requestAnimationFrame(gambar);
    if (t - lalu < 30) return; // ±30 gambar per detik sudah cukup untuk uap
    lalu = t;
    gl.uniform1f(uT, t / 1000 + 40);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const atur = (jalan: boolean) => {
    if (jalan) raf ||= requestAnimationFrame(gambar);
    else raf = (cancelAnimationFrame(raf), 0);
  };
  new IntersectionObserver(([e]) => atur(e.isIntersecting)).observe(cv);
  cv.classList.add('is-hidup');
}
