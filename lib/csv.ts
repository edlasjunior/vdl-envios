import type { Contact } from "./storage";

type CsvRow = Omit<Contact, "id" | "createdAt">;

function detectSeparator(line: string): string {
  return line.includes(";") ? ";" : ",";
}

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

const NAME_ALIASES = ["nome", "name", "cliente", "contato"];
const PHONE_ALIASES = ["telefone", "celular", "whatsapp", "fone", "phone", "numero", "cel"];
const NOTE_ALIASES = ["observacao", "obs", "nota", "note", "descricao"];
const TAG_ALIASES = ["tag", "tags", "categoria", "grupo", "status"];
const VISIT_ALIASES = ["ultima_visita", "ultima visita", "lastvisit", "visita"];

function matchHeader(header: string, aliases: string[]): boolean {
  const h = normalizeHeader(header);
  return aliases.some((a) => h.includes(a));
}

export type CsvParseResult = {
  rows: CsvRow[];
  skipped: number;
  errors: string[];
};

export function parseCsv(raw: string): CsvParseResult {
  const lines = raw.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return { rows: [], skipped: 0, errors: ["Arquivo vazio ou sem dados."] };

  const sep = detectSeparator(lines[0]);
  const headers = lines[0].split(sep).map((h) => h.replace(/^["']|["']$/g, "").trim());

  const nameIdx = headers.findIndex((h) => matchHeader(h, NAME_ALIASES));
  const phoneIdx = headers.findIndex((h) => matchHeader(h, PHONE_ALIASES));

  if (nameIdx === -1 || phoneIdx === -1) {
    return {
      rows: [],
      skipped: 0,
      errors: [
        `Colunas obrigatórias não encontradas. Encontradas: ${headers.join(", ")}. Necessário: nome + telefone.`,
      ],
    };
  }

  const noteIdx = headers.findIndex((h) => matchHeader(h, NOTE_ALIASES));
  const tagIdx = headers.findIndex((h) => matchHeader(h, TAG_ALIASES));
  const visitIdx = headers.findIndex((h) => matchHeader(h, VISIT_ALIASES));

  const rows: CsvRow[] = [];
  const errors: string[] = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.replace(/^["']|["']$/g, "").trim());
    const name = cols[nameIdx]?.trim() ?? "";
    const phone = cols[phoneIdx]?.trim().replace(/\s/g, "") ?? "";

    if (!name || !phone) {
      skipped++;
      continue;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      errors.push(`Linha ${i + 1}: telefone inválido "${phone}"`);
      skipped++;
      continue;
    }

    const row: CsvRow = { name, phone: cleanPhone };
    if (noteIdx !== -1 && cols[noteIdx]) row.note = cols[noteIdx];
    if (tagIdx !== -1 && cols[tagIdx]) row.tags = [cols[tagIdx]];
    if (visitIdx !== -1 && cols[visitIdx]) {
      const d = cols[visitIdx].replace(/(\d{2})\/(\d{2})\/(\d{4})/, "$3-$2-$1");
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) row.lastVisit = d;
    }

    rows.push(row);
  }

  return { rows, skipped, errors };
}
