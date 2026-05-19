"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  contactsStorage,
  templatesStorage,
  personalizeMessage,
  buildWaLink,
  daysSince,
  CONTACT_TAGS,
  type Contact,
  type Template,
} from "@/lib/storage";
import { seedIfNeeded } from "@/lib/seed";
import { tagStyle } from "@/lib/tags";

const gold = "#c8a96e";
const goldBorder = "rgba(200,169,110,0.20)";
const goldMuted = "rgba(200,169,110,0.08)";
const dark2 = "#1a1919";
const dark3 = "#242323";
const white = "#f5f0e8";
const gray = "#8a8580";
const grayLight = "#b0aa9f";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-bold uppercase tracking-widest mb-3"
      style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.2em" }}>
      {children}
    </p>
  );
}

function SendPageInner() {
  const searchParams = useSearchParams();
  const tagParam = searchParams.get("contactTag");
  const minDaysParam = searchParams.get("minDays");
  const templatePrefixParam = searchParams.get("templatePrefix");

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [generated, setGenerated] = useState(false);
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    seedIfNeeded();
    const allContacts = contactsStorage.getAll();
    const allTemplates = templatesStorage.getAll();
    setContacts(allContacts);
    setTemplates(allTemplates);

    if (tagParam) {
      setFilterTag(tagParam);
      const matching = allContacts.filter((c) => c.tags?.includes(tagParam));
      setSelectedIds(new Set(matching.map((c) => c.id)));
    }

    if (minDaysParam) {
      const minDays = parseInt(minDaysParam, 10);
      if (!isNaN(minDays)) {
        const matching = allContacts.filter((c) => {
          const ds = daysSince(c.lastVisit);
          return ds !== null && ds >= minDays;
        });
        setSelectedIds(new Set(matching.map((c) => c.id)));
      }
    }

    if (templatePrefixParam) {
      const match = allTemplates.find((t) => t.title.includes(templatePrefixParam));
      if (match) setSelectedTemplate(match.id);
    }
  }, [tagParam, minDaysParam, templatePrefixParam]);

  const template = templates.find((t) => t.id === selectedTemplate);
  const messageBody = useCustom ? customMessage : (template?.body ?? "");

  const filteredContacts = contacts.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    const matchTag = filterTag ? c.tags?.includes(filterTag) : true;
    return matchSearch && matchTag;
  });

  const chosenContacts = contacts.filter((c) => selectedIds.has(c.id));
  const canGenerate = messageBody.trim().length > 0 && selectedIds.size > 0;
  const sentCount = chosenContacts.filter((c) => sentIds.has(c.id)).length;

  function toggleContact(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setGenerated(false);
  }

  function toggleAll() {
    setSelectedIds(
      selectedIds.size === filteredContacts.length
        ? new Set()
        : new Set(filteredContacts.map((c) => c.id))
    );
    setGenerated(false);
  }

  function markSent(id: string) {
    setSentIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function copyMessage(msg: string, id: string) {
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch { /* ignore */ }
  }

  const templateGroups: Record<string, Template[]> = {};
  for (const t of templates) {
    const cat = t.title.split("—")[0].trim();
    if (!templateGroups[cat]) templateGroups[cat] = [];
    templateGroups[cat].push(t);
  }

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest mb-2"
          style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.22em" }}>
          Disparar
        </p>
        <h1 className="text-2xl font-black" style={{ fontFamily: "'Playfair Display', serif", color: white }}>
          Enviar mensagens
        </h1>
        <p className="text-sm mt-1" style={{ color: grayLight, fontWeight: 300 }}>
          Selecione template e contatos — cada link abre o WhatsApp com a mensagem pronta.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* ── Mensagem ── */}
        <div className="rounded-lg p-5" style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
          <Label>01 · Mensagem</Label>

          <div className="flex rounded overflow-hidden mb-4" style={{ border: `1px solid ${goldBorder}` }}>
            {[{ id: false, label: "Template" }, { id: true, label: "Livre" }].map(({ id, label }) => (
              <button key={String(id)}
                onClick={() => { setUseCustom(id); setGenerated(false); }}
                className="flex-1 py-2 text-xs font-bold uppercase tracking-wide transition-all"
                style={{
                  background: useCustom === id ? gold : "transparent",
                  color: useCustom === id ? "#080808" : grayLight,
                  fontFamily: "'Barlow Condensed', sans-serif",
                  letterSpacing: "0.12em",
                }}>
                {label}
              </button>
            ))}
          </div>

          {!useCustom ? (
            <>
              {templates.length === 0 ? (
                <p className="text-sm text-center py-6" style={{ color: gray }}>
                  Nenhum template. Crie em <strong style={{ color: gold }}>Templates</strong>.
                </p>
              ) : (
                <select
                  value={selectedTemplate}
                  onChange={(e) => { setSelectedTemplate(e.target.value); setGenerated(false); }}
                  className="w-full rounded px-3 py-2.5 text-sm focus:outline-none mb-3"
                  style={{ background: dark3, border: `1px solid ${goldBorder}`, color: selectedTemplate ? white : gray }}
                >
                  <option value="">Selecionar template...</option>
                  {Object.entries(templateGroups).map(([cat, items]) => (
                    <optgroup key={cat} label={cat} style={{ color: gold }}>
                      {items.map((t) => (
                        <option key={t.id} value={t.id} style={{ color: white, background: dark3 }}>
                          {t.title.includes("—") ? t.title.split("—").slice(1).join("—").trim() : t.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              )}
              {template && (
                <pre className="text-xs whitespace-pre-wrap font-sans rounded px-3 py-3"
                  style={{ background: dark3, color: grayLight, lineHeight: 1.75, maxHeight: "200px", overflowY: "auto" }}>
                  {template.body}
                </pre>
              )}
            </>
          ) : (
            <textarea
              placeholder={"Olá {nome}, tudo bem?\n\nPassando pra lembrar que..."}
              value={customMessage}
              onChange={(e) => { setCustomMessage(e.target.value); setGenerated(false); }}
              rows={9}
              className="w-full rounded px-3 py-2.5 text-sm focus:outline-none resize-none font-mono"
              style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white, lineHeight: 1.75 }}
            />
          )}
        </div>

        {/* ── Contatos ── */}
        <div className="rounded-lg p-5" style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
          <div className="flex items-center justify-between mb-3">
            <Label>02 · Contatos</Label>
            <span className="text-xs mb-3" style={{ color: gray }}>
              {selectedIds.size} sel.
            </span>
          </div>

          {/* Tag filter */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {["", ...CONTACT_TAGS].map((tag) => {
              const s = tag ? tagStyle(tag) : null;
              const active = filterTag === tag;
              return (
                <button key={tag || "all"}
                  onClick={() => setFilterTag(tag)}
                  className="px-2 py-0.5 rounded text-xs font-bold transition-all"
                  style={{
                    background: active ? (s ? s.bg : goldMuted) : "transparent",
                    color: active ? (s ? s.text : gold) : grayLight,
                    border: `1px solid ${active ? (s ? s.border : gold + "50") : goldBorder}`,
                    fontFamily: "'Barlow Condensed', sans-serif",
                  }}>
                  {tag || "Todos"}
                </button>
              );
            })}
          </div>

          <input type="text" placeholder="Buscar..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded px-3 py-2 text-sm focus:outline-none mb-2"
            style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white }} />

          {contacts.length === 0 ? (
            <p className="text-sm text-center py-6" style={{ color: gray }}>
              Nenhum contato. Cadastre em <strong style={{ color: gold }}>Contatos</strong>.
            </p>
          ) : (
            <>
              <button onClick={toggleAll}
                className="text-xs mb-2 transition-opacity hover:opacity-70"
                style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif" }}>
                {selectedIds.size === filteredContacts.length ? "Desmarcar todos" : "Selecionar todos"}
              </button>
              <ul className="space-y-0.5 max-h-60 overflow-y-auto pr-1">
                {filteredContacts.map((c) => {
                  const checked = selectedIds.has(c.id);
                  const ds = daysSince(c.lastVisit);
                  return (
                    <li key={c.id} onClick={() => toggleContact(c.id)}
                      className="flex items-center gap-2.5 px-2 py-1.5 rounded cursor-pointer transition-colors"
                      style={{ background: checked ? goldMuted : "transparent" }}>
                      <div className="w-4 h-4 rounded flex-shrink-0 flex items-center justify-center"
                        style={{ border: `1.5px solid ${checked ? gold : goldBorder}`, background: checked ? gold : "transparent" }}>
                        {checked && (
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="#080808">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                          </svg>
                        )}
                      </div>
                      <div className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: goldMuted, border: `1px solid ${goldBorder}`, color: gold, fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm truncate leading-none mb-0.5" style={{ color: white }}>{c.name}</p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {c.tags?.slice(0, 1).map((tag) => (
                            <span key={tag} className="text-xs font-bold"
                              style={{ color: tagStyle(tag).text, fontFamily: "'Barlow Condensed', sans-serif" }}>
                              {tag}
                            </span>
                          ))}
                          {ds !== null && (
                            <span className="text-xs"
                              style={{ color: ds > 45 ? "#fca5a5" : ds > 30 ? "#fcd34d" : "#86efac" }}>
                              {ds}d
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* Generate */}
      <div className="flex justify-center mb-8">
        <button
          onClick={() => setGenerated(true)}
          disabled={!canGenerate}
          className="flex items-center gap-3 px-8 py-3.5 rounded text-sm font-bold uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90"
          style={{
            background: canGenerate ? gold : goldMuted,
            color: canGenerate ? "#080808" : gray,
            fontFamily: "'Barlow Condensed', sans-serif",
            letterSpacing: "0.18em",
          }}>
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.123 1.528 5.855L.053 24l6.305-1.648A11.949 11.949 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
          </svg>
          Gerar links do WhatsApp
        </button>
      </div>

      {/* Results */}
      {generated && chosenContacts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <Label>03 · Abrir no WhatsApp Web</Label>
            <span className="text-xs mb-3" style={{ color: sentCount === chosenContacts.length ? "#4ade80" : gray }}>
              {sentCount} / {chosenContacts.length} enviados
            </span>
          </div>
          <div className="rounded-full h-1 mb-5 overflow-hidden" style={{ background: "rgba(200,169,110,0.12)" }}>
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${chosenContacts.length ? (sentCount / chosenContacts.length) * 100 : 0}%`,
                background: sentCount === chosenContacts.length ? "#4ade80" : gold,
              }}
            />
          </div>

          <div className="space-y-3">
            {chosenContacts.map((contact) => {
              const msg = personalizeMessage(messageBody, contact);
              const link = buildWaLink(contact.phone, msg);
              const sent = sentIds.has(contact.id);
              return (
                <div key={contact.id} className="rounded-lg p-4 flex gap-4 items-start transition-all"
                  style={{
                    background: sent ? "rgba(74,222,128,0.04)" : dark2,
                    border: `1px solid ${sent ? "rgba(74,222,128,0.20)" : goldBorder}`,
                    opacity: sent ? 0.75 : 1,
                  }}>
                  <div className="w-9 h-9 rounded flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: goldMuted, border: `1px solid ${goldBorder}`, color: gold, fontFamily: "'Barlow Condensed', sans-serif" }}>
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-sm" style={{ color: white }}>{contact.name}</p>
                      {contact.tags?.map((tag) => (
                        <span key={tag} className="text-xs font-bold"
                          style={{ color: tagStyle(tag).text, fontFamily: "'Barlow Condensed', sans-serif" }}>
                          {tag}
                        </span>
                      ))}
                      {sent && (
                        <span className="text-xs font-bold"
                          style={{ color: "#4ade80", fontFamily: "'Barlow Condensed', sans-serif" }}>
                          ✓ Enviado
                        </span>
                      )}
                    </div>
                    <p className="text-xs mb-3" style={{ color: gray }}>{contact.phone}</p>

                    <div className="inline-block rounded-lg px-3 py-2.5 max-w-full"
                      style={{ background: "rgba(37,211,102,0.07)", border: "1px solid rgba(37,211,102,0.12)" }}>
                      <pre className="text-xs whitespace-pre-wrap font-sans break-words"
                        style={{ color: "#b0d9bb", lineHeight: 1.75 }}>
                        {msg}
                      </pre>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => markSent(contact.id)}
                      className="flex items-center gap-2 px-4 py-2.5 rounded text-xs font-bold uppercase tracking-wide transition-opacity hover:opacity-85"
                      style={{ background: "#25D366", color: "#080808", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}>
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.123 1.528 5.855L.053 24l6.305-1.648A11.949 11.949 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
                      </svg>
                      Abrir
                    </a>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => copyMessage(msg, contact.id)}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-bold uppercase tracking-wide transition-all"
                        style={{
                          background: copiedId === contact.id ? "rgba(74,222,128,0.10)" : goldMuted,
                          color: copiedId === contact.id ? "#4ade80" : grayLight,
                          border: `1px solid ${copiedId === contact.id ? "rgba(74,222,128,0.3)" : goldBorder}`,
                          fontFamily: "'Barlow Condensed', sans-serif",
                          letterSpacing: "0.08em",
                        }}>
                        {copiedId === contact.id ? (
                          <>
                            <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                            </svg>
                            Copiado
                          </>
                        ) : (
                          <>
                            <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
                            </svg>
                            Copiar
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => markSent(contact.id)}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-bold uppercase tracking-wide transition-all"
                        style={{
                          background: sent ? "rgba(74,222,128,0.10)" : goldMuted,
                          color: sent ? "#4ade80" : grayLight,
                          border: `1px solid ${sent ? "rgba(74,222,128,0.3)" : goldBorder}`,
                          fontFamily: "'Barlow Condensed', sans-serif",
                          letterSpacing: "0.08em",
                        }}>
                        {sent ? (
                          <>
                            <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                            </svg>
                            Enviado
                          </>
                        ) : (
                          <>
                            <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                            </svg>
                            Marcar
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SendPage() {
  return (
    <Suspense fallback={
      <div style={{ padding: "2rem", color: "#c8a96e", fontFamily: "'Barlow Condensed', sans-serif" }}>
        Carregando...
      </div>
    }>
      <SendPageInner />
    </Suspense>
  );
}
