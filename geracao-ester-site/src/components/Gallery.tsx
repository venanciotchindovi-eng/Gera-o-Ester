"use client";
import { useRef, useState } from "react";

export type GalleryImage = { id: string; src: string; alt: string };

// Usa o <dialog> nativo: o foco fica preso lá dentro, Esc fecha e o foco volta à foto aberta.
export default function Gallery({ images }: { images: GalleryImage[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const n = images.length;
  const step = (d: number) => setI((x) => (x + d + n) % n);
  const open = (k: number) => { setI(k); dlg.current?.showModal(); };
  const cur = images[i];

  return (
    <>
      <div className="gallery">
        {images.map((g, k) => (
          <figure key={g.id}>
            <button type="button" onClick={() => open(k)}
                    aria-label={`Ampliar foto ${k + 1} de ${n}${g.alt ? `: ${g.alt}` : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt="" loading="lazy" />
            </button>
          </figure>
        ))}
      </div>

      <dialog ref={dlg} className="lightbox" aria-label="Galeria de fotografias"
              onClick={(e) => { if (e.target === e.currentTarget) dlg.current?.close(); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") step(-1);
                if (e.key === "ArrowRight") step(1);
              }}>
        <figure className="lb-fig">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={cur.id} src={cur.src} alt={cur.alt} />
          <figcaption>{cur.alt ? `${cur.alt} · ` : ""}{i + 1} de {n}</figcaption>
        </figure>
        <button className="lb-btn lb-close" aria-label="Fechar" onClick={() => dlg.current?.close()}>×</button>
        {n > 1 && (
          <>
            <button className="lb-btn lb-prev" aria-label="Foto anterior" onClick={() => step(-1)}>‹</button>
            <button className="lb-btn lb-next" aria-label="Foto seguinte" onClick={() => step(1)}>›</button>
          </>
        )}
      </dialog>
    </>
  );
}
