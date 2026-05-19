"use client";

import { useEffect, useState } from "react";
import { templatesStorage, type Template } from "@/lib/storage";
import { seedIfNeeded } from "@/lib/seed";

const gold = "#c8a96e";
const goldBorder = "rgba(200,169,110,0.20)";
const goldMuted = "rgba(200,169,110,0.08)";
const dark2 = "#1a1919";
const dark3 = "#242323";
const white = "#f5f0e8";
const gray = "#8a8580";
const grayLight = "#b0aa9f";

const emptyForm = { title: "", body: "" };
const VARIABLES = ["{nome}", "{telefone}", "{observacao}", "{dias_sem_visita}"];

const CATEGORY_ORDER = ["Cobrança", "Manutenção", "Agendamento", "Reativação", "Relacionamento", "Outros"];
const CATEGORY_MAP: [string, string][] = [
  ["Cobrança", "Cobrança"],
  ["Lembrete", "Manutenção"],
  ["Confirmação", "Agendamento"],
  ["Reativação", "Reativação"],
  ["Boas-vindas", "Relacionamento"],
  ["Pós-atendimento", "Relacionamento"],
  ["Aniversário", "Relacionamento"],
];

function getCategory(title: string): string {
  for (const [prefix, cat] of CATEGORY_MAP) {
    if (title.startsWith(prefix)) return cat;
  }
  return "Outros";
}

function groupTemplates(templates: Template[]): Record<string, Template[]> {
  return templates.reduce<Record<string, Template[]>>((acc, t) => {
    const cat = getCategory(t.title);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(t);
    return acc;
  }, {});
}

function shortTitle(title: string): string {
  return title.includes("—") ? title.split("—").slice(1).join("—").trim() : title;
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const textareaRef = { current: null as HTMLTextAreaElement | null };

  useEffect(() => {
    seedIfNeeded();
    setTemplates(templatesStorage.getAll());
  }, []);

  function refresh() { setTemplates(templatesStorage.getAll()); }

  function handleReset() {
    if (!confirm("Isso vai apagar todos os templates e restaurar os modelos padrão. Continuar?")) return;
    localStorage.removeItem("zap_templates");
    seedIfNeeded();
    setTemplates(templatesStorage.getAll());
  }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    if (editingId) {
      templatesStorage.update(editingId, form);
      setEditingId(null);
    } else {
      templatesStorage.add(form);
    }
    setForm(emptyForm);
    setShowForm(false);
    refresh();
  }

  function handleEdit(t: Template) {
    setEditingId(t.id);
    setForm({ title: t.title, body: t.body });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDuplicate(id: string) {
    templatesStorage.duplicate(id);
    refresh();
  }

  function handleDelete(id: string) {
    if (!confirm("Excluir este template?")) return;
    templatesStorage.remove(id);
    if (openId === id) setOpenId(null);
    refresh();
  }

  function handleCancel() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(false);
  }

  function insertVariable(v: string) {
    const textarea = document.getElementById("tpl-body") as HTMLTextAreaElement | null;
    if (!textarea) {
      setForm((f) => ({ ...f, body: f.body + v }));
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newBody = form.body.slice(0, start) + v + form.body.slice(end);
    setForm((f) => ({ ...f, body: newBody }));
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + v.length, start + v.length);
    }, 0);
  }

  async function copyBody(body: string, id: string) {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* ignore */
    }
  }

  const grouped = groupTemplates(templates);

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.22em" }}>
            Mensagens
          </p>
          <h1 className="text-2xl font-black" style={{ fontFamily: "'Playfair Display', serif", color: white }}>
            Templates
          </h1>
          <p className="text-sm mt-1" style={{ color: grayLight, fontWeight: 300 }}>
            {templates.length} template{templates.length !== 1 ? "s" : ""} disponível{templates.length !== 1 ? "is" : ""}
          </p>
        </div>
        <button
          onClick={() => { setShowForm((v) => !v); if (showForm) handleCancel(); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded text-xs font-bold uppercase tracking-wide transition-opacity hover:opacity-85 flex-shrink-0"
          style={{ background: gold, color: "#080808", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}
        >
          <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
            <path d={showForm ? "M19 13H5v-2h14v2z" : "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"} />
          </svg>
          {showForm ? "Fechar" : "Novo template"}
        </button>
      </div>

      {templates.length === 0 && (
        <div className="rounded-lg p-5 mb-6 flex items-center justify-between"
          style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.18)" }}>
          <div>
            <p className="text-sm font-semibold mb-0.5" style={{ color: "#fca5a5" }}>
              Nenhum template encontrado
            </p>
            <p className="text-xs" style={{ color: gray }}>
              Os templates padrão não foram carregados. Clique em "Restaurar padrões" para carregar.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="flex-shrink-0 px-4 py-2 rounded text-xs font-bold uppercase tracking-wide transition-opacity hover:opacity-85 ml-4"
            style={{ background: gold, color: "#080808", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}>
            Restaurar padrões
          </button>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="rounded-lg p-6 mb-6" style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-5"
            style={{ color: editingId ? gold : gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
            {editingId ? "✦ Editando template" : "Novo template"}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
                Nome do template <span style={{ color: gold }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Cobrança — Clube (vencimento amanhã)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white }}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
                  Mensagem <span style={{ color: gold }}>*</span>
                </label>
                <div className="flex gap-1.5 flex-wrap justify-end">
                  {VARIABLES.map((v) => (
                    <button key={v} type="button" onClick={() => insertVariable(v)}
                      className="px-2 py-0.5 rounded text-xs font-mono transition-colors"
                      style={{ background: goldMuted, border: `1px solid ${goldBorder}`, color: gold }}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="tpl-body"
                placeholder={"Olá {nome}, tudo bem?\n\nPassando pra lembrar que..."}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                rows={9}
                className="w-full rounded px-3 py-2.5 text-sm focus:outline-none resize-none font-mono"
                style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white, lineHeight: 1.75 }}
                required
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button type="submit"
                className="px-5 py-2.5 rounded text-sm font-bold uppercase tracking-wide transition-opacity hover:opacity-85"
                style={{ background: gold, color: "#080808", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}>
                {editingId ? "Salvar alterações" : "Criar template"}
              </button>
              <button type="button" onClick={handleCancel}
                className="px-5 py-2.5 rounded text-sm font-bold uppercase tracking-wide"
                style={{ background: "transparent", border: `1px solid ${goldBorder}`, color: grayLight, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grouped list */}
      {templates.length === 0 ? (
        <div className="py-14 text-center rounded-lg" style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
          <p className="text-sm" style={{ color: gray }}>Nenhum template encontrado.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {CATEGORY_ORDER.map((cat) => {
            const items = grouped[cat];
            if (!items?.length) return null;
            return (
              <div key={cat}>
                <p className="text-xs font-bold uppercase tracking-widest mb-3"
                  style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.2em" }}>
                  {cat}
                </p>
                <div className="space-y-2">
                  {items.map((t) => (
                    <div key={t.id} className="rounded-lg overflow-hidden"
                      style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
                      <div className="flex items-center gap-3 px-4 py-3">
                        <div className="w-1 self-stretch rounded-full flex-shrink-0"
                          style={{ background: goldMuted, minHeight: "20px" }} />
                        <p className="flex-1 text-sm font-medium truncate" style={{ color: white }}>
                          {shortTitle(t.title)}
                        </p>
                        <div className="flex gap-1 flex-shrink-0">
                          {/* Ver */}
                          <button
                            onClick={() => setOpenId(openId === t.id ? null : t.id)}
                            className="px-2 py-1 rounded text-xs font-bold uppercase tracking-wide transition-all"
                            style={{ background: goldMuted, color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.08em" }}>
                            {openId === t.id ? "–" : "Ver"}
                          </button>
                          {/* Copiar */}
                          <button
                            onClick={() => copyBody(t.body, t.id)}
                            className="p-1.5 rounded transition-colors"
                            style={{ color: copied === t.id ? "#4ade80" : gray }}
                            title="Copiar mensagem"
                            onMouseEnter={(e) => { if (copied !== t.id) e.currentTarget.style.color = grayLight; }}
                            onMouseLeave={(e) => { if (copied !== t.id) e.currentTarget.style.color = gray; }}
                          >
                            {copied === t.id ? (
                              <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                              </svg>
                            ) : (
                              <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
                              </svg>
                            )}
                          </button>
                          {/* Duplicar */}
                          <button
                            onClick={() => handleDuplicate(t.id)}
                            className="p-1.5 rounded transition-colors"
                            style={{ color: gray }}
                            title="Duplicar template"
                            onMouseEnter={(e) => (e.currentTarget.style.color = gold)}
                            onMouseLeave={(e) => (e.currentTarget.style.color = gray)}
                          >
                            <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 3H4c-1.1 0-2 .9-2 2v14h2V5h5V3zm8 4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h9c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm0 14H8V9h9v12zm-4-8h-2v-2h-2v2H7v2h2v2h2v-2h2v-2z" />
                            </svg>
                          </button>
                          {/* Editar */}
                          <button
                            onClick={() => handleEdit(t)}
                            className="p-1.5 rounded transition-colors"
                            style={{ color: gray }}
                            title="Editar"
                            onMouseEnter={(e) => (e.currentTarget.style.color = gold)}
                            onMouseLeave={(e) => (e.currentTarget.style.color = gray)}
                          >
                            <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                            </svg>
                          </button>
                          {/* Excluir */}
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="p-1.5 rounded transition-colors"
                            style={{ color: gray }}
                            title="Excluir"
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = gray)}
                          >
                            <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      {openId === t.id && (
                        <div className="px-4 pb-4 border-t" style={{ borderColor: "rgba(200,169,110,0.10)" }}>
                          <pre className="text-xs whitespace-pre-wrap font-sans mt-3 rounded px-3 py-3"
                            style={{ background: dark3, color: grayLight, lineHeight: 1.75 }}>
                            {t.body}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
