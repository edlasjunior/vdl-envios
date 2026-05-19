"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { contactsStorage, templatesStorage, daysSince } from "@/lib/storage";

const gold = "#c8a96e";
const goldMuted = "rgba(200,169,110,0.10)";
const goldBorder = "rgba(200,169,110,0.20)";
const dark2 = "#1a1919";
const dark3 = "#242323";
const white = "#f5f0e8";
const gray = "#8a8580";
const grayLight = "#b0aa9f";

export default function Dashboard() {
  const [contactCount, setContactCount] = useState(0);
  const [templateCount, setTemplateCount] = useState(0);
  const [inativoCount, setInativoCount] = useState(0);
  const [manutencaoCount, setManutencaoCount] = useState(0);
  const [reativacaoCount, setReativacaoCount] = useState(0);

  useEffect(() => {
    const contacts = contactsStorage.getAll();
    setContactCount(contacts.length);
    setTemplateCount(templatesStorage.getAll().length);
    setInativoCount(contacts.filter((c) => c.tags?.includes("Clube inativo")).length);
    setManutencaoCount(contacts.filter((c) => { const ds = daysSince(c.lastVisit); return ds !== null && ds >= 30; }).length);
    setReativacaoCount(contacts.filter((c) => { const ds = daysSince(c.lastVisit); return ds !== null && ds >= 60; }).length);
  }, []);

  const stats = [
    { value: contactCount, label: "Contatos", href: "/contacts" },
    { value: templateCount, label: "Templates", href: "/templates" },
  ];

  const quickActions = [
    {
      title: "Cobrar clube",
      desc: "Clientes com pagamento em aberto",
      count: inativoCount,
      href: "/send?contactTag=Clube+inativo&templatePrefix=Cobran%C3%A7a",
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" />
        </svg>
      ),
      accentColor: "#fca5a5",
      accentBg: "rgba(127,29,29,0.30)",
    },
    {
      title: "Manutenção 30d+",
      desc: "Clientes sem visita há 30+ dias",
      count: manutencaoCount,
      href: "/send?minDays=30&templatePrefix=Lembrete",
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
        </svg>
      ),
      accentColor: "#fde68a",
      accentBg: "rgba(120,53,15,0.30)",
    },
    {
      title: "Reativar 60d+",
      desc: "Clientes sem visita há 60+ dias",
      count: reativacaoCount,
      href: "/send?minDays=60&templatePrefix=Reativa%C3%A7%C3%A3o",
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
        </svg>
      ),
      accentColor: "#93c5fd",
      accentBg: "rgba(30,58,138,0.30)",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Cadastre os clientes",
      desc: 'Adicione nome e número de WhatsApp em "Contatos".',
      href: "/contacts",
    },
    {
      num: "02",
      title: "Escolha o template",
      desc: "Templates prontos de cobrança, manutenção e reativação já foram criados.",
      href: "/templates",
    },
    {
      num: "03",
      title: "Envie pelo WhatsApp",
      desc: 'Em "Enviar", selecione contatos e gere os links. Cada um abre o WhatsApp já preenchido.',
      href: "/send",
    },
  ];

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="mb-10">
        <p
          className="text-xs font-bold tracking-widest uppercase mb-3"
          style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.22em" }}
        >
          VDL Envios · Estudio Vitor di Luna
        </p>
        <h1
          className="text-3xl font-black mb-2"
          style={{ fontFamily: "'Playfair Display', serif", color: white, lineHeight: 1.15 }}
        >
          Suas mensagens,<br />
          <em style={{ color: gold, fontStyle: "italic" }}>no ritmo certo.</em>
        </h1>
        <p className="text-sm mt-3" style={{ color: grayLight, fontWeight: 300 }}>
          Cobrança, manutenção, reativação — tudo pronto pra enviar com um clique.
        </p>
      </div>

      {/* Divider */}
      <div className="mb-8" style={{ height: "1px", background: `linear-gradient(90deg, ${gold}, transparent)`, opacity: 0.3 }} />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {stats.map((s) => (
          <Link key={s.href} href={s.href}>
            <div
              className="rounded-lg p-5 transition-all hover:scale-[1.02]"
              style={{ background: dark2, border: `1px solid ${goldBorder}` }}
            >
              <p
                className="text-4xl font-black mb-1"
                style={{ fontFamily: "'Playfair Display', serif", color: gold }}
              >
                {s.value}
              </p>
              <p
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}
              >
                {s.label}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <p
        className="text-xs font-bold uppercase tracking-widest mb-4"
        style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.2em" }}
      >
        Ações rápidas
      </p>
      <div className="grid grid-cols-3 gap-3 mb-10">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href}>
            <div
              className="rounded-lg p-4 transition-all hover:scale-[1.02] cursor-pointer"
              style={{ background: dark2, border: `1px solid ${goldBorder}` }}
            >
              <div
                className="w-8 h-8 rounded flex items-center justify-center mb-3"
                style={{ background: action.accentBg, color: action.accentColor }}
              >
                {action.icon}
              </div>
              <p
                className="text-2xl font-black mb-0.5"
                style={{ fontFamily: "'Playfair Display', serif", color: action.count > 0 ? action.accentColor : gray }}
              >
                {action.count}
              </p>
              <p
                className="text-xs font-bold uppercase tracking-wide mb-1"
                style={{ color: white, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.08em" }}
              >
                {action.title}
              </p>
              <p className="text-xs" style={{ color: gray }}>
                {action.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Enviar CTA */}
      <Link href="/send">
        <div
          className="rounded-lg p-5 mb-10 flex items-center justify-between transition-all hover:opacity-90"
          style={{ background: goldMuted, border: `1px solid ${goldBorder}` }}
        >
          <div>
            <p
              className="text-xs font-bold uppercase tracking-widest mb-1"
              style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}
            >
              Pronto pra enviar
            </p>
            <p className="text-sm font-medium" style={{ color: white }}>
              Abrir página de envio →
            </p>
          </div>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: gold }}
          >
            <svg width="18" height="18" fill="#080808" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </div>
        </div>
      </Link>

      {/* Steps */}
      <p
        className="text-xs font-bold uppercase tracking-widest mb-5"
        style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.2em" }}
      >
        Como funciona
      </p>
      <div className="space-y-3">
        {steps.map((step) => (
          <Link key={step.href} href={step.href}>
            <div
              className="flex items-start gap-4 rounded-lg px-5 py-4 transition-all hover:border-opacity-40"
              style={{ background: dark3, border: `1px solid rgba(200,169,110,0.10)` }}
            >
              <span
                className="text-xs font-bold mt-0.5 flex-shrink-0"
                style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.1em" }}
              >
                {step.num}
              </span>
              <div>
                <p className="text-sm font-semibold mb-0.5" style={{ color: white }}>
                  {step.title}
                </p>
                <p className="text-xs" style={{ color: gray }}>
                  {step.desc}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
