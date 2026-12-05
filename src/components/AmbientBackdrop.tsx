import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { ContrastMode } from '../types/nfz';

interface AmbientBackdropProps {
  theme: ContrastMode;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { scrollYProgress } = useScroll();
  const orb1Y = useTransform(scrollYProgress, [0, 1], [0, -260]);
  const orb2Y = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const orb3Y = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const orb1Scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.24, 0.92]);
  const orb2Rotate = useTransform(scrollYProgress, [0, 1], [0, 75]);

  const isHighContrast = theme.startsWith('hc-');
  const isLight = theme === 'crystal-light';

  useEffect(() => {
    if (isHighContrast) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width * 0.5, y: height * 0.3, active: false };
    const particleCount = Math.min(54, Math.max(26, Math.floor(width / 32)));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.3 + Math.random() * 2.1,
      hue: Math.random() > 0.5 ? 198 : 226,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const scrollShift = (window.scrollY || 0) * 0.12;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const py = ((p.y - scrollShift) % height + height) % height;

        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            ctx.beginPath();
            ctx.strokeStyle = isLight
              ? `rgba(28, 63, 138, ${(1 - dist / 170) * 0.16})`
              : `rgba(56, 189, 248, ${(1 - dist / 170) * 0.24})`;
            ctx.lineWidth = 0.85;
            ctx.moveTo(p.x, py);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const qy = ((q.y - scrollShift) % height + height) % height;
          const dist = Math.hypot(p.x - q.x, py - qy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.strokeStyle = isLight
              ? `rgba(37, 99, 235, ${(1 - dist / 135) * 0.08})`
              : `rgba(96, 165, 250, ${(1 - dist / 135) * 0.13})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(p.x, py);
            ctx.lineTo(q.x, qy);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `hsla(${p.hue}, 80%, 42%, 0.28)`
          : `hsla(${p.hue}, 95%, 72%, 0.5)`;
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [isHighContrast, isLight]);

  if (isHighContrast) return null;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Scroll-linked Aurora Mesh Orbs */}
      <motion.div
        style={{ y: orb1Y, scale: orb1Scale }}
        className={`absolute -top-40 -left-32 h-[540px] w-[540px] rounded-full blur-[120px] ${
          isLight ? 'bg-blue-400/25' : 'bg-blue-600/25'
        }`}
      />
      <motion.div
        style={{ y: orb2Y, rotate: orb2Rotate }}
        className={`absolute top-1/4 -right-40 h-[560px] w-[560px] rounded-full blur-[135px] ${
          isLight ? 'bg-cyan-300/30' : 'bg-cyan-500/20'
        }`}
      />
      <motion.div
        style={{ y: orb3Y }}
        className={`absolute -bottom-48 left-1/3 h-[500px] w-[500px] rounded-full blur-[130px] ${
          isLight ? 'bg-indigo-300/25' : 'bg-indigo-600/20'
        }`}
      />
      {/* Subtle Perspective Cyber Grid */}
      <div className="cyber-grid absolute inset-0" />
      {/* Interactive Neural Telemetry Constellation Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-80" />
    </div>
  );
};
