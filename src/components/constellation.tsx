"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#8052ff", "#ffb829", "#15846e", "#ff4d8d", "#4c8dff", "#c084fc", "#2ee6c8", "#ff7a45"];

type Particle = {
  x: number;
  y: number;
  size: number;
  rotation: number;
  spin: number;
  color: string;
  alpha: number;
  phase: number;
  drift: number;
};

function brainDensity(nx: number, ny: number): number {
  const x = (nx - 0.52) * 2;
  const y = (ny - 0.48) * 2;
  const main = (x * x) / 0.82 + (y * y) / 0.5;
  const bumpX = (x - 0.38) / 0.36;
  const bumpY = (y - 0.38) / 0.3;
  const frontX = (x + 0.12) / 0.62;
  const frontY = (y + 0.28) / 0.4;
  return (
    Math.exp(-main * 1.2) * 0.95 +
    Math.exp(-(bumpX * bumpX + bumpY * bumpY) * 2.1) * 0.5 +
    Math.exp(-(frontX * frontX + frontY * frontY) * 1.35) * 0.4
  );
}

function makeParticles(width: number, height: number, mode: "hero" | "ambient"): Particle[] {
  const particles: Particle[] = [];
  const count = mode === "hero" ? 340 : 56;
  let attempts = 0;
  while (particles.length < count && attempts < count * 40) {
    attempts += 1;
    const nx = Math.random();
    const ny = Math.random();
    const density = mode === "hero" ? brainDensity(nx, ny) : 0.18;
    const ambient = mode === "hero" && Math.random() < 0.08;
    if (!ambient && Math.random() > density) continue;
    particles.push({
      x: nx * width,
      y: ny * height,
      size: mode === "hero" ? 2.4 + Math.random() * 5.5 : 2 + Math.random() * 3,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.35,
      color: COLORS[particles.length % COLORS.length],
      alpha: ambient ? 0.28 + Math.random() * 0.25 : mode === "hero" ? 0.55 + Math.random() * 0.45 : 0.22 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      drift: mode === "hero" ? 4 + Math.random() * 10 : 8 + Math.random() * 18,
    });
  }
  return particles;
}

function draw(ctx: CanvasRenderingContext2D, particles: Particle[], time: number) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const seconds = time / 1000;
  for (const particle of particles) {
    const x = particle.x + Math.sin(seconds * 0.35 + particle.phase) * particle.drift;
    const y = particle.y + Math.cos(seconds * 0.28 + particle.phase) * particle.drift * 0.8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(particle.rotation + seconds * particle.spin);
    ctx.beginPath();
    ctx.moveTo(0, -particle.size);
    ctx.lineTo(particle.size * 0.88, particle.size * 0.55);
    ctx.lineTo(-particle.size * 0.88, particle.size * 0.55);
    ctx.closePath();
    ctx.strokeStyle = particle.color;
    ctx.globalAlpha = particle.alpha;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function Constellation({
  mode = "hero",
  className,
}: {
  mode?: "hero" | "ambient";
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles: Particle[] = [];
    let frame = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const width = mode === "ambient" ? window.innerWidth : parent?.clientWidth || 480;
      const height = mode === "ambient" ? window.innerHeight : parent?.clientHeight || 520;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * ratio));
      canvas.height = Math.max(1, Math.floor(height * ratio));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = makeParticles(width, height, mode);
      draw(context, particles, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (mode === "ambient") window.addEventListener("resize", resize);
    else if (canvas.parentElement) observer.observe(canvas.parentElement);

    if (!reduced) {
      const tick = (time: number) => {
        draw(context, particles, time);
        frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
