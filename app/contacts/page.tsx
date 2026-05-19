"use client";

import { useEffect, useRef, useState } from "react";
import { contactsStorage, CONTACT_TAGS, daysSince, type Contact } from "@/lib/storage";
import { parseCsv, type CsvParseResult } from "@/lib/csv";
import { tagStyle } from "@/lib/tags";

const gold = "#c8a96e";
const goldBorder = "rgba(200,169,110,0.20)";
const goldMuted = "rgba(200,169,110,0.08)";
const dark2 = "#1a1919";
const dark3 = "#242323";
const white = "#f5f0e8";
const gray = "#8a8580";
const grayLight = "#b0aa9f";

const emptyForm = { name: "", phone: "", note: "", tags: [] as string[], lastVisit: "" };

function TagBadge({ tag }: { tag: string }) {
  const s = tagStyle(tag);
  return (
    <span
      className="inline-block px-2 py-0.5 rounded text-xs font-bold"
      style={{
        background: s.bg,
        color: s.text,
        border: `1px solid ${s.border}`,
        fontFamily: "'Barlow Condensed', sans-serif",
        letterSpacing: "0.06em",
      }}
    >
      {tag}
    </span>
  );
}

function DaysBadge({ days }: { days: number }) {
  const color = days > 45 ? "#fca5a5" : days > 30 ? "#fcd34d" : "#86efac";
  return (
    <span className="text-xs font-bold" style={{ color, fontFamily: "'Barlow Condensed', sans-serif" }}>
      {days}d
    </span>
  );
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState<string>("");
  const [showImport, setShowImport] = useState(false);
  const [csvResult, setCsvResult] = useState<CsvParseResult | null>(null);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setContacts(contactsStorage.getAll()); }, []);

  function refresh() { setContacts(contactsStorage.getAll()); }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const data = {
      name: form.name.trim(),
      phone: form.phone.replace(/\D/g, ""),
      note: form.note.trim() || undefined,
      tags: form.tags.length ? form.tags : undefined,
      lastVisit: form.lastVisit || undefined,
    };
    if (editingId) {
      contactsStorage.update(editingId, data);
      setEditingId(null);
    } else {
      contactsStorage.add(data);
    }
    setForm(emptyForm);
    refresh();
  }

  function handleEdit(c: Contact) {
    setEditingId(c.id);
    setForm({ name: c.name, phone: c.phone, note: c.note ?? "", tags: c.tags ?? [], lastVisit: c.lastVisit ?? "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string) {
    if (!confirm("Excluir este contato?")) return;
    contactsStorage.remove(id);
    refresh();
  }

  function toggleTag(tag: string) {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setCsvResult(parseCsv(text));
    };
    reader.readAsText(file, "UTF-8");
  }

  function confirmImport() {
    if (!csvResult) return;
    setImporting(true);
    const added = contactsStorage.importMany(csvResult.rows);
    refresh();
    setCsvResult(null);
    setShowImport(false);
    setImporting(false);
    if (fileRef.current) fileRef.current.value = "";
    alert(`${added} contato(s) importado(s) com sucesso.`);
  }

  const filtered = contacts.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    const matchTag = filterTag ? c.tags?.includes(filterTag) : true;
    return matchSearch && matchTag;
  });

  const tagCounts = CONTACT_TAGS.reduce<Record<string, number>>((acc, tag) => {
    acc[tag] = contacts.filter((c) => c.tags?.includes(tag)).length;
    return acc;
  }, {});

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.22em" }}>
            Gestão
          </p>
          <h1 className="text-2xl font-black" style={{ fontFamily: "'Playfair Display', serif", color: white }}>
            Contatos
          </h1>
          <p className="text-sm mt-1" style={{ color: grayLight, fontWeight: 300 }}>
            {contacts.length} contato{contacts.length !== 1 ? "s" : ""} cadastrado{contacts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => { setShowImport((v) => !v); setCsvResult(null); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded text-xs font-bold uppercase tracking-wide transition-opacity hover:opacity-85 flex-shrink-0"
          style={{ background: goldMuted, border: `1px solid ${goldBorder}`, color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}
        >
          <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
            <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" />
          </svg>
          Importar CSV
        </button>
      </div>

      {/* CSV Import */}
      {showImport && (
        <div className="rounded-lg p-5 mb-6" style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: gold, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
            Importar planilha
          </p>
          <p className="text-xs mb-4" style={{ color: grayLight }}>
            Aceita arquivos <strong style={{ color: white }}>.csv</strong> ou <strong style={{ color: white }}>.txt</strong> com colunas <strong style={{ color: white }}>nome</strong> e <strong style={{ color: white }}>telefone</strong>.
            Separador: vírgula ou ponto-e-vírgula. Telefones duplicados são ignorados.
          </p>

          <label
            className="flex items-center justify-center gap-3 w-full py-8 rounded border-2 border-dashed cursor-pointer transition-colors mb-4"
            style={{ borderColor: goldBorder }}
            onDragOver={(e) => e.preventDefault()}
          >
            <svg width="20" height="20" fill={gray} viewBox="0 0 24 24">
              <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" />
            </svg>
            <span className="text-sm" style={{ color: gray }}>
              Clique para selecionar ou arraste o arquivo aqui
            </span>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {csvResult && (
            <div className="space-y-3">
              {csvResult.errors.length > 0 && (
                <div className="rounded px-3 py-2" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  {csvResult.errors.map((err, i) => (
                    <p key={i} className="text-xs" style={{ color: "#f87171" }}>{err}</p>
                  ))}
                </div>
              )}
              {csvResult.rows.length > 0 && (
                <>
                  <div className="rounded px-3 py-2" style={{ background: "rgba(37,211,102,0.06)", border: "1px solid rgba(37,211,102,0.15)" }}>
                    <p className="text-xs" style={{ color: "#4ade80" }}>
                      <strong>{csvResult.rows.length}</strong> contato(s) prontos para importar.
                      {csvResult.skipped > 0 && ` ${csvResult.skipped} linha(s) ignorada(s).`}
                    </p>
                  </div>
                  <div className="max-h-36 overflow-y-auto rounded" style={{ border: `1px solid ${goldBorder}` }}>
                    {csvResult.rows.slice(0, 20).map((r, i) => (
                      <div key={i} className="flex items-center gap-3 px-3 py-1.5 border-b" style={{ borderColor: "rgba(200,169,110,0.08)" }}>
                        <span className="text-sm" style={{ color: white }}>{r.name}</span>
                        <span className="text-xs" style={{ color: gray }}>{r.phone}</span>
                      </div>
                    ))}
                    {csvResult.rows.length > 20 && (
                      <p className="text-xs text-center py-2" style={{ color: gray }}>+ {csvResult.rows.length - 20} mais...</p>
                    )}
                  </div>
                  <button
                    onClick={confirmImport}
                    disabled={importing}
                    className="px-5 py-2.5 rounded text-sm font-bold uppercase tracking-wide transition-opacity hover:opacity-85 disabled:opacity-50"
                    style={{ background: gold, color: "#080808", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}
                  >
                    Confirmar importação
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tag filter chips */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => setFilterTag("")}
          className="px-3 py-1 rounded text-xs font-bold uppercase tracking-wide transition-all"
          style={{
            background: filterTag === "" ? gold : goldMuted,
            color: filterTag === "" ? "#080808" : grayLight,
            border: `1px solid ${goldBorder}`,
            fontFamily: "'Barlow Condensed', sans-serif",
          }}
        >
          Todos ({contacts.length})
        </button>
        {CONTACT_TAGS.map((tag) => {
          const s = tagStyle(tag);
          const active = filterTag === tag;
          return (
            <button
              key={tag}
              onClick={() => setFilterTag(tag === filterTag ? "" : tag)}
              className="px-3 py-1 rounded text-xs font-bold uppercase tracking-wide transition-all"
              style={{
                background: active ? s.bg : goldMuted,
                color: active ? s.text : grayLight,
                border: `1px solid ${active ? s.border : goldBorder}`,
                fontFamily: "'Barlow Condensed', sans-serif",
                opacity: tagCounts[tag] === 0 ? 0.4 : 1,
              }}
            >
              {tag} ({tagCounts[tag]})
            </button>
          );
        })}
      </div>

      {/* Form */}
      <div className="rounded-lg p-6 mb-6" style={{ background: dark2, border: `1px solid ${goldBorder}` }}>
        <p className="text-xs font-bold uppercase tracking-widest mb-5"
          style={{ color: editingId ? gold : gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
          {editingId ? "✦ Editando contato" : "Novo contato"}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
                Nome <span style={{ color: gold }}>*</span>
              </label>
              <input
                type="text" placeholder="João Silva" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white }}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
                WhatsApp <span style={{ color: gold }}>*</span>
              </label>
              <input
                type="text" placeholder="5581999999999" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white }}
                required
              />
              <p className="text-xs mt-1" style={{ color: "rgba(138,133,128,0.5)" }}>Com DDI. Ex: 5581999999999</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
                Observação
              </label>
              <input
                type="text" placeholder="Cliente indicado por João..." value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full rounded px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: dark3, border: `1px solid ${goldBorder}`, color: white }}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
                Última visita
              </label>
              <input
                type="date" value={form.lastVisit}
                onChange={(e) => setForm({ ...form, lastVisit: e.target.value })}
                className="w-full rounded px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: dark3, border: `1px solid ${goldBorder}`, color: form.lastVisit ? white : gray, colorScheme: "dark" }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: gray, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.15em" }}>
              Tags
            </label>
            <div className="flex flex-wrap gap-2">
              {CONTACT_TAGS.map((tag) => {
                const active = form.tags.includes(tag);
                const s = tagStyle(tag);
                return (
                  <button
                    key={tag} type="button" onClick={() => toggleTag(tag)}
                    className="px-3 py-1 rounded text-xs font-bold transition-all"
                    style={{
                      background: active ? s.bg : "transparent",
                      color: active ? s.text : grayLight,
                      border: `1px solid ${active ? s.border : goldBorder}`,
                      fontFamily: "'Barlow Condensed', sans-serif",
                    }}
                  >
                    {active ? "✓ " : ""}{tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button type="submit"
              className="px-5 py-2.5 rounded text-sm font-bold uppercase tracking-wide transition-opacity hover:opacity-85"
              style={{ background: gold, color: "#080808", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}>
              {editingId ? "Salvar alterações" : "Adicionar contato"}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}
                className="px-5 py-2.5 rounded text-sm font-bold uppercase tracking-wide"
                style={{ background: "transparent", border: `1px solid ${goldBorder}`, color: grayLight, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${goldBorder}`, background: dark2 }}>
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "rgba(200,169,110,0.12)" }}>
          <svg width="14" height="14" fill="none" stroke={gray} strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text" placeholder="Buscar..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 text-sm bg-transparent focus:outline-none"
            style={{ color: white }}
          />
          <span className="text-xs" style={{ color: gray }}>{filtered.length}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-sm" style={{ color: gray }}>Nenhum contato encontrado.</p>
          </div>
        ) : (
          <ul>
            {filtered.map((contact, i) => {
              const ds = daysSince(contact.lastVisit);
              return (
                <li key={contact.id}
                  className="flex items-start gap-3 px-4 py-3"
                  style={{ borderTop: i > 0 ? "1px solid rgba(200,169,110,0.08)" : undefined }}
                >
                  <div className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                    style={{ background: goldMuted, border: `1px solid ${goldBorder}`, color: gold, fontFamily: "'Barlow Condensed', sans-serif" }}>
                    {contact.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="text-sm font-medium" style={{ color: white }}>{contact.name}</p>
                      {contact.tags?.map((tag) => <TagBadge key={tag} tag={tag} />)}
                    </div>
                    <p className="text-xs" style={{ color: gray }}>
                      {contact.phone}
                      {contact.note && ` · ${contact.note}`}
                      {ds !== null && (
                        <span className="ml-2">
                          · última visita: <DaysBadge days={ds} />
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => handleEdit(contact)}
                      className="p-1.5 rounded transition-colors" style={{ color: gray }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = gold)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = gray)}>
                      <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                      </svg>
                    </button>
                    <button onClick={() => handleDelete(contact.id)}
                      className="p-1.5 rounded transition-colors" style={{ color: gray }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = gray)}>
                      <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                      </svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
