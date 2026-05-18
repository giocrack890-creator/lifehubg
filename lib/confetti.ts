/** Confetti ligero sin dependencias externas */
export function fireConfetti(opts?: { particleCount?: number; origin?: { y: number } }) {
  if (typeof window === "undefined") return;

  const count = opts?.particleCount ?? 120;
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const originY = (opts?.origin?.y ?? 0.6) * canvas.height;
  const colors = ["#6366f1", "#ec4899", "#22c55e", "#f59e0b", "#3b82f6", "#a855f7"];

  const particles = Array.from({ length: count }, () => ({
    x: canvas.width * (0.3 + Math.random() * 0.4),
    y: originY,
    vx: (Math.random() - 0.5) * 10,
    vy: Math.random() * -12 - 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1,
    size: 4 + Math.random() * 4,
  }));

  let frame = 0;
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.life -= 0.012;
      if (p.life <= 0) continue;
      alive = true;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }

    frame += 1;
    if (alive && frame < 100) requestAnimationFrame(tick);
    else canvas.remove();
  };

  requestAnimationFrame(tick);
}
