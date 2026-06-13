"use client";
import { useEffect, useRef } from "react";

export default function StarField() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf, w, h;
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const COLORS = ["#ffffff", "#c4a0ff", "#FFD700", "#a3c4a8"];
    const stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.4 + 0.2, a: Math.random(),
      s: Math.random() * 0.01 + 0.002,
      c: COLORS[(Math.random() * COLORS.length) | 0],
    }));
    // nebulosa sutil
    function nebula() {
      const g = ctx.createRadialGradient(w*0.7, h*0.3, 0, w*0.7, h*0.3, w*0.6);
      g.addColorStop(0, "rgba(124,58,237,0.10)");
      g.addColorStop(1, "rgba(124,58,237,0)");
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
      const g2 = ctx.createRadialGradient(w*0.2, h*0.8, 0, w*0.2, h*0.8, w*0.5);
      g2.addColorStop(0, "rgba(163,196,168,0.08)");
      g2.addColorStop(1, "rgba(163,196,168,0)");
      ctx.fillStyle = g2; ctx.fillRect(0,0,w,h);
    }
    function draw() {
      ctx.clearRect(0,0,w,h);
      nebula();
      for (const st of stars) {
        st.a += st.s; if (st.a > 1 || st.a < 0) st.s *= -1;
        ctx.globalAlpha = Math.abs(Math.sin(st.a));
        ctx.fillStyle = st.c;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="fixed inset-0 -z-10 w-full h-full pointer-events-none" />;
}
