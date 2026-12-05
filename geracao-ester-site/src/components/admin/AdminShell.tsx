"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Profile = { full_name: string | null; role: string; active: boolean };

const roleLabel: Record<string, string> = {
  super_admin: "Super administradora", secretaria: "Secretaria",
  coordenadora_provincial: "Coordenadora provincial", professora: "Professora",
};
const ALL = ["super_admin", "secretaria", "coordenadora_provincial", "professora"];
const items = [
  { href: "/admin", label: "Dashboard", roles: ALL, ready: true },
  { href: "/admin/cadastros", label: "Cadastros", roles: ["super_admin", "secretaria", "coordenadora_provincial"], ready: false },
  { href: "/admin/membros", label: "Membros", roles: ["super_admin", "secretaria", "coordenadora_provincial"], ready: false },
  { href: "/admin/conteudo", label: "Conteúdo", roles: ["super_admin", "secretaria", "coordenadora_provincial"], ready: false },
  { href: "/admin/escola", label: "Escola", roles: ALL, ready: false },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState<"loading" | "ready" | "blocked">("loading");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.replace("/admin/login"); return; }
      const { data } = await supabase.from("profiles").select("full_name,role,active").eq("id", session.user.id).maybeSingle();
      if (!alive) return;
      setProfile(data);
      setState(data?.active ? "ready" : "blocked");
    })();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_OUT") router.replace("/admin/login");
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, [router]);

  const signOut = async () => { await supabase.auth.signOut(); router.replace("/admin/login"); };

  if (state === "loading") return <div className="adm-center" role="status">A carregar…</div>;
  if (state === "blocked") {
    return (
      <div className="adm-center"><div className="adm-card">
        <h1>Acesso pendente</h1>
        <p>A tua conta ainda não está ativa. Pede a uma super administradora para a ativar.</p>
        <button className="btn" onClick={signOut}>Sair</button>
      </div></div>
    );
  }

  const role = profile?.role ?? "";
  return (
    <>
      <header className="adm-top">
        <span className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="" width={36} height={36} /> Painel
        </span>
        <div className="adm-user">
          <span className="who"><strong>{profile?.full_name}</strong><small>{roleLabel[role] ?? role}</small></span>
          <button className="adm-out" onClick={signOut}>Sair</button>
        </div>
      </header>
      <div className="adm">
        <nav className="adm-nav" aria-label="Painel">
          {items.filter((i) => i.roles.includes(role)).map((i) =>
            i.ready ? (
              <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>{i.label}</Link>
            ) : (
              <span key={i.href} className="soon" aria-disabled="true">{i.label}<small>em breve</small></span>
            )
          )}
        </nav>
        <main className="adm-main">{children}</main>
      </div>
    </>
  );
}
