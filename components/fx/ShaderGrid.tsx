"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 position;
varying vec2 v_texCoord;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  v_texCoord = position * 0.5 + 0.5;
}
`;

const FRAG = `
precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
varying vec2 v_texCoord;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = v_texCoord;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 mouse = u_mouse / max(u_resolution, vec2(1.0));

  vec3 baseColor = vec3(0.028, 0.01, 0.01);
  vec3 gridColor = vec3(0.42, 0.05, 0.05);

  vec2 drift = vec2(u_time * 0.028, 0.0);

  vec2 fine = fract(uv * vec2(72.0 * aspect, 72.0) + drift * 2.0);
  float fineLine = step(0.982, fine.x) + step(0.982, fine.y);

  vec2 major = fract(uv * vec2(12.0 * aspect, 12.0) + drift * 0.35);
  float majorLine = step(0.99, major.x) + step(0.99, major.y);

  vec2 m = vec2(mouse.x, 1.0 - mouse.y);
  float dist = distance(uv, m);
  float glow = exp(-dist * 7.2) * 1.35;

  float spike = step(0.996, hash(vec2(floor(uv.x * 90.0), u_time * 0.18)));

  vec3 finalColor = baseColor;
  finalColor += gridColor * fineLine * 0.09;
  finalColor += gridColor * majorLine * 0.22;
  finalColor += gridColor * glow * 0.55;
  finalColor += vec3(1.0, 0.12, 0.08) * spike * (1.0 - dist) * 0.35;

  vec2 centered = (uv - vec2(0.5)) * vec2(aspect, 1.0);
  float radial = length(centered);
  float vig = smoothstep(0.08, 0.78, radial);
  finalColor *= 0.28 + vig * 0.72;

  float edgeFade = 1.0 - distance(uv, vec2(0.5)) * 0.75;
  finalColor *= clamp(edgeFade, 0.0, 1.0);

  gl_FragColor = vec4(finalColor, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function ShaderGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const vert = compile(gl, gl.VERTEX_SHADER, VERT);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const positionLoc = gl.getAttribLocation(program, "position");
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    const resolutionLoc = gl.getUniformLocation(program, "u_resolution");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");

    const mouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const onMove = (event: MouseEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };
    window.addEventListener("mousemove", onMove);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frozen = motion.matches;
    const onMotion = () => {
      frozen = motion.matches;
    };
    motion.addEventListener("change", onMotion);

    let frame = 0;
    const render = (now: number) => {
      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(positionLoc);
      gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(timeLoc, frozen ? 0 : now * 0.001);
      gl.uniform2f(resolutionLoc, canvas.clientWidth, canvas.clientHeight);
      gl.uniform2f(mouseLoc, mouse.x, canvas.clientHeight - mouse.y);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      frame = requestAnimationFrame(render);
    };

    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      motion.removeEventListener("change", onMotion);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return <canvas ref={canvasRef} className="shader-grid" aria-hidden="true" />;
}
