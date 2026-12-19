"use client";

import { useEffect, useRef } from "react";

/**
 * Atelier's air: slow cream and pale-gold veils drifting upward behind the runway.
 * Half-size WebGL, paused off screen, one still frame under reduced motion.
 */
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 p; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(q);q*=2.02;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r; vec2 q=uv*vec2(r.x/r.y,1.)*1.6;
 q.y-=t*.018;
 vec2 w=vec2(fbm(q+vec2(0.,t*.01)),fbm(q+vec2(5.2,1.3)));
 float d=length(uv-p); q+= (uv-p)*.35*exp(-d*d*18.);
 float v=fbm(q+1.6*w);
 vec3 col=mix(c0,c1,smoothstep(.35,.75,v));
 col=mix(col,c2,smoothstep(.62,.9,v)*.55);
 gl_FragColor=vec4(col,1.);
}`;

function cssColor(name: string): [number, number, number] {
  // resolve any CSS colour (oklch included) to sRGB by painting one pixel
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  document.body.appendChild(probe);
  const col = getComputedStyle(probe).color;
  probe.remove();
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const x = c.getContext("2d", { willReadFrequently: true });
  if (!x) return [0.94, 0.92, 0.88];
  x.fillStyle = col;
  x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

export default function Air() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (k: string) => gl.getUniformLocation(prog, k);
    gl.uniform3fv(u("c0"), cssColor("--color-paper"));
    gl.uniform3fv(u("c1"), cssColor("--air-veil"));
    gl.uniform3fv(u("c2"), cssColor("--air-gold"));

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ptr = { x: 0.7, y: 0.5, tx: 0.7, ty: 0.5 };
    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const resize = () => {
      const w = Math.max(1, Math.round(cv.clientWidth / 2));
      const h = Math.max(1, Math.round(cv.clientHeight / 2));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const draw = (now: number) => {
      resize();
      ptr.x += (ptr.tx - ptr.x) * 0.04;
      ptr.y += (ptr.ty - ptr.y) * 0.04;
      gl.uniform2f(u("r"), cv.width, cv.height);
      gl.uniform1f(u("t"), still ? 12 : (now - t0) / 1000);
      gl.uniform2f(u("p"), ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      if (visible && !still) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      ptr.tx = (e.clientX - b.left) / b.width;
      ptr.ty = 1 - (e.clientY - b.top) / b.height;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    cv.classList.add("is-live");
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="air" aria-hidden="true" />;
}
