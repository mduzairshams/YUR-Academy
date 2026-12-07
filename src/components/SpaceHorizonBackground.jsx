"use client";

import { useEffect, useRef } from "react";

export function SpaceHorizonBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let width = 0;
    let height = 0;
    let stars = [];
    let rafId = 0;

    const createStars = (w, h) => {
      const count = w < 768 ? 80 : 138;
      const list = [];
      for (let i = 0; i < count; i += 1) {
        const isPeriwinkle = Math.random() > 0.65;
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() > 0.86 ? 2 : 1,
          baseAlpha: 0.25 + Math.random() * 0.65,
          twinkleSpeed: 0.008 + Math.random() * 0.018,
          twinklePhase: Math.random() * Math.PI * 2,
          driftSpeed: 0.04 + Math.random() * 0.1,
          color: isPeriwinkle ? "199, 210, 254" : "255, 255, 255",
        });
      }
      return list;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        ctx.fillStyle = `rgba(${s.color}, ${s.baseAlpha.toFixed(3)})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
    };

    resize();

    if (reducedMotionQuery.matches) {
      drawStaticFrame();
      window.addEventListener("resize", resize, { passive: true });
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    let frame = 0;
    const animate = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.y -= s.driftSpeed;
        if (s.y < -2) {
          s.y = height + 2;
          s.x = Math.random() * width;
        }

        const osc = Math.sin(frame * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.max(0.08, Math.min(1, s.baseAlpha + osc * 0.25));

        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      rafId = requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#06070D]"
    >
      {/* Nebula Cloud 1 (Indigo Mist) */}
      <div
        className="animate-nebula-1 absolute -top-[18%] left-[10%] h-[72vw] max-h-[760px] w-[72vw] max-w-[760px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, rgba(99, 102, 241, 0.04) 45%, transparent 72%)",
        }}
      />

      {/* Nebula Cloud 2 (Soft Violet Mist) */}
      <div
        className="animate-nebula-2 absolute top-[18%] -right-[10%] h-[68vw] max-h-[720px] w-[68vw] max-w-[720px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.10) 0%, rgba(139, 92, 246, 0.03) 48%, transparent 72%)",
        }}
      />

      {/* Subtle Lower Horizon Atmospheric Haze */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42vh]"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 100%, rgba(99, 102, 241, 0.16) 0%, rgba(139, 92, 246, 0.07) 45%, transparent 78%)",
        }}
      />

      {/* Animated Starfield Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Glowing Planetary Horizon Dome */}
      <div
        className="animate-horizon-pulse absolute left-1/2 top-[calc(100dvh-105px)] h-[220vw] w-[220vw] -translate-x-1/2 rounded-full bg-[#05060B] sm:top-[calc(100dvh-145px)] sm:h-[175vw] sm:w-[175vw] lg:top-[calc(100dvh-180px)] lg:h-[150vw] lg:w-[150vw]"
        style={{
          borderTop: "1px solid rgba(165, 180, 252, 0.6)",
          boxShadow:
            "0 -8px 40px rgba(129, 140, 248, 0.45), 0 -2px 12px rgba(224, 231, 255, 0.8), inset 0 12px 45px rgba(99, 102, 241, 0.35)",
        }}
      />
    </div>
  );
}
