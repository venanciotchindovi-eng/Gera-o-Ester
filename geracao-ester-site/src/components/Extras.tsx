"use client";
import { useEffect, useState } from "react";

// Entrada de secções (uma vez), cabeçalho que encolhe e botão "voltar ao topo"
export default function Extras() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => (reduced ? el.classList.add("in") : io.observe(el)));
    const onScroll = () => {
      root.dataset.scrolled = window.scrollY > 40 ? "1" : "0";
      setShow(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  return (
    <button type="button" className={`totop${show ? " show" : ""}`} aria-label="Voltar ao topo"
            tabIndex={show ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑</button>
  );
}
