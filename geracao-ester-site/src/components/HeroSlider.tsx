"use client";
import { useEffect, useRef, useState } from "react";

export type Slide = {
  id: string; image: string; title: string;
  focus?: string; subtitle?: string | null; buttonLabel?: string | null; buttonUrl?: string | null;
};

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);     // rato ou foco sobre o hero
  const [stopped, setStopped] = useState(false); // botão pausar
  const [reduced, setReduced] = useState(false);
  const startX = useRef<number | null>(null);
  const n = slides.length;
  const go = (k: number) => setI((k + n) % n);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const h = () => setReduced(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  useEffect(() => {
    if (hold || stopped || reduced || n < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(t);
  }, [hold, stopped, reduced, n, i]);

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Destaques"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(i - 1);
        if (e.key === "ArrowRight") go(i + 1);
      }}
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const d = e.changedTouches[0].clientX - startX.current;
        if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1));
        startX.current = null;
      }}
    >
      <div aria-live={hold || stopped ? "polite" : "off"}>
        {slides.map((s, k) => (
          <div key={s.id} className={`slide${k === i ? " active" : ""}`} role="group"
               aria-roledescription="slide" aria-label={`${k + 1} de ${n}`} aria-hidden={k !== i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt="" style={{ objectPosition: s.focus ?? "50% 25%" }} loading={k === 0 ? "eager" : "lazy"} />
            <div className="slide-text">
              <div className="wrap">
                <h2>{s.title}</h2>
                {s.subtitle && <p>{s.subtitle}</p>}
                {s.buttonLabel && s.buttonUrl && (
                  <a className="btn" href={s.buttonUrl} tabIndex={k === i ? 0 : -1}>{s.buttonLabel}</a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {n > 1 && (
        <>
          <button className="arrow prev" aria-label="Slide anterior" onClick={() => go(i - 1)}>‹</button>
          <button className="arrow next" aria-label="Slide seguinte" onClick={() => go(i + 1)}>›</button>
          <div className="hero-ctrl">
            <div className="dots">
              {slides.map((s, k) => (
                <button key={s.id} aria-label={`Ir para o slide ${k + 1}`}
                        aria-current={k === i} className={k === i ? "on" : ""} onClick={() => go(k)} />
              ))}
            </div>
            <button className="pause" onClick={() => setStopped(!stopped)}>
              {stopped ? "Retomar" : "Pausar"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
