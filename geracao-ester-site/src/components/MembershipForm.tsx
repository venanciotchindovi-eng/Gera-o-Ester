"use client";
import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Country = { id: number; name: string; iso_code: string | null };
type Province = { id: number; country_id: number; name: string };
type Church = { id: string; name: string; country_id: number; province_id: number | null };

export default function MembershipForm(props: { countries: Country[]; provinces: Province[]; churches: Church[] }) {
  const { countries, provinces, churches } = props;
  const [countryId, setCountryId] = useState(countries.find((c) => c.iso_code === "AO")?.id ?? countries[0]?.id ?? 0);
  const [provinceId, setProvinceId] = useState("");
  const [churchId, setChurchId] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const provs = useMemo(() => provinces.filter((p) => p.country_id === countryId), [provinces, countryId]);
  const chs = useMemo(
    () => churches.filter((c) => c.country_id === countryId && (!provinceId || c.province_id === Number(provinceId))),
    [churches, countryId, provinceId]
  );
  const showOther = chs.length === 0 || churchId === "outra";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("website")) { setStatus("done"); return; } // campo-armadilha anti-spam
    setStatus("loading");
    const v = (k: string) => String(f.get(k) ?? "").trim() || null;
    const { error } = await supabase.from("membership_requests").insert({
      full_name: v("full_name"), phone: v("phone"), email: v("email"), birth_date: v("birth_date"),
      country_id: countryId, province_id: provinceId ? Number(provinceId) : null, city: v("city"),
      church_id: churchId && churchId !== "outra" ? churchId : null,
      church_other: showOther ? v("church_other") : null,
      motivation: v("motivation"), consent_given: f.get("consent") === "on",
    });
    setStatus(error ? "error" : "done");
  }

  if (status === "done") {
    return (
      <div className="msg ok" role="status">
        <strong>Pedido enviado.</strong> Obrigada por querer fazer parte da Geração Ester. A nossa equipa vai analisar o teu pedido.
      </div>
    );
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <div className="hp" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="full"><label htmlFor="full_name">Nome completo</label>
        <input id="full_name" name="full_name" required minLength={3} maxLength={150} autoComplete="name" /></div>
      <div><label htmlFor="phone">Telemóvel / WhatsApp</label>
        <input id="phone" name="phone" type="tel" required autoComplete="tel" /></div>
      <div><label htmlFor="email">Email (opcional)</label>
        <input id="email" name="email" type="email" autoComplete="email" /></div>
      <div><label htmlFor="birth_date">Data de nascimento (opcional)</label>
        <input id="birth_date" name="birth_date" type="date" max={new Date().toISOString().slice(0, 10)} /></div>
      <div><label htmlFor="country">País onde vives</label>
        <select id="country" value={countryId} onChange={(e) => { setCountryId(Number(e.target.value)); setProvinceId(""); setChurchId(""); }}>
          {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></div>
      {provs.length > 0 && (
        <div><label htmlFor="province">Província</label>
          <select id="province" value={provinceId} onChange={(e) => { setProvinceId(e.target.value); setChurchId(""); }}>
            <option value="">Seleciona</option>
            {provs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></div>
      )}
      <div><label htmlFor="city">Cidade</label><input id="city" name="city" autoComplete="address-level2" /></div>
      {chs.length > 0 && (
        <div><label htmlFor="church">A tua igreja</label>
          <select id="church" value={churchId} onChange={(e) => setChurchId(e.target.value)}>
            <option value="">Seleciona</option>
            {chs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="outra">A minha igreja não está na lista</option>
          </select></div>
      )}
      {showOther && (
        <div><label htmlFor="church_other">Nome da tua igreja</label><input id="church_other" name="church_other" /></div>
      )}
      <div className="full"><label htmlFor="motivation">Queres contar-nos o que te traz à Geração Ester? (opcional)</label>
        <textarea id="motivation" name="motivation" rows={3} maxLength={600} /></div>
      <div className="full check">
        <input id="consent" name="consent" type="checkbox" required />
        <label htmlFor="consent">Autorizo a Geração Ester a tratar os meus dados pessoais para analisar o meu pedido e comunicar comigo, nos termos da Lei de Protecção de Dados Pessoais de Angola (Lei n.º 22/11).</label>
      </div>
      {status === "error" && (
        <p className="msg error full" role="alert">Não foi possível enviar o pedido. Confirma os dados e tenta novamente.</p>
      )}
      <div className="full"><button className="btn" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "A enviar…" : "Enviar pedido"}</button></div>
    </form>
  );
}
