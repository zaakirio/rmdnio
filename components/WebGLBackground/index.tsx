"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Plane } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "@/store/appStore";
import { PRAYER_COLORS } from "@/lib/prayerEngine";
import type { PrayerName } from "@/lib/prayerEngine";

// ── GLSL fragment shader: 8-fold Islamic star tessellation ─────────────

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
precision mediump float;
uniform float u_time;
uniform vec3 u_color1;
uniform vec3 u_color2;
varying vec2 vUv;

#define PI 3.141592653589793

// Rotate 2D vector
vec2 rot(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c*p.x - s*p.y, s*p.x + c*p.y);
}

// 8-point star distance function
float star8(vec2 p, float r, float rf) {
  float a = atan(p.y, p.x);
  float seg = floor(a / (PI / 4.0));
  float localA = a - seg * (PI / 4.0) - PI / 8.0;
  float rOuter = r;
  float rInner = r * rf;
  float t = abs(localA) / (PI / 8.0);
  float edge = mix(rOuter, rInner, t);
  return length(p) - edge;
}

void main() {
  vec2 uv = vUv - 0.5;
  uv.x *= 1.6; // aspect correction (approximate)

  // Slow rotation
  float t = u_time * 0.03;

  // Tile at two scales to create tessellation
  float scale1 = 4.0;
  float scale2 = 8.0;

  vec2 p1 = fract(rot(uv * scale1, t)) - 0.5;
  vec2 p2 = fract(rot(uv * scale2, -t * 0.5)) - 0.5;

  // 8-pointed stars
  float d1 = star8(p1, 0.35, 0.45);
  float d2 = star8(p2, 0.3, 0.5);

  // Combine star patterns
  float pattern = 1.0 - smoothstep(-0.01, 0.03, min(d1, d2));

  // Subtle shimmer via sine waves
  float shimmer = 0.5 + 0.5 * sin(u_time * 0.8 + uv.x * 6.0 + uv.y * 4.0);

  // Mix deep background with accent lines
  vec3 col = mix(u_color1, u_color2, pattern * (0.6 + 0.4 * shimmer));

  // Vignette
  float vignette = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 2.0;
  col *= clamp(vignette, 0.3, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

// ── Inner animated mesh ────────────────────────────────────────────────

function IslamicBackground({ prayerName }: { prayerName: PrayerName }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  const colors = PRAYER_COLORS[prayerName];
  const color1 = useMemo(() => new THREE.Color(colors.deep), [colors.deep]);
  const color2 = useMemo(() => new THREE.Color(colors.accent), [colors.accent]);

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_color1: { value: color1 },
      u_color2: { value: color2 },
    }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Smoothly interpolate colors on prayer change
  useFrame((_, delta) => {
    timeRef.current += delta;
    uniforms.u_time.value = timeRef.current;
    uniforms.u_color1.value.lerp(color1, delta * 0.8);
    uniforms.u_color2.value.lerp(color2, delta * 0.8);
  });

  return (
    <Plane ref={meshRef} args={[4, 4]}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </Plane>
  );
}

// ── Canvas wrapper ─────────────────────────────────────────────────────

export default function WebGLBackground() {
  const currentNext = useAppStore((s) => s.prayerTimes.currentNext);
  const prayerName: PrayerName = currentNext?.current ?? "fajr";

  // Respect reduced-motion preference — show static gradient instead
  if (typeof window !== "undefined") {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      const colors = PRAYER_COLORS[prayerName];
      return (
        <div
          className="fixed inset-0 -z-10"
          style={{
            background: `linear-gradient(135deg, ${colors.deep} 0%, ${colors.accent}22 100%)`,
          }}
        />
      );
    }
  }

  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        gl={{ antialias: false, powerPreference: "low-power" }}
        camera={{ position: [0, 0, 1], fov: 75 }}
        dpr={[1, 1.5]}
      >
        <IslamicBackground prayerName={prayerName} />
      </Canvas>
    </div>
  );
}
