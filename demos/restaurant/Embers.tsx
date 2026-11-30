'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'

/* Full-screen GLSL: a low glowing hearth with rising sparks. Cheap — one quad, one shader. */
const frag = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    vec2 p = uv * vec2(uRes.x / uRes.y, 1.0);
    // heat glow from the bottom, warped by drifting noise
    float n = fbm(p * 2.5 + vec2(0.0, -uTime * 0.25) + uMouse * 0.2);
    float glow = smoothstep(0.75, -0.1, uv.y + (n - 0.5) * 0.35);
    vec3 col = mix(vec3(0.05, 0.035, 0.03), vec3(0.55, 0.14, 0.03), glow * 0.8);
    col += vec3(1.0, 0.42, 0.12) * pow(glow, 3.0) * 0.6;
    // sparks: cells of noise that rise and flicker
    vec2 g = p * vec2(18.0, 9.0) + vec2(0.0, -uTime * 1.6);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float r = hash(id);
    float spark = step(0.93, r) * smoothstep(0.08, 0.0, length(f + vec2(sin(uTime + r * 6.0) * 0.2, 0.0)));
    spark *= smoothstep(1.0, 0.2, uv.y) * (0.5 + 0.5 * sin(uTime * 6.0 + r * 40.0));
    col += vec3(1.0, 0.6, 0.25) * spark;
    gl_FragColor = vec4(col, 1.0);
  }
`
const vert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

function Quad({ reduced }: { reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2() } }), [])
  useFrame((state, dt) => {
    if (!reduced) uniforms.uTime.value += dt
    uniforms.uRes.value.set(state.size.width, state.size.height)
    uniforms.uMouse.value.lerp(state.pointer, 0.05)
  })
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} depthWrite={false} />
    </mesh>
  )
}

export default function Embers({ reduced, active }: { reduced: boolean; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.25]} frameloop={active ? (reduced ? 'demand' : 'always') : 'never'} gl={{ antialias: false }}>
      <Quad reduced={reduced} />
    </Canvas>
  )
}
