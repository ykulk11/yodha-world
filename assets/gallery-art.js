// Canvas artwork for the sports hall. The exterior uses a two-panel atlas.
export function drawMarquee(
  ctx,
  x = 0,
  title = "HALO CLUB",
  subtitle = "SPORT & DESIGN",
) {
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = "#0b1321";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = "#66edfc";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 1000, 232);
  for (const x of [0, 1024]) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(x, 128, 41 + 26 * i, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#edfff9";
  ctx.font = "700 87px Syncopate, sans-serif";
  ctx.fillText(title, 512, 141, 675);
  ctx.fillStyle = "#c6ff3d";
  ctx.font = "400 32px Michroma, sans-serif";
  ctx.fillText(subtitle, 512, 203);
  ctx.restore();
}

export function drawDirectory(ctx, width, height) {
  ctx.fillStyle = "#0c1320";
  ctx.fillRect(0, 0, width, height);
  ctx.font = "700 57px Syncopate, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#c6ff3d";
  ctx.fillText("HALO CLUB", 512, 86);
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.translate(52 + 488 * i, 137);
    ctx.strokeStyle = i ? "#c6ff3d" : "#6de6ff";
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, 432, 247);
    ctx.beginPath();
    ctx.moveTo(216, 0);
    ctx.lineTo(216, 247);
    ctx.stroke();
    for (const x of [0, 216, 432]) {
      ctx.beginPath();
      if (x === 216) ctx.arc(x, 123.5, 39, 0, Math.PI * 2);
      else if (i) {
        ctx.strokeRect(x, 55, x ? -64 : 64, 137);
        ctx.strokeRect(x, 90, x ? -23 : 23, 67);
      } else {
        const cx = x ? 386 : 46;
        ctx.arc(
          cx,
          123.5,
          99,
          x ? Math.PI / 2 : -Math.PI / 2,
          x ? Math.PI * 1.5 : Math.PI / 2,
        );
        ctx.strokeRect(x, 88, x ? -86 : 86, 71);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "#e4f4ff";
    ctx.font = "400 38px Michroma, sans-serif";
    ctx.fillText(i ? "PITCH" : "COURT", 216, 310);
    ctx.restore();
  }
  ctx.fillStyle = "#6de6ff";
  ctx.font = "400 28px Michroma, sans-serif";
  ctx.fillText(
    "NEON GALLERY    /    LOUNGE    /    ISLAND COLOURS",
    512,
    527,
    916,
  );
}

// A moon, a bank of hills and its reflection in the tide. Each screen has a
// separate phase and palette, with a static horizon for reduced motion.
export const coastalPrint = `
  uniform float uTime;
  uniform vec3 uLime, uCyan, uMag, uAmber;
  varying vec2 vUv;
  varying float vSeed;
  void main() {
    float t = uTime * 0.5 + vSeed * 2.7;
    vec2 uv = vUv;
    vec3 ink = mix(uMag, uCyan, 0.5 + 0.5 * sin(vSeed*2.0));
    vec3 paper = mix(uAmber, uLime, 0.5 + 0.5 * cos(vSeed*3.0));
    float level = 0.32;
    float moon = 0.5 + 0.19 * sin(vSeed);
    float depth = level - uv.y;
    if (depth > 0.0) {
      uv.y += 2.0 * depth;
      uv.x += sin(uv.y * 127.0 + t) * depth * 0.28;
    }
    float r = length((uv - vec2(moon,0.61)) * vec2(1.2,1.0));
    vec3 col = ink * (1.0 - smoothstep(0.22,1.0,uv.y));
    col += paper * (1.1 - smoothstep(0.19,0.2,r));
    float hill = 0.42 + 0.09*sin(uv.x * 7.5 + vSeed) + 0.03*sin(uv.x*19.0 + vSeed*2.0);
    col *= 0.05 + smoothstep(hill,hill+0.01,uv.y);
    if (depth > 0.0) {
      col *= 0.58;
      float crest = smoothstep(0.87,1.0,sin(depth*181.0+t*1.5));
      col += paper * crest * (1.0-smoothstep(0.02,0.22,abs(uv.x-moon)));
    }
    col += ink * 0.75 * (1.0-smoothstep(0.003,0.015,abs(depth)));
    gl_FragColor = vec4(col,1.0);
  }`;
