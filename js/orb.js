/* Seed, projection, orbit tracks and palette match the original 1,440-node animation.
   The on-screen surface is transparent. PNG exports get their own opaque background. */
(() => {
  "use strict";
  const canvas = document.getElementById("orb");
  const scene = document.getElementById("scene");
  const controls = document.querySelector(".orb-tools");
  const pauseButton = document.getElementById("pause");
  const context = canvas.getContext("2d");
  if (!context) {
    canvas.hidden = controls.hidden = true;
    scene.querySelector("img").hidden = false;
    return;
  }
  const tau = 2 * Math.PI;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const palette = ["106,185,236", "235,194,91", "241,99,118"];
  const modes = {
    network: ["Network overview", "Drag or use the arrow keys to orbit."],
    clusters: ["Linked wallet clusters", "Gold nodes highlight sample relationships."],
    risk: ["Risk layer", "Red nodes highlight illustrative flags."]
  };
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let seed = 183;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const count = 1440;
  const nodes = Array.from({length: count}, (_, index) => {
    const y = 1 - 2 * (index + .5) / count;
    const ring = Math.sqrt(1 - y * y);
    const angle = index * goldenAngle;
    const depth = .76 + random() * .24;
    const x = Math.cos(angle) * ring;
    const z = Math.sin(angle) * ring;
    const linked = (x < -.14 && y > -.42) || (z > .44 && y < -.37);
    return {
      x: x * depth, y: y * depth, z: z * depth, depth, index,
      group: linked ? 1 : index % 47 === 0 ? 2 : 0,
      size: .7 + random() * 1.45, phase: random() * tau
    };
  });

  // Short local edges connect neighbours on the sphere and survive rotations.
  const edges = [];
  for (let i = 0; i < count; i += 2) {
    const node = nodes[i];
    let best = -1;
    let shortest = Infinity;
    for (let j = Math.max(0, i - 65); j < Math.min(count, i + 66); j++) {
      if (i === j) continue;
      const other = nodes[j];
      const distance = (node.x - other.x) ** 2 + (node.y - other.y) ** 2 + (node.z - other.z) ** 2;
      if (distance < shortest) { best = j; shortest = distance; }
    }
    edges.push([i, best]);
  }
  let yaw = .18, pitch = -.16;
  let mode = "network", paused = motion.matches, visible = true;
  let width = 0, height = 0, elapsed = 0, frame = 0, previousTime = null;
  let drag = null, pointer = null, hoveredIndex;

  function describe(node) {
    const [title, detail] = node
      ? ["Sample node " + String(node.index + 1).padStart(3, "0"), ["Independent wallet", "Linked wallet cluster", "Illustrative risk flag"][node.group]]
      : modes[mode];
    document.getElementById("scene-title").textContent = title;
    document.getElementById("scene-description").textContent = detail;
  }
  function line(ctx, x1, y1, x2, y2, color, weight) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke();
  }
  function dot(ctx, x, y, radius, fill) {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, tau); ctx.fillStyle = fill; ctx.fill();
  }
  function tracks(ctx, cx, cy, radius) {
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.18);
    glow.addColorStop(0, "rgba(76,155,255,.30)");
    glow.addColorStop(.28, "rgba(36,82,164,.20)");
    glow.addColorStop(.7, "rgba(17,40,84,.13)");
    glow.addColorStop(1, "rgba(8,13,21,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 2 * cx, 2 * cy);
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath(); ctx.arc(0, 0, radius * i / 4, 0, tau);
      ctx.strokeStyle = "rgba(93,136,190,.13)"; ctx.lineWidth = .7;
      ctx.setLineDash(i === 4 ? [2, 7] : []); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < 3; i++) {
      const tilt = i * Math.PI / 3 + .3;
      const start = elapsed * .00012 + i;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.11, radius * .34, tilt, 0, tau);
      ctx.strokeStyle = "rgba(89,139,208,.22)"; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.13, radius * .34, tilt, start, start + .64);
      ctx.strokeStyle = i === 1 ? "rgba(245,202,108,.8)" : "rgba(97,174,255,.65)";
      ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.restore();
    line(ctx, cx - radius * 1.16, cy, cx + radius * 1.16, cy, "rgba(91,129,183,.12)", .7);
    line(ctx, cx, cy - radius * 1.16, cx, cy + radius * 1.16, "rgba(91,129,183,.12)", .7);
  }
  function draw(ctx, w, h, exporting = false) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, size = Math.min(w, h);
    if (exporting) { ctx.fillStyle = "#080e19"; ctx.fillRect(0, 0, w, h); }
    tracks(ctx, cx, cy, size * .42);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const points = nodes.map(node => {
      const x = node.x * cosY + node.z * sinY;
      const zBefore = -node.x * sinY + node.z * cosY;
      const y = node.y * cosP - zBefore * sinP;
      const z = node.y * sinP + zBefore * cosP;
      const scale = 1 / (1 - z * .23);
      let intensity = 1;
      if (mode === "clusters" && node.group !== 1) intensity = .23;
      if (mode === "risk") intensity = [.12, .37, 1][node.group];
      return {x: cx + x * size * .405 * scale, y: cy + y * size * .405 * scale, z, scale, node, intensity};
    });
    for (const point of points) {
      const hub = .13 + point.node.depth * .27;
      const opacity = (.045 + .17 * (point.z + 1) / 2) * point.intensity;
      line(ctx, cx + (point.x - cx) * hub, cy + (point.y - cy) * hub, point.x, point.y,
        "rgba(" + palette[point.node.group] + "," + opacity + ")", .65);
    }
    for (const [i, j] of edges) {
      const a = points[i], b = points[j];
      const opacity = (.07 + .10 * (a.z + 1) / 2) * a.intensity;
      line(ctx, a.x, a.y, b.x, b.y, "rgba(" + palette[a.node.group] + "," + opacity + ")", .65);
    }
    let nearest = null, minimum = 100;
    for (const point of points.sort((a, b) => a.z - b.z)) {
      const {x, y, node} = point, color = palette[node.group];
      const depth = (point.z + 1) / 2;
      const pulse = motion.matches ? 1 : .86 + .14 * Math.sin(elapsed * .002 + node.phase);
      const alpha = (.36 + .64 * depth) * point.intensity * pulse;
      const radius = node.size * point.scale * (.65 + .55 * depth) * (mode === "risk" && node.group === 2 ? 1.75 : 1);
      dot(ctx, x, y, radius, "rgba(" + color + "," + alpha + ")");
      if (depth > .5) {
        dot(ctx, x, y, radius * 3.3, "rgba(" + color + "," + alpha * .085 + ")");
        if (node.index % 11 === 0) dot(ctx, x - radius * .12, y - radius * .12, Math.max(.5, radius * .38), "rgba(235,247,255," + alpha * .9 + ")");
      }
      if (!exporting && pointer && !drag) {
        const distance = (x - pointer.x) ** 2 + (y - pointer.y) ** 2;
        if (distance < minimum) { nearest = point; minimum = distance; }
      }
    }
    if (nearest) {
      ctx.beginPath(); ctx.arc(nearest.x, nearest.y, 7, 0, tau);
      ctx.strokeStyle = "#e5efff"; ctx.lineWidth = 1; ctx.stroke();
      line(ctx, nearest.x, nearest.y, nearest.x + 20, nearest.y - 14, "#8bb6ed", .8);
    }
    if (!exporting && nearest?.node.index !== hoveredIndex) {
      hoveredIndex = nearest?.node.index;
      describe(nearest?.node);
    }
    if (!motion.matches) {
      ctx.beginPath(); ctx.arc(cx, cy, size * .42 * 1.07, elapsed * .00023, elapsed * .00023 + .45);
      ctx.strokeStyle = "rgba(113,177,255,.63)"; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  function paint() { draw(context, width, height); }
  function resize() {
    const bounds = scene.getBoundingClientRect();
    width = bounds.width; height = bounds.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (previousTime === null) previousTime = now;
    const delta = now - previousTime;
    if (delta < 1000 / 30) return;
    previousTime = now;
    const step = Math.min(delta, 60);
    elapsed += step;
    if (!drag && !pointer) yaw += step * .00015;
    paint();
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    previousTime = null;
    pauseButton.textContent = paused ? "Resume" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  new ResizeObserver(resize).observe(scene);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMotion(); }).observe(scene);
  document.addEventListener("visibilitychange", syncMotion);
  motion.addEventListener("change", () => { paused = motion.matches; paint(); syncMotion(); });
  pauseButton.addEventListener("click", () => { paused = !paused; syncMotion(); });
  document.getElementById("reset").addEventListener("click", () => {
    yaw = .18; pitch = -.16; pointer = null; describe(); paint();
  });
  document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => {
    mode = button.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    pointer = null; describe(); paint();
  }));
  function adjustPitch(delta) { pitch = Math.max(-1.4, Math.min(1.4, pitch + delta)); }
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {x: event.clientX, y: event.clientY, id: event.pointerId};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!event.isPrimary) return;
    const bounds = canvas.getBoundingClientRect();
    pointer = {x: event.clientX - bounds.left, y: event.clientY - bounds.top};
    if (drag?.id === event.pointerId) {
      yaw += (event.clientX - drag.x) * .007;
      adjustPitch((event.clientY - drag.y) * .007);
      drag.x = event.clientX; drag.y = event.clientY;
    }
    if (paused) paint();
  });
  canvas.addEventListener("lostpointercapture", event => {
    drag = null;
    if (event.pointerType !== "mouse") pointer = null;
    if (paused) paint();
  });
  canvas.addEventListener("pointerleave", () => { pointer = null; if (paused) paint(); });
  canvas.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "ArrowLeft") yaw -= .12;
    if (event.key === "ArrowRight") yaw += .12;
    if (event.key === "ArrowUp") adjustPitch(-.12);
    if (event.key === "ArrowDown") adjustPitch(.12);
    paint();
  });
  document.getElementById("export4k").addEventListener("click", () => {
    const out = document.createElement("canvas");
    out.width = 3840; out.height = 2160;
    const pen = out.getContext("2d");
    pen.scale(3, 3);
    draw(pen, 1280, 720, true);
    pen.fillStyle = "#d8e7ff"; pen.font = "bold 16px monospace";
    pen.fillText("QUANTUMORB / ENTITY MAP", 33, 37);
    pen.fillStyle = "#9baecb"; pen.font = "10px monospace";
    pen.fillText("ILLUSTRATIVE WALLET NETWORK", 33, 54);
    out.toBlob(blob => {
      if (!blob) {
        window.dispatchEvent(new CustomEvent("orb-notice", {detail: "Export unavailable"}));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = "quantumorb-entity-map-4k.png";
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }, "image/png");
  });
  resize();
  syncMotion();
})();
