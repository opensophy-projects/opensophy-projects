<script module lang="ts">
  export const shapes = [
    "planet",
    "saturn",
    "torus",
    "knot",
    "infinity",
    "cube",
    "image",
    "mobius",
    "heart",
    "dna",
    "galaxy",
    "crystal",
    "shield",
    "lock",
    "key",
    "pipeline",
    "cluster",
    "bug",
  ] as const;
  export type Shape = (typeof shapes)[number];
  type V = number[];
  let lastRamp: { charset: string; chars: string[] } | undefined;
  type Point = { p: V; n: V };
  const flat: Shape[] = [
    "image",
    "heart",
    "shield",
    "lock",
    "key",
    "pipeline",
    "bug",
  ];
  const tau = Math.PI * 2;
  const { sin, cos, hypot } = Math;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: V, b: V) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  function unit(v: V) {
    const len = hypot(...v) || 1;
    return v.map((x) => x / len);
  }
  function rotate(v: V, axis: V, t: number) {
    const c = cos(t),
      s = sin(t),
      d = dot(axis, v) * (1 - c),
      w = cross(axis, v);
    return v.map((x, i) => x * c + w[i] * s + axis[i] * d);
  }
  function hash(x: number, y: number, z: number) {
    let h = (x * 374761393 + y * 668265263 + z * 1440662683) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise([x, y, z]: V, a: number, b = a) {
    x *= a;
    y *= b;
    z *= a;
    const X = Math.floor(x),
      Y = Math.floor(y),
      Z = Math.floor(z);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const u = smooth(x - X),
      v = smooth(y - Y);
    const plane = (k: number) =>
      mix(
        mix(hash(X, Y, k), hash(X + 1, Y, k), u),
        mix(hash(X, Y + 1, k), hash(X + 1, Y + 1, k), u),
        v,
      );
    return mix(plane(Z), plane(Z + 1), smooth(z - Z));
  }
  function cloud(shape: Shape, mask: V[]) {
    const pts: Point[] = [];
    const add = (p: V, n: V) => pts.push({ p, n });
    const diff = (a: V, b: V) => a.map((x, i) => x - b[i]);
    type Hole = (p: V) => boolean;
    function surface(
      f: (u: number, v: number) => V,
      nu: number,
      nv: number,
      hole?: Hole,
    ) {
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          const u = i / nu,
            v = j / nv,
            p = f(u, v);
          if (!hole?.(p))
            add(
              p,
              unit(cross(diff(f(u + 0.0001, v), p), diff(f(u, v + 0.0001), p))),
            );
        }
    }
    function tube(curve: (t: number) => V, r: number, steps = 300) {
      for (let i = 0; i <= steps; i++) {
        const t = (tau * i) / steps,
          c = curve(t),
          dir = unit(diff(curve(t + 0.001), c));
        const u = unit(cross(dir, [0.3, 0.2, 1])),
          w = cross(dir, u);
        for (let j = 0; j < 28; j++) {
          const a = (tau * j) / 28,
            n = u.map((x, k) => x * cos(a) + w[k] * sin(a));
          add(
            c.map((x, k) => x + r * n[k]),
            n,
          );
        }
      }
    }
    const seg = (a: V, b: V, r: number) =>
      tube((t) => a.map((x, i) => mix(x, b[i], t / tau)), r, 55);
    function ball(c: V, r: number, k = [1, 1, 1], hole?: Hole) {
      const m = Math.ceil(90 * Math.sqrt(r));
      surface(
        (u, v) => {
          const a = tau * u,
            b = (v - 0.5) * Math.PI;
          return [
            c[0] + r * k[0] * cos(b) * cos(a),
            c[1] + r * k[1] * sin(b),
            c[2] + r * k[2] * cos(b) * sin(a),
          ];
        },
        m,
        m,
        hole,
      );
    }
    function box(c: V, h: V, hole?: Hole) {
      for (let axis = 0; axis < 3; axis++)
        for (const side of [-1, 1]) {
          const m = Math.ceil(64 * Math.max(...h));
          for (let i = 0; i <= m; i++)
            for (let j = 0; j <= m; j++) {
              const q = [(2 * i) / m - 1, (2 * j) / m - 1],
                n = [0, 0];
              q.splice(axis, 0, side);
              n.splice(axis, 0, side);
              const p = q.map((x, k) => c[k] + x * h[k]);
              if (!hole?.(p)) add(p, n);
            }
        }
    }
    const near = (
      x: number,
      y: number,
      ax: number,
      ay: number,
      bx: number,
      by: number,
    ) => {
      const dx = bx - ax,
        dy = by - ay,
        t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
      return hypot(x - ax - t * dx, y - ay - t * dy);
    };
    if (shape === "torus")
      tube((t) => [cos(t) * 0.85, 0.25 * sin(t), sin(t) * 0.8], 0.34);
    if (shape === "knot")
      tube(
        (t) => [
          (sin(t) + 2 * sin(2 * t)) * 0.38,
          (cos(t) - 2 * cos(2 * t)) * 0.38,
          -sin(3 * t) * 0.38,
        ],
        0.19,
      );
    if (shape === "infinity")
      tube(
        (t) => [
          (1.3 * cos(t)) / (1 + sin(t) ** 2),
          (1.3 * sin(t) * cos(t)) / (1 + sin(t) ** 2),
          0.22 * sin(t),
        ],
        0.17,
      );
    if (shape === "cube") box([0, 0, 0], [0.72, 0.72, 0.72]);
    if (shape === "saturn") {
      ball([0, 0, 0], 0.68);
      for (let i = 0; i < 34; i++) {
        if (i === 20 || i === 21) continue;
        const r = 0.92 + i * 0.015;
        for (let j = 0; j < 380; j++)
          add(
            [r * cos((tau * j) / 380), 0, r * sin((tau * j) / 380)],
            [0, 1, 0],
          );
      }
    }
    if (shape === "image")
      for (const [x, y] of mask)
        for (const z of [-0.06, 0.06])
          add([x, y, z], unit([x * 0.45, y * 0.45, Math.sign(z)]));
    if (shape === "mobius")
      surface(
        (u, v) => {
          const t = u * tau,
            s = (v - 0.5) * 0.7,
            r = 0.95 + s * cos(t / 2);
          return [r * cos(t), s * sin(t / 2), r * sin(t)];
        },
        350,
        45,
      );
    if (shape === "heart")
      surface(
        (u, v) => {
          const t = u * tau,
            a = (v - 0.5) * 3.1,
            k = cos(a) * 1.1;
          return [
            sin(t) ** 3 * k,
            ((13 * cos(t) -
              5 * cos(2 * t) -
              2 * cos(3 * t) -
              cos(4 * t) +
              2.5) /
              16) *
              k,
            0.45 * sin(a),
          ];
        },
        180,
        90,
      );
    if (shape === "dna") {
      const at = (t: number, ph: number) => [
        0.45 * cos(2 * t + ph),
        (t / Math.PI - 1) * 1.2,
        0.45 * sin(2 * t + ph),
      ];
      for (const ph of [0, Math.PI]) tube((t) => at(t, ph), 0.09);
      for (let i = 0; i < 12; i++) {
        const t = ((i + 0.5) * tau) / 12;
        seg(at(t, 0), at(t, Math.PI), 0.04);
      }
    }
    if (shape === "galaxy") {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4000; i++) {
          const r = 0.15 + 1.2 * hash(i, j, 1),
            a = (j * tau) / 3 + r * 3.2 + (hash(i, j, 2) - 0.5) * 0.6;
          add([r * cos(a), (hash(i, j, 3) - 0.5) * 0.1, r * sin(a)], [0, 1, 0]);
        }
      ball([0, 0, 0], 0.25);
    }
    if (shape === "crystal")
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          for (const z of [-1, 1])
            for (let i = 0; i <= 60; i++)
              for (let j = 0; j <= 60 - i; j++)
                add(
                  [
                    ((x * i) / 60) * 0.85,
                    ((y * j) / 60) * 1.25,
                    z * (1 - (i + j) / 60) * 0.85,
                  ],
                  unit([x / 0.85, y / 1.25, z / 0.85]),
                );
    if (shape === "shield") {
      const edge = (u: number, v: number) => [
        u *
          0.98 *
          (v < 0.35
            ? 1
            : Math.max(0, cos((((v - 0.35) / 0.65) * Math.PI) / 2)) ** 0.8),
        1.15 - v * 2.35,
        0.3 * (1 - u * u),
      ];
      surface(
        (u, v) => edge(u * 2 - 1, v),
        110,
        120,
        ([x, y]) =>
          near(x, y, -0.48, 0.05, -0.12, -0.32) < 0.13 ||
          near(x, y, -0.12, -0.32, 0.52, 0.42) < 0.13,
      );
      for (const s of [-1, 1]) tube((t) => edge(s, t / tau), 0.08, 100);
      seg([-0.98, 1.15, 0], [0.98, 1.15, 0], 0.08);
    }
    if (shape === "lock") {
      box(
        [0, -0.45, 0],
        [0.85, 0.65, 0.25],
        ([x, y]) =>
          hypot(x, y + 0.3) < 0.2 || near(x, y, 0, -0.35, 0, -0.75) < 0.09,
      );
      tube((t) => [-0.52 * cos(t / 2), 0.6 + 0.52 * sin(t / 2), 0], 0.14, 120);
      for (const x of [-0.52, 0.52]) seg([x, 0.2, 0], [x, 0.6, 0], 0.14);
    }
    if (shape === "key") {
      tube((t) => [-0.75 + 0.42 * cos(t), 0.42 * sin(t), 0], 0.15);
      seg([-0.33, 0, 0], [1.25, 0, 0], 0.13);
      for (const [x, d] of [
        [0.75, 0.45],
        [1.15, 0.55],
      ])
        seg([x, 0, 0], [x, -d, 0], 0.11);
    }
    if (shape === "pipeline") {
      for (const x of [-1.2, -0.4, 0.4, 1.2]) {
        box([x, 0.15, 0], [0.2, 0.2, 0.2]);
        if (x < 1) {
          seg([x + 0.2, 0.15, 0], [x + 0.6, 0.15, 0], 0.05);
          for (const s of [-1, 1])
            seg([x + 0.46, 0.15 + s * 0.12, 0], [x + 0.58, 0.15, 0], 0.045);
        }
      }
      tube((t) => [1.2 * cos(t / 2), -0.1 - 0.6 * sin(t / 2), 0], 0.045);
    }
    if (shape === "cluster") {
      ball([0, 0, 0], 0.3);
      const at = (i: number) => [cos((i * tau) / 6), 0, sin((i * tau) / 6)];
      for (let i = 0; i < 6; i++) {
        ball(at(i), 0.18);
        seg([0, 0, 0], at(i), 0.04);
        seg(at(i), at(i + 1), 0.04);
      }
    }
    if (shape === "bug") {
      ball(
        [0, -0.2, 0],
        0.75,
        [0.85, 1.1, 0.5],
        ([x, y]) => Math.abs(x) < 0.06 && y < 0.45,
      );
      ball([0, 0.8, 0], 0.3);
      for (const s of [-1, 1]) {
        seg([s * 0.15, 1.05, 0], [s * 0.5, 1.35, 0], 0.045);
        for (const [y, d] of [
          [0.25, 0.3],
          [-0.2, 0],
          [-0.65, -0.3],
        ]) {
          seg([s * 0.55, y, 0], [s * 0.9, y + d / 2, 0], 0.07);
          seg([s * 0.9, y + d / 2, 0], [s * 1.15, y + d - 0.15, 0], 0.06);
        }
      }
    }
    return pts;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  type Props = {
    shape?: Shape;
    src?: string;
    colors?: string[];
    background?: string;
    charset?: string;
    glyphSize?: number;
    spacing?: number;
    size?: number;
    tilt?: number;
    spin?: number;
    bands?: number;
    turbulence?: number;
    lightAngle?: number;
    shadow?: number;
    rim?: number;
    glow?: number;
    shine?: number;
    rightShade?: number;
    ambient?: number;
    hoverLight?: boolean;
    draggable?: boolean;
    clickStorm?: boolean;
    paused?: boolean;
    children?: Snippet;
  };
  let {
    shape = "planet",
    src = "",
    colors = ["#901639", "#f43f5e", "#ff9aa9"],
    background = "transparent",
    charset = ".'\x60,:;-_~\"!<>+^*/|?()1{}[]ilIjtfrxnuvczXYUJCLQ0OZmwqpdbkhao8%&#$B",
    glyphSize = 9,
    spacing = 1.05,
    size = 1.15,
    tilt = -24,
    spin = 1,
    bands = 9,
    turbulence = 1,
    lightAngle = -45,
    shadow = 0.6,
    rim = 0.7,
    glow = 0,
    shine = 1,
    rightShade = 0,
    ambient = 0.32,
    hoverLight = true,
    draggable = true,
    clickStorm = true,
    paused = false,
    children,
  }: Props = $props();
  let host: HTMLDivElement, canvas: HTMLCanvasElement;
  let visible = $state(false),
    still = $state(false),
    width = $state(0),
    height = $state(0);
  let mask = $state.raw<V[]>([]);
  let axes: V[] = [],
    vel = [0, 0],
    pointer: V | null = null,
    light: V | null = null,
    clock = 0;
  let drag: { id: number; p: V; moved: number; t: number } | null = null;
  let storms: { c: V; age: number }[] = [];
  const isFlat = $derived(flat.includes(shape));
  const radius = $derived(
    Math.min(width, height) * 0.36 * Math.max(0.01, size),
  );
  const points = $derived(cloud(shape, mask));
  const palette = $derived(
    (colors.length >= 2 && colors.every((hex) => /^#[0-9a-f]{6}$/i.test(hex))
      ? colors
      : ["#901639", "#f43f5e", "#ff9aa9"]
    )
      .slice(0, 3)
      .map((hex) =>
        [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0),
      ),
  );
  const turn = (axis: V, a: number) => {
    axes = axes.map((v) => rotate(v, axis, a));
  };
  const toBody = (v: V) => axes.map((a) => dot(a, v));
  const ramp = $derived.by(() => {
    if (lastRamp?.charset === charset) return lastRamp.chars;
    const c = document.createElement("canvas");
    c.width = c.height = 24;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return ["#"];
    g.font = "18px monospace";
    g.textBaseline = "top";
    const chars = [...new Set(charset || "#")]
      .map((ch) => {
        g.clearRect(0, 0, 24, 24);
        g.fillText(ch, 2, 2);
        const d = g.getImageData(0, 0, 24, 24).data;
        let ink = 0;
        for (let i = 3; i < d.length; i += 4) ink += d[i];
        return { ch, ink };
      })
      .sort((a, b) => a.ink - b.ink)
      .map((x) => x.ch);
    lastRamp = { charset, chars };
    return chars;
  });
  $effect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      still = mq.matches;
      visible = inside && (fixed || !document.hidden);
    };
    let inside = false;
    const fixed = paused;
    const io = new IntersectionObserver(([entry]) => {
      // Keep a finished static canvas when it scrolls out of view.
      if (fixed && entry.isIntersecting) io.disconnect();
      inside = entry.isIntersecting;
      sync();
    });
    io.observe(host);
    sync();
    if (fixed) return () => io.disconnect();
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  });
  $effect(() => {
    mask = [];
    if (shape !== "image" || !src) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas"),
        N = 200;
      c.width = c.height = N;
      const g = c.getContext("2d");
      if (!g) return;
      const k = N / Math.max(img.width, img.height);
      g.drawImage(img, 0, 0, img.width * k, img.height * k);
      const d = g.getImageData(0, 0, N, N).data,
        found: V[] = [];
      let left = N,
        right = 0,
        top = N,
        bottom = 0;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const i = (y * N + x) * 4;
          if (d[i + 3] > 128 && d[i] + d[i + 1] + d[i + 2] < 685) {
            found.push([x, y]);
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        }
      const scale = 2.5 / Math.max(1, right - left, bottom - top);
      mask = found.map(([x, y]) => [
        (x - (left + right) / 2) * scale,
        ((top + bottom) / 2 - y) * scale,
      ]);
    };
    img.src = src;
    return () => {
      img.onload = null;
    };
  });
  $effect(() => {
    const t = isFlat ? 0 : (tilt * Math.PI) / 180;
    axes = [
      [cos(t), sin(t), 0],
      [-sin(t), cos(t), 0],
      [0, 0, 1],
    ];
    if (shape !== "planet" && !isFlat)
      turn([1, 0, 0], shape === "cluster" ? 0.86 : 0.5);
    vel = [0, 0];
    storms = [];
    clock = 0;
    light = null;
  });
  // Project into one depth buffer per character grid. Only visible cells need shading.
  let depth = new Float32Array(0),
    indices = new Int32Array(0);
  function draw(dt: number) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = width,
      H = height,
      cx = W / 2,
      cy = H / 2,
      R = radius;
    const a = (lightAngle * Math.PI) / 180,
      lz = 1 - 2 * clamp(shadow),
      m = Math.sqrt(1 - lz * lz);
    const angle =
      hoverLight && pointer ? Math.atan2(pointer[0] - cx, cy - pointer[1]) : a;
    const target = [sin(angle) * m, cos(angle) * m, lz];
    light =
      light && dt
        ? unit(light.map((v, i) => mix(v, target[i], 1 - Math.exp(-dt * 4))))
        : target;
    const sun = light;
    ctx.clearRect(0, 0, W, H);
    if (glow > 0) {
      const hx = cx + sun[0] * R * 0.45,
        hy = cy - sun[1] * R * 0.45;
      const haze = ctx.createRadialGradient(hx, hy, R * 0.5, hx, hy, R * 1.15);
      haze.addColorStop(0, "rgba(" + palette[1].join(",") + "," + String(0.1 * clamp(glow)) + ")");
      haze.addColorStop(1, "transparent");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, W, H);
    }
    const ch = Math.max(3, glyphSize),
      cw = ch * 0.6 * Math.max(0.5, spacing);
    ctx.font =
      "700 " + String(ch * 1.08) + "px ui-monospace,Menlo,Consolas,monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const glyph = (
      lum: number,
      grain: number,
      fade: number,
      x: number,
      y: number,
    ) => {
      if (lum < 0.12 && grain < 0.42) return;
      const pos = clamp((lum - 0.15) * 1.5) * (palette.length - 1),
        i = Math.min(palette.length - 2, Math.floor(pos));
      const white = clamp((lum - 0.72) * 1.8 * shine);
      const rgb = palette[i].map((v, j) =>
        Math.round(mix(mix(v, palette[i + 1][j], pos - i), 255, white)),
      );
      ctx.fillStyle =
        "rgba(" +
        rgb.join(",") +
        "," +
        String(clamp(0.3 + lum * 1.5) * fade) +
        ")";
      ctx.fillText(
        ramp[
          Math.floor(clamp(lum * 0.9 + (grain - 0.5) * 0.3) * (ramp.length - 1))
        ],
        x,
        y,
      );
    };
    if (shape === "planet") {
      for (let py = cy - R + ch / 2; py < cy + R; py += ch)
        for (let px = cx - R + cw / 2; px < cx + R; px += cw) {
          const x = (px - cx) / R,
            y = (cy - py) / R,
            r = x * x + y * y;
          if (r > 1) continue;
          const n = [x, y, Math.sqrt(1 - r)];
          let p = toBody(n);
          for (const s of storms) {
            const d = Math.acos(Math.min(1, Math.max(-1, dot(p, s.c))));
            if (d < 0.55)
              p = rotate(
                p,
                s.c,
                (1 - d / 0.55) ** 2 * 6 * Math.min(1, s.age) * (1 - s.age / 9),
              );
          }
          const f = noise(p, 2.5, 5) * 0.65 + noise(p, 6, 11) * 0.35;
          const band =
              0.5 + 0.5 * sin(p[1] * bands * 1.6 + (f - 0.5) * 7 * turbulence),
            face = dot(n, sun);
          glyph(
            clamp(
              clamp((face + 0.12) / 1.12) ** 1.35 * (0.35 + 0.85 * band) +
                rim * (1 - n[2]) ** 2 * Math.max(0, face) * 0.45,
            ),
            noise(p, 23),
            clamp((1 - r) * 6 + 0.35),
            px,
            py,
          );
        }
      return;
    }
    const view = isFlat
      ? axes.map((v) => rotate(v, [0, 1, 0], sin(clock * 0.6) * 0.55))
      : axes;
    const project = (v: V, i: number) =>
      view[0][i] * v[0] + view[1][i] * v[1] + view[2][i] * v[2];
    const scale =
      R *
      ([
        "saturn",
        "infinity",
        "knot",
        "galaxy",
        "pipeline",
        "key",
        "bug",
        "dna",
        "image",
        "mobius",
      ].includes(shape)
        ? 0.81
        : 0.94);
    const S = shape === "pipeline" ? Math.min(scale, W / 3.2) : scale;
    const cols = Math.ceil(W / cw),
      rows = Math.ceil(H / ch);
    if (depth.length !== cols * rows) {
      depth = new Float32Array(cols * rows);
      indices = new Int32Array(cols * rows);
    }
    depth.fill(-Infinity);
    const pts = points;
    for (let j = 0; j < pts.length; j++) {
      const p = pts[j].p,
        px = project(p, 0),
        x = Math.floor((cx + px * S) / cw),
        y = Math.floor((cy - project(p, 1) * S) / ch);
      if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
      const i = y * cols + x,
        z = project(p, 2);
      if (z > depth[i]) {
        depth[i] = z;
        indices[i] = j;
      }
    }
    for (let i = 0; i < depth.length; i++) {
      if (depth[i] === -Infinity) continue;
      const { p, n } = pts[indices[i]],
        normal = [project(n, 0), project(n, 1), project(n, 2)];
      const f = noise(p, 3),
        band =
          0.5 +
          0.5 * sin((p[0] + p[1]) * bands * 0.8 + (f - 0.5) * 6 * turbulence);
      const face = dot(normal, sun) * (normal[2] < 0 ? -1 : 1);
      let lum = clamp(
        ambient +
          clamp((face + 0.42) / 1.42) ** 1.2 * (0.55 + 0.6 * band) +
          rim * (1 - Math.abs(normal[2])) ** 2 * 0.18,
      );
      if (shape === "image") {
        const side = p[0] * sun[0] + p[1] * sun[1];
        lum = Math.max(
          0.2,
          clamp(
            0.68 + side * 0.25 - shadow * 0.25 * (1 - side) + (f - 0.5) * 0.3,
          ),
        );
      }
      if (rightShade > 0) {
        const nx = clamp((project(p, 0) * S) / R);
        const side = clamp(nx * 0.5 + 0.5);
        lum *= 1 - clamp(rightShade) * 0.62 * Math.pow(side, 1.5);
      }
      glyph(
        lum,
        noise(p, 23),
        1,
        ((i % cols) + 0.5) * cw,
        (Math.floor(i / cols) + 0.5) * ch,
      );
    }
  }
  function advance(dt: number) {
    clock += dt * spin;
    if (!isFlat) turn(axes[1], spin * 0.25 * dt);
    if (!drag) {
      turn([0, 1, 0], vel[0] * dt);
      turn([1, 0, 0], vel[1] * dt);
      vel = vel.map((v) => v * Math.exp(-dt * 2));
      if (isFlat || shape === "planet") {
        const t = isFlat ? 0 : (tilt * Math.PI) / 180;
        const align = (v: V, target: V, speed: number) => {
          const axis = cross(v, target);
          if (hypot(...axis) > 0.001)
            turn(
              unit(axis),
              Math.acos(Math.max(-1, Math.min(1, dot(v, target)))) * speed * dt,
            );
        };
        if (isFlat) align(axes[2], [0, 0, 1], 1.5);
        align(axes[1], [-sin(t), cos(t), 0], 0.6);
      }
    }
    storms = storms.filter((s) => (s.age += dt) < 9);
  }
  $effect(() => {
    if (!visible || !width || !height) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
  });
  $effect(() => {
    if (!visible || !width || !height) return;
    // Track the initial frame even when motion is disabled.
    if (!Number.isFinite(tilt)) return;
    draw(0);
    if (paused || still) return;
    let last = performance.now(),
      raf = 0;
    function frame(now: number) {
      if (now - last >= 32) {
        const dt = Math.min(0.08, (now - last) / 1000);
        last = now;
        advance(dt);
        draw(dt);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });
  function at(e: PointerEvent) {
    const r = host.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  function down(e: PointerEvent) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      (!draggable && !(clickStorm && shape === "planet"))
    )
      return;
    drag = { id: e.pointerId, p: at(e), moved: 0, t: performance.now() };
    vel = [0, 0];
    host.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!hoverLight && !drag) return;
    pointer = at(e);
    if (!drag || drag.id !== e.pointerId) return;
    const dx = (pointer[0] - drag.p[0]) / radius,
      dy = (pointer[1] - drag.p[1]) / radius;
    const now = performance.now(),
      dt = Math.max(0.016, (now - drag.t) / 1000);
    drag = {
      id: e.pointerId,
      p: pointer,
      moved: drag.moved + hypot(dx, dy),
      t: now,
    };
    if (!draggable) return;
    turn([0, 1, 0], dx);
    turn([1, 0, 0], dy);
    vel = [dx / dt, dy / dt];
    if (still || paused) draw(0);
  }
  function up(e: PointerEvent) {
    if (e.pointerType === "touch") pointer = null;
    if (!drag || drag.id !== e.pointerId) return;
    if (
      shape === "planet" &&
      drag.moved < 0.04 &&
      clickStorm &&
      e.type === "pointerup"
    ) {
      const [px, py] = at(e),
        x = (px - width / 2) / radius,
        y = (height / 2 - py) / radius,
        r = x * x + y * y;
      if (r < 1)
        storms = [
          ...storms.slice(-3),
          { c: toBody([x, y, Math.sqrt(1 - r)]), age: 0 },
        ];
    }
    if (performance.now() - drag.t > 80) vel = [0, 0];
    drag = null;
  }
</script>

<div
  class="shape"
  bind:this={host}
  bind:clientWidth={width}
  bind:clientHeight={height}
  style:background
>
  <canvas
    bind:this={canvas}
    aria-hidden="true"
    style:touch-action={draggable ? "none" : "auto"}
    style:filter={glow
      ? "drop-shadow(0 0 6px rgba(" +
        palette[1].join(",") +
        "," +
        String(clamp(glow)) +
        "))"
      : "none"}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onpointerleave={() => (pointer = null)}
  ></canvas>
  {@render children?.()}
</div>

<style>
  .shape {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    user-select: none;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
</style>
