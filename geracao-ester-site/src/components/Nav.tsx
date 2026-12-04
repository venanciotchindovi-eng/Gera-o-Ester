"use client";
import { useEffect, useState } from "react";

export default function Nav({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <nav className={`nav${open ? " open" : ""}`} aria-label="Principal">
      <a className="btn" href="#cadastro">Quero ser membro</a>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu-links"
              aria-label={open ? "Fechar menu" : "Abrir menu"} onClick={() => setOpen(!open)}>
        <span /><span /><span />
      </button>
      <div id="menu-links" className="links" onClick={() => setOpen(false)}>
        {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
      </div>
    </nav>
  );
}
