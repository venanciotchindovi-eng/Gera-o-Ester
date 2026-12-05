import { supabase, publicImage } from "@/lib/supabase";
import HeroSlider, { type Slide } from "@/components/HeroSlider";
import Counters from "@/components/Counters";
import MembershipForm from "@/components/MembershipForm";
import Extras from "@/components/Extras";
import Nav from "@/components/Nav";
import Gallery from "@/components/Gallery";

export const revalidate = 60; // o conteúdo do painel aparece no site em até 60 s

// Mostrados enquanto o painel não tiver slides publicados
const fallbackSlides: Slide[] = [
  { id: "f1", image: "/hero/lideranca.jpg", focus: "50% 20%", title: "Geração Ester",
    subtitle: "Edificar mulheres para melhor servirem a Deus, as suas famílias, igrejas e a sociedade.",
    buttonLabel: "Quero ser membro", buttonUrl: "#cadastro" },
  { id: "f2", image: "/hero/oracao.jpg", focus: "50% 40%", title: "Uma comunidade que ora",
    subtitle: "Mulheres de várias igrejas, unidas pelo espírito de oração.",
    buttonLabel: "Conhecer a Geração Ester", buttonUrl: "#sobre" },
  { id: "f3", image: "/hero/danca.jpg", focus: "50% 50%", title: "Um só propósito, muitas igrejas",
    subtitle: "Oração e amor ao próximo em movimento, de Angola para o mundo.",
    buttonLabel: "Ver o que fazemos", buttonUrl: "#atividades" },
  { id: "f4", image: "/hero/adoracao.jpg", focus: "50% 30%", title: "Fé em ação",
    subtitle: "Oração e amor ao próximo colocados em prática.",
    buttonLabel: "Como participar", buttonUrl: "#participar" },
  { id: "f5", image: "/hero/abraco.jpg", focus: "50% 45%", title: "Formadas para servir",
    subtitle: "No centro de formação aprendemos para servir melhor nas igrejas, comunidades e lares.",
    buttonLabel: "Ver a formação", buttonUrl: "#formacao" },
];

const pillars = [
  { t: "Fé em ação", d: "Oração e amor ao próximo colocados em prática." },
  { t: "Identidade antes da visibilidade", d: "Mulheres firmadas em quem são em Deus." },
  { t: "Inspirando mulheres em Deus", d: "Formação para servir melhor igrejas, comunidades e lares." },
];

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Luanda" });

export default async function Home() {
  const since = new Date(Date.now() - 864e5).toISOString();
  const [hero, stats, settings, events, gallery, countries, provinces, churches] = await Promise.all([
    supabase.from("hero_slides").select("*").eq("is_published", true).order("sort_order").order("created_at"),
    supabase.from("public_stats").select("*").maybeSingle(),
    supabase.from("site_settings").select("*").maybeSingle(),
    supabase.from("events").select("id,title,description,location,starts_at,cover_url")
      .eq("status", "publicado").gte("starts_at", since).order("starts_at").limit(3),
    supabase.from("gallery_images").select("id,title,caption,image_path")
      .eq("is_published", true).order("sort_order").order("created_at", { ascending: false }).limit(12),
    supabase.from("countries").select("id,name,iso_code").order("name"),
    supabase.from("provinces").select("id,country_id,name").order("name"),
    supabase.from("churches").select("id,name,country_id,province_id").eq("active", true).order("name"),
  ]);

  const slides: Slide[] = hero.data?.length
    ? hero.data.map((s) => ({
        id: s.id, image: publicImage("hero", s.image_path), title: s.title,
        subtitle: s.subtitle, buttonLabel: s.button_label, buttonUrl: s.button_url,
      }))
    : fallbackSlides;

  const st = stats.data;
  const cfg = settings.data ?? {};
  const wa = cfg.whatsapp ? String(cfg.whatsapp).replace(/\D/g, "") : "";
  const evs = events.data ?? [];
  const imgs = gallery.data ?? [];
  const socials = [["Facebook", cfg.facebook_url], ["Instagram", cfg.instagram_url], ["YouTube", cfg.youtube_url], ["TikTok", cfg.tiktok_url]]
    .filter(([, url]) => url);

  return (
    <>
      <header className="site-header">
        <div className="wrap bar">
          <a className="brand" href="#top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt="" width={44} height={44} /> Geração Ester
          </a>
          <Nav links={[
            { href: "#sobre", label: "Sobre" },
            { href: "#atividades", label: "Atividades" },
            { href: "#formacao", label: "Formação" },
            ...(evs.length > 0 ? [{ href: "#eventos", label: "Eventos" }] : []),
            ...(imgs.length > 0 ? [{ href: "#galeria", label: "Galeria" }] : []),
            { href: "#perguntas", label: "Perguntas" },
            { href: "#contacto", label: "Contacto" },
          ]} />
        </div>
      </header>

      <main id="top">
        <h1 className="sr-only">Geração Ester</h1>
        <HeroSlider slides={slides} />

        {st && st.members > 0 && (
          <div className="stats-band dark"><div className="wrap">
            <Counters items={[
              { label: "Membros", value: st.members }, { label: "Países", value: st.countries },
              { label: "Províncias", value: st.provinces }, { label: "Igrejas", value: st.churches },
              { label: "Alunas em formação", value: st.students },
            ]} />
          </div></div>
        )}

        <section id="sobre" className="block"><div className="wrap reveal">
          <div className="split">
            <div>
              <h2>Mulheres movidas pela oração e pelo amor ao próximo</h2>
              <p className="lead">A Geração Ester reúne mulheres cristãs de várias igrejas e províncias de Angola, e também de países da Europa e da América, com um objetivo: edificar mulheres para melhor servirem a Deus, as suas famílias, igrejas e a sociedade.</p>
              <a className="btn" href="#cadastro">Quero ser membro</a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="photo" src="/img/abraco-cor.jpg" alt="" loading="lazy" />
          </div>
          <div className="cards pillars">
            {pillars.map((p) => (<article className="card" key={p.t}><h3>{p.t}</h3><p>{p.d}</p></article>))}
          </div>
        </div></section>

        <section id="atividades" className="block soft"><div className="wrap reveal">
          <h2>O que fazemos</h2>
          <p className="lead">Vivemos a fé em comunidade, com encontros, formação e serviço.</p>
          <div className="cards four">
            {[
              ["Oração", "Reunimo-nos em oração, movidas pelo mesmo espírito, mulheres de diversas igrejas."],
              ["Amor ao próximo", "Servimos as nossas famílias, igrejas e comunidades."],
              ["Conferências e fóruns", "Realizamos conferências e fóruns cristãos, como a Conferência Provincial do Namibe."],
              ["Formação", "O nosso centro de formação tem aulas de diversas disciplinas para preparar mulheres a servir melhor."],
            ].map(([t, d]) => (<article className="card accent" key={t}><h3>{t}</h3><p>{d}</p></article>))}
          </div>
        </div></section>

        <section id="formacao" className="band dark"><div className="wrap reveal">
          <h2>Centro de formação</h2>
          <p className="lead">Aulas de diversas disciplinas para formar mulheres que servem melhor nas suas igrejas, comunidades e lares.</p>
          <a className="btn light" href="#cadastro">Quero fazer parte</a>
        </div></section>

        <section id="participar" className="block"><div className="wrap reveal">
          <h2>Como participar</h2>
          <ol className="steps">
            {[
              ["Preenche o cadastro", "Usa o formulário no fim desta página."],
              ["A equipa analisa", "A nossa equipa analisa o teu pedido."],
              ["Entras na comunidade", "Depois de aprovada, passas a fazer parte da Geração Ester."],
            ].map(([t, d]) => (<li key={t}><h3>{t}</h3><p>{d}</p></li>))}
          </ol>
        </div></section>

        {evs.length > 0 && (
          <section id="eventos" className="block"><div className="wrap reveal">
            <h2>Próximos eventos</h2>
            <div className="cards">
              {evs.map((e) => (
                <article className="card" key={e.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {e.cover_url && <img className="cover" src={e.cover_url} alt="" loading="lazy" />}
                  <h3>{e.title}</h3>
                  <p><strong>{fmt(e.starts_at)}</strong>{e.location ? ` · ${e.location}` : ""}</p>
                  {e.description && <p>{e.description}</p>}
                </article>
              ))}
            </div>
          </div></section>
        )}

        {imgs.length > 0 && (
          <section id="galeria" className="block soft"><div className="wrap reveal">
            <h2>Galeria</h2>
            <Gallery images={imgs.map((g) => ({
              id: g.id, src: publicImage("gallery", g.image_path), alt: g.caption ?? g.title ?? "",
            }))} />
          </div></section>
        )}

        <section id="perguntas" className="block soft"><div className="wrap narrow reveal">
          <h2>Perguntas frequentes</h2>
          {[
            ["Quem pode fazer parte?", "Mulheres cristãs que se identificam com o nosso propósito."],
            ["Preciso de ser de uma igreja específica?", "Não. A comunidade reúne mulheres de diversas igrejas."],
            ["Posso participar se viver fora de Angola?", "Sim. Já fazem parte mulheres de países da Europa e da América. No cadastro escolhes o teu país."],
            ["Como funciona o cadastro?", "Preenches o formulário no fim desta página, aceitas o tratamento dos teus dados e a nossa equipa analisa o pedido."],
            ["Como funciona o centro de formação?", "É um espaço de aulas em diversas disciplinas para formar mulheres a servir melhor. Segue este site e as nossas redes para saberes das novidades."],
          ].map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}
        </div></section>

        <section id="cadastro" className="block"><div className="wrap narrow reveal">
          <h2>Quero ser membro</h2>
          <p className="lead">Preenche o formulário. A nossa equipa analisa o teu pedido e confirma a tua entrada.</p>
          <MembershipForm countries={countries.data ?? []} provinces={provinces.data ?? []} churches={churches.data ?? []} />
        </div></section>
      </main>

      <footer id="contacto" className="dark">
        <div className="wrap foot">
          <div>
            <h2 className="foot-title">Contacto</h2>
            <p>{cfg.tagline ?? "Edificar mulheres para melhor servirem a Deus."}</p>
          </div>
          <ul className="contacts">
            {cfg.phone && <li>Telefone: <a href={`tel:${cfg.phone}`}>{cfg.phone}</a></li>}
            {cfg.email && <li>Email: <a href={`mailto:${cfg.email}`}>{cfg.email}</a></li>}
            {(cfg.address || cfg.city) && <li>{[cfg.address, cfg.city].filter(Boolean).join(", ")}</li>}
            {socials.map(([name, url]) => (<li key={name}><a href={url}>{name}</a></li>))}
          </ul>
        </div>
        {cfg.map_embed_url && (
          <div className="wrap"><iframe className="map" title="Localização" src={cfg.map_embed_url} loading="lazy" /></div>
        )}
        <p className="copy">© {new Date().getFullYear()} Geração Ester. Todos os direitos reservados.</p>
      </footer>

      {wa && <a className="wa" href={`https://wa.me/${wa}`}>Fala connosco no WhatsApp</a>}
      <Extras />
    </>
  );
}
