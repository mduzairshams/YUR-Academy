"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// 2D Shallow-Water Wave Equation with 16-bit RG/BA fixed-point precision
const SIM_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;
  uniform sampler2D u_state;
  uniform vec2 u_texel;
  uniform vec2 u_pointer;
  uniform vec2 u_pointerVel;
  uniform float u_pointerActive;
  uniform float u_aspect;

  vec2 encode16(float val) {
    float u = clamp(val * 0.5 + 0.5, 0.0, 1.0);
    float hi = floor(u * 255.0) / 255.0;
    float lo = fract(u * 255.0);
    return vec2(hi, lo);
  }

  float decode16(vec2 rg) {
    float u = rg.x + rg.y / 255.0;
    return (u - 0.5) * 2.0;
  }

  void main() {
    vec4 center = texture2D(u_state, v_uv);
    float h = decode16(center.rg);
    float v = decode16(center.ba);

    // 4-neighbor + diagonal 8-neighbor isotropic Laplacian for circular, organic waves
    float hL = decode16(texture2D(u_state, v_uv - vec2(u_texel.x, 0.0)).rg);
    float hR = decode16(texture2D(u_state, v_uv + vec2(u_texel.x, 0.0)).rg);
    float hD = decode16(texture2D(u_state, v_uv - vec2(0.0, u_texel.y)).rg);
    float hU = decode16(texture2D(u_state, v_uv + vec2(0.0, u_texel.y)).rg);

    float hLD = decode16(texture2D(u_state, v_uv + vec2(-u_texel.x, -u_texel.y)).rg);
    float hRD = decode16(texture2D(u_state, v_uv + vec2( u_texel.x, -u_texel.y)).rg);
    float hLU = decode16(texture2D(u_state, v_uv + vec2(-u_texel.x,  u_texel.y)).rg);
    float hRU = decode16(texture2D(u_state, v_uv + vec2( u_texel.x,  u_texel.y)).rg);

    float avg = (hL + hR + hD + hU) * 0.2 + (hLD + hRD + hLU + hRU) * 0.05;
    float laplacian = avg - h;

    // Wave propagation + natural energy dissipation
    v = (v + laplacian * 0.42) * 0.982;
    h = h + v;
    h *= 0.996;

    // Soft boundary absorption so waves don't reflect harshly off screen edges
    float edgeX = smoothstep(0.0, 0.04, v_uv.x) * smoothstep(1.0, 0.96, v_uv.x);
    float edgeY = smoothstep(0.0, 0.04, v_uv.y) * smoothstep(1.0, 0.96, v_uv.y);
    float edgeDamp = mix(0.88, 1.0, edgeX * edgeY);
    h *= edgeDamp;
    v *= edgeDamp;

    // Velocity-based pointer wake disturbance (like dragging a hand through water)
    if (u_pointerActive > 0.5) {
      vec2 diff = v_uv - u_pointer;
      vec2 scaledDiff = vec2(diff.x * u_aspect, diff.y);
      float dist = length(scaledDiff);
      float speed = length(u_pointerVel);

      if (speed > 0.0004) {
        // Directional push: depressed wake behind pointer, gentle crest ahead
        vec2 dir = u_pointerVel / speed;
        float directional = dot(scaledDiff, dir);
        float envelope = exp(-dist * dist * 420.0);
        float wake = (-envelope * 0.14 + directional * envelope * 2.2) * min(speed * 18.0, 1.35);
        v += wake;
      }
    }

    gl_FragColor = vec4(encode16(h), encode16(v));
  }
`;

// Calm deep-navy / muted-indigo / soft-violet water surface renderer
const RENDER_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;
  uniform sampler2D u_state;
  uniform vec2 u_texel;
  uniform vec2 u_resolution;
  uniform float u_time;

  float decode16(vec2 rg) {
    float u = rg.x + rg.y / 255.0;
    return (u - 0.5) * 2.0;
  }

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      val += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    // Compute water surface normal from simulated heightfield
    float hL = decode16(texture2D(u_state, v_uv - vec2(u_texel.x, 0.0)).rg);
    float hR = decode16(texture2D(u_state, v_uv + vec2(u_texel.x, 0.0)).rg);
    float hD = decode16(texture2D(u_state, v_uv - vec2(0.0, u_texel.y)).rg);
    float hU = decode16(texture2D(u_state, v_uv + vec2(0.0, u_texel.y)).rg);

    vec2 grad = vec2(hL - hR, hD - hU) * 1.45;
    vec3 normal = normalize(vec3(grad.x, grad.y, 0.35));

    // Refract background coordinates gently through the water surface
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 refractedUv = v_uv + grad * 0.085;
    vec2 p = vec2(refractedUv.x * aspect, refractedUv.y) * 1.15;

    // Calm, slow ambient movement when idle
    float t = u_time * 0.032;
    float layerA = fbm(p + vec2(t, t * 0.6));
    float layerB = fbm(p * 1.3 - vec2(t * 0.5, -t * 0.4) + layerA * 0.65);

    // Balanced YUR Academy brand palette: deep navy, muted indigo, soft violet
    vec3 deepNavy    = vec3(0.043, 0.082, 0.165); // #0B152A
    vec3 mutedIndigo = vec3(0.078, 0.118, 0.245); // #141E3E
    vec3 slateBlue   = vec3(0.105, 0.165, 0.325); // #1B2A53
    vec3 softViolet  = vec3(0.165, 0.135, 0.310); // #2A224F (muted, refined)

    vec3 color = mix(deepNavy, mutedIndigo, smoothstep(0.2, 0.75, refractedUv.y * 0.5 + layerA * 0.5));
    color = mix(color, slateBlue, smoothstep(0.35, 0.85, layerB) * 0.65);
    color = mix(color, softViolet, smoothstep(0.45, 0.9, layerA) * 0.42);

    // Subtle cool-toned water light reflection on wave slopes
    vec3 lightDir = normalize(vec3(0.4, 0.6, 0.7));
    float diffuse = max(dot(normal, lightDir), 0.0);
    vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(normal, halfVec), 0.0), 28.0);

    vec3 coolHighlight = vec3(0.55, 0.65, 0.88);
    color += coolHighlight * (diffuse - 0.5) * 0.05;
    color += coolHighlight * spec * 0.18;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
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

function createProgram(
  gl: WebGLRenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return program;
}

interface SimTarget {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
}

function createSimTarget(
  gl: WebGLRenderingContext,
  width: number,
  height: number
): SimTarget | null {
  const texture = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!texture || !fbo) return null;

  // Initialize calm state: height = 0 (0.5 -> 128,0), velocity = 0 (0.5 -> 128,0)
  const initialData = new Uint8Array(width * height * 4);
  for (let i = 0; i < initialData.length; i += 4) {
    initialData[i] = 128;
    initialData[i + 1] = 0;
    initialData[i + 2] = 128;
    initialData[i + 3] = 0;
  }

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    width,
    height,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    initialData
  );

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0
  );

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return null;
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return { texture, fbo };
}

export function CosmicFluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotionQuery.matches) {
      setFallbackMode(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setFallbackMode(true);
      return;
    }

    const simProgram = createProgram(gl, VERTEX_SHADER, SIM_FRAGMENT_SHADER);
    const renderProgram = createProgram(
      gl,
      VERTEX_SHADER,
      RENDER_FRAGMENT_SHADER
    );
    if (!simProgram || !renderProgram) {
      setFallbackMode(true);
      return;
    }

    const isLowPower =
      (typeof navigator !== "undefined" &&
        navigator.hardwareConcurrency !== undefined &&
        navigator.hardwareConcurrency <= 4) ||
      window.innerWidth < 768;

    const simW = isLowPower ? 160 : 256;
    const simH = Math.max(
      90,
      Math.round((simW * window.innerHeight) / Math.max(window.innerWidth, 1))
    );

    const targetA = createSimTarget(gl, simW, simH);
    const targetB = createSimTarget(gl, simW, simH);
    if (!targetA || !targetB) {
      setFallbackMode(true);
      return;
    }

    let readTarget = targetA;
    let writeTarget = targetB;

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const simPosLoc = gl.getAttribLocation(simProgram, "a_position");
    const renderPosLoc = gl.getAttribLocation(renderProgram, "a_position");

    const simUniforms = {
      state: gl.getUniformLocation(simProgram, "u_state"),
      texel: gl.getUniformLocation(simProgram, "u_texel"),
      pointer: gl.getUniformLocation(simProgram, "u_pointer"),
      pointerVel: gl.getUniformLocation(simProgram, "u_pointerVel"),
      pointerActive: gl.getUniformLocation(simProgram, "u_pointerActive"),
      aspect: gl.getUniformLocation(simProgram, "u_aspect"),
    };

    const renderUniforms = {
      state: gl.getUniformLocation(renderProgram, "u_state"),
      texel: gl.getUniformLocation(renderProgram, "u_texel"),
      resolution: gl.getUniformLocation(renderProgram, "u_resolution"),
      time: gl.getUniformLocation(renderProgram, "u_time"),
    };

    const maxDpr = isLowPower ? 1 : 1.5;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    resize();

    let pointerX = 0.5;
    let pointerY = 0.5;
    let prevPointerX = 0.5;
    let prevPointerY = 0.5;
    let hasPointer = false;
    let velX = 0;
    let velY = 0;
    let activeFrames = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const nx = clientX / Math.max(window.innerWidth, 1);
      const ny = 1.0 - clientY / Math.max(window.innerHeight, 1);

      if (!hasPointer) {
        pointerX = nx;
        pointerY = ny;
        prevPointerX = nx;
        prevPointerY = ny;
        hasPointer = true;
        return;
      }

      velX = nx - prevPointerX;
      velY = ny - prevPointerY;
      prevPointerX = nx;
      prevPointerY = ny;
      pointerX = nx;
      pointerY = ny;
      activeFrames = 2;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    let rafId = 0;
    let startTime = performance.now();
    let pausedAt = 0;

    const onVisibilityChange = () => {
      if (document.hidden) {
        pausedAt = performance.now();
        cancelAnimationFrame(rafId);
      } else {
        if (pausedAt) {
          startTime += performance.now() - pausedAt;
          pausedAt = 0;
        }
        rafId = requestAnimationFrame(render);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    const render = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const aspect = window.innerWidth / Math.max(window.innerHeight, 1);

      // Step 1: Run shallow-water simulation pass into writeTarget
      gl.bindFramebuffer(gl.FRAMEBUFFER, writeTarget.fbo);
      gl.viewport(0, 0, simW, simH);
      gl.useProgram(simProgram);

      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.enableVertexAttribArray(simPosLoc);
      gl.vertexAttribPointer(simPosLoc, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readTarget.texture);
      gl.uniform1i(simUniforms.state, 0);
      gl.uniform2f(simUniforms.texel, 1 / simW, 1 / simH);
      gl.uniform2f(simUniforms.pointer, pointerX, pointerY);
      gl.uniform2f(simUniforms.pointerVel, velX, velY);
      gl.uniform1f(simUniforms.pointerActive, activeFrames > 0 ? 1.0 : 0.0);
      gl.uniform1f(simUniforms.aspect, aspect);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (activeFrames > 0) {
        activeFrames -= 1;
        velX *= 0.5;
        velY *= 0.5;
      }

      // Swap ping-pong buffers
      const temp = readTarget;
      readTarget = writeTarget;
      writeTarget = temp;

      // Step 2: Render water surface to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(renderProgram);

      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.enableVertexAttribArray(renderPosLoc);
      gl.vertexAttribPointer(renderPosLoc, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readTarget.texture);
      gl.uniform1i(renderUniforms.state, 0);
      gl.uniform2f(renderUniforms.texel, 1 / simW, 1 / simH);
      gl.uniform2f(renderUniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(renderUniforms.time, elapsed);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      gl.deleteBuffer(quadBuffer);
      gl.deleteFramebuffer(targetA.fbo);
      gl.deleteTexture(targetA.texture);
      gl.deleteFramebuffer(targetB.fbo);
      gl.deleteTexture(targetB.texture);
      gl.deleteProgram(simProgram);
      gl.deleteProgram(renderProgram);
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 75% 20%, #1B2A53 0%, transparent 50%), radial-gradient(circle at 20% 75%, #2A224F 0%, transparent 52%), linear-gradient(180deg, #0B152A 0%, #141E3E 100%)",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
