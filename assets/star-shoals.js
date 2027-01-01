// A swirl of lanternfish seen through the opaque, moving water. Each swimmer
// is a little patch of light projected onto the same waves as the ocean.
// Its shape, shoaling motion and response to the bow run in a single draw.
export function starShoal(T, waves, waterTime, motion, vessel) {
  const positions = [], indices = [];
  for (let fish = 0; fish < 112; ++fish) {
    const base = positions.length / 3;
    for (let row = 0; row <= 2; ++row) {
      for (let column = 0; column <= 2; ++column) {
        positions.push(column - 1, fish, row - 1);
        if (!column || !row) continue;
        const i = base + row * 3 + column;
        indices.push(i, i - 4, i - 1, i - 4, i, i - 3);
      }
    }
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  shape.setIndex(indices);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { clock: motion, tide: waterTime, vessel: { value: vessel } },
    vertexShader: waves + `
      uniform float tide, clock;
      uniform vec3 vessel;
      varying vec2 fin;
      varying vec3 light;
      varying float tail;
      void main() {
        float k = position.y;
        float a = fract(k * .61803), b = fract(k * .27521), c = fract(k * .91771);
        float phase = floor(k / 28.) * 1.57 + a * 1.24 + clock * .38 + .23 * sin(c * 6. + clock * .68);
        float r = .31 + b * .50 + .102 * sin(phase * 3. + clock * .41 + c);
        vec2 swim = vec2(cos(phase), sin(phase));
        vec2 center = (instanceMatrix * vec4(swim.x * r, 0., swim.y * r, 1.)).xz;
        vec2 tangent = (instanceMatrix * vec4(-swim.y, 0., swim.x, 0.)).xz;
        vec2 d = center - vessel.xz;
        float dist = length(d);
        float force = vessel.y * (1. - smoothstep(3., 14., dist));
        vec2 away = d / max(.05, dist);
        center += 2.65 * force * away;
        vec2 dir = tangent / max(.01, length(tangent)) + away * .86 * force;
        dir /= max(.01, length(dir));
        fin = position.xz;
        tail = sin(clock * 10. + k * 4.);
        float size = .64 + .72 * c;
        vec2 q = center + (dir * fin.y * 1.46 + vec2(dir.y, -dir.x) * fin.x) * size;
        float fade = 1. - smoothstep(103., 166., distance(q, cameraPosition.xz));
        float glow = (.61 + .14 * sin(phase * 7. + clock * 2.)) * (1. + force * .74);
        light = mix(vec3(.023, .87, 1.35), vec3(.112, 1.58, .94), b);
        if (a < .085) light = vec3(1.9, .93, .21);
        light *= fade * glow;
        vec3 wp = vec3(q.x, seaH(q, tide) + .054, q.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 fin;
      varying vec3 light;
      varying float tail;
      void main() {
        vec2 p = fin;
        p.x += tail * .55 * min(0., p.y) * min(0., p.y);
        float flank = length(vec2(7. * p.x, (p.y - .055) * 2.85));
        float body = 1. - smoothstep(.53, 1., flank);
        float fork = (1. - smoothstep(.014, .047, abs(abs(p.x) + .72 * (p.y + .21))))
                   * smoothstep(-.465, -.37, p.y) * (1. - smoothstep(-.23, -.13, p.y));
        float halo = max(0., 1. - length(fin));
        gl_FragColor = vec4(light, .12 * halo * halo + .72 * body + .55 * fork);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return [shape, material];
}
