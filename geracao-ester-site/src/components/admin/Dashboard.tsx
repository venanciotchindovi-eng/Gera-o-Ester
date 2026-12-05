"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Bar = { id: string; label: string; total: number };

const n = (v: unknown) => Number(v ?? 0);
const toBars = (rows: Row[] | null, id: string, label: string): Bar[] =>
  (rows ?? []).map((r) => ({ id: String(r[id]), label: String(r[label]), total: n(r.total) }));

function Bars({ rows }: { rows: Bar[] }) {
  if (!rows.length) return <p className="adm-empty">Sem dados ainda.</p>;
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.id}>
          <div className="row"><span>{r.label}</span><strong>{r.total}</strong></div>
          <div className="track"><div className="fill" style={{ width: `${(r.total / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [sum, setSum] = useState<Row | null>(null);
  const [countries, setCountries] = useState<Bar[]>([]);
  const [provinces, setProvinces] = useState<Bar[]>([]);
  const [churches, setChurches] = useState<Bar[]>([]);
  const [growth, setGrowth] = useState<Row[]>([]);
  const [pending, setPending] = useState<Row[]>([]);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const [s, c, p, ch, g, pe] = await Promise.all([
      supabase.from("v_dashboard_summary").select("*").maybeSingle(),
      supabase.from("v_members_by_country").select("*").gt("total", 0).limit(10),
      supabase.from("v_members_by_province").select("*").gt("total", 0).limit(10),
      supabase.from("v_members_by_church").select("*").gt("total", 0).limit(10),
      supabase.from("v_members_growth").select("*"),
      supabase.from("membership_requests").select("id,full_name,created_at,countries(name)")
        .eq("status", "pendente").order("created_at", { ascending: false }).limit(5),
    ]);
    setSum(s.data);
    setCountries(toBars(c.data, "country_id", "country"));
    setProvinces(toBars(p.data, "province_id", "province"));
    setChurches(toBars(ch.data, "church_id", "church"));
    setGrowth(g.data ?? []);
    setPending(pe.data ?? []);
  }, []);

  useEffect(() => {
    load();
    const channel = supabase.channel("admin-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "membership_requests" },
        (payload) => { setToast(`Novo pedido de cadastro: ${payload.new.full_name}`); load(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "members" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const kpis = [
    ["Membros ativas", sum?.total_members], ["Pedidos pendentes", sum?.pending_requests],
    ["Novas este mês", sum?.new_this_month], ["Turmas em curso", sum?.active_classes],
    ["Alunas ativas", sum?.active_students],
  ];
  const maxG = Math.max(1, ...growth.map((r) => n(r.cumulative)));
  const fmtMonth = (d: string) => new Date(d).toLocaleDateString("pt-PT", { month: "short", year: "2-digit", timeZone: "UTC" });
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "short", timeZone: "Africa/Luanda" });

  return (
    <>
      <h1 className="adm-h1">Dashboard</h1>
      {toast && <div className="toast" role="status">{toast}</div>}

      <div className="kpis">
        {kpis.map(([label, v]) => (
          <div className="kpi" key={String(label)}><strong>{n(v)}</strong><span>{label}</span></div>
        ))}
      </div>

      <div className="panels">
        <section className="panel">
          <h2>Pedidos pendentes</h2>
          {pending.length === 0 ? <p className="adm-empty">Nenhum pedido novo.</p> : (
            <ul className="pending">
              {pending.map((r) => (
                <li key={r.id}><div><strong>{r.full_name}</strong><small>{r.countries?.name}</small></div><time>{fmtDate(r.created_at)}</time></li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>Crescimento (total de membros)</h2>
          {growth.length === 0 ? <p className="adm-empty">Os números aparecem quando houver membros aprovadas.</p> : (
            <div className="chart" role="img" aria-label={`Crescimento: ${growth.map((r) => `${fmtMonth(r.month)} ${n(r.cumulative)}`).join(", ")}`}>
              {growth.map((r) => (
                <div className="col" key={r.month}>
                  <span>{n(r.cumulative)}</span>
                  <i style={{ height: `${(n(r.cumulative) / maxG) * 100}%` }} />
                  <small>{fmtMonth(r.month)}</small>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel"><h2>Por país</h2><Bars rows={countries} /></section>
        <section className="panel"><h2>Por província</h2><Bars rows={provinces} /></section>
        <section className="panel"><h2>Por igreja</h2><Bars rows={churches} /></section>
      </div>
    </>
  );
}
