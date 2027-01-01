import { UNIT } from './iso'
import type { Shore } from './shores'

// The sea of the front page, painted by the graphics card. Plain WebGL: one rectangle, one shader.
export const MAX_SHORES = 14
export const MAX_WAKES = 16
export const SEA_COLORS = ['near', 'far', 'shelf', 'foam', 'wave'] as const
export type SeaColor = (typeof SEA_COLORS)[number]
export type Rgb = [number, number, number]

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'
const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform vec3 uView; // where 0,0 of the islands lies on the canvas, and their scale
uniform float uTime;
uniform vec4 uShore[${MAX_SHORES}];
uniform vec3 uWake[${MAX_WAKES}];
uniform vec3 uNear, uFar, uShelf, uFoam, uWave;

float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }

void main() {
  vec2 at = (vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) - uView.xy) / uView.z;
  // From the screen down to the ground plane, the reverse of iso().
  vec2 flat_ = at / vec2(${(UNIT * 0.866).toFixed(3)}, ${(UNIT * 0.5).toFixed(3)});
  vec2 ground = vec2(flat_.y + flat_.x, flat_.y - flat_.x) * .5;

  float shore = 1e3;
  for (int i = 0; i < ${MAX_SHORES}; i++) {
    vec4 s = uShore[i];
    shore = min(shore, length(max(abs(ground - s.xy) - s.z, 0.)) - s.w);
  }
  float swell = fbm(ground * .3 + uTime * vec2(.05, .03) + 40.);
  float fine = fbm(ground * .57 + uTime * vec2(-.1, .07) + swell * 2.4 + 60.);

  vec3 c = mix(uNear, uFar, smoothstep(12., 31., length(ground) + swell * 7.));
  c = mix(c, uShelf, smoothstep(2.3, 0., shore + fine * .7) * .72);
  // The net of light, stronger over the shallows.
  c = mix(c, uWave, smoothstep(.022, 0., abs(fine - .5)) * (.13 + .42 * smoothstep(5., 0., shore)));
  // Ripples leaving every shore, and the line of foam along it.
  float ripple = smoothstep(.86, 1., sin(shore * 3.5 - uTime * 1.5 + fine * 2.2));
  c = mix(c, uFoam, ripple * smoothstep(1.9, .15, shore) * step(0., shore) * .6);
  c = mix(c, uFoam, smoothstep(.2, 0., abs(shore - .1 - fine * .14)) * .85);
  for (int i = 0; i < ${MAX_WAKES}; i++) {
    float age = uWake[i].z;
    if (age < 1.) c = mix(c, uFoam, smoothstep(.13, 0., abs(length(ground - uWake[i].xy) - age * 1.3)) * (1. - age) * .55);
  }
  gl_FragColor = vec4(c, 1.);
}`

export type Sea = {
  draw: (view: Rgb, time: number, shores: Float32Array, wakes: Float32Array, colors: Record<SeaColor, Rgb>) => void
  dispose: () => void
}

// Undefined where the graphics card cannot do it well; the page then keeps its drawn waves.
export function createSea(canvas: HTMLCanvasElement): Sea | undefined {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
  if (!gl) return
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.dev) console.error(gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join('\n'))
    return
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const [size, view, time, shore, wake] = ['uSize', 'uView', 'uTime', 'uShore', 'uWake'].map(at)
  const color = { near: at('uNear'), far: at('uFar'), shelf: at('uShelf'), foam: at('uFoam'), wave: at('uWave') }
  return {
    draw(v, t, shores, wakes, colors) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size!, canvas.width, canvas.height)
      gl.uniform3fv(view!, v)
      gl.uniform1f(time!, t)
      gl.uniform4fv(shore!, shores)
      gl.uniform3fv(wake!, wakes)
      for (const k of SEA_COLORS) gl.uniform3fv(color[k], colors[k])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}

export const packShores = (shores: Shore[], into: Float32Array) => {
  into.fill(0)
  for (let i = 0; i < MAX_SHORES; i++) {
    const s = shores[i]
    // Far away and sunk, so an unused slot never touches the picture.
    into.set(s ? [s.x, s.y, s.half, s.corner] : [999, 999, 0, 0], i * 4)
  }
}
