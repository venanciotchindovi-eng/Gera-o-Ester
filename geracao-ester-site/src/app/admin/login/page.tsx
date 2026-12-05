"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) router.replace("/admin"); });
  }, [router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true); setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")).trim(), password: String(f.get("password")),
    });
    if (error) {
      const m = error.message.toLowerCase();
      setError(m.includes("invalid login") ? "Email ou palavra-passe incorretos."
        : m.includes("not confirmed") ? "Este email ainda não foi confirmado."
        : m.includes("rate") ? "Demasiadas tentativas. Espera um minuto e tenta de novo."
        : "Não foi possível entrar. Tenta novamente.");
      setLoading(false); return;
    }
    router.replace("/admin");
  }

  return (
    <main className="adm-center">
      <form className="adm-card" onSubmit={onSubmit}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="adm-logo" src="/logo.jpg" alt="" width={64} height={64} />
        <h1>Painel da Geração Ester</h1>
        <p>Entra com a tua conta para continuar.</p>
        <div className="adm-field"><label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="username" /></div>
        <div className="adm-field"><label htmlFor="password">Palavra-passe</label>
          <div className="pw">
            <input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" />
            <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Ocultar" : "Mostrar"}</button>
          </div></div>
        {error && <p className="msg error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={loading}>{loading ? "A entrar…" : "Entrar"}</button>
      </form>
    </main>
  );
}
