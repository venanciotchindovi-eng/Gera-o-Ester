"use client";
import { useEffect, useRef, useState } from "react";

export default function Counters({ items }: { items: { label: string; value: number }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(1); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min((t - t0) / 1400, 1);
        setP(1 - Math.pow(1 - k, 3));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="stats">
      {items.map((it) => (
        <div key={it.label}>
          <strong>{Math.round(it.value * p)}</strong>
          <span>{it.label}</span>
        </div>
      ))}
    </div>
  );
}
