export const CONTACT_TAGS = [
  "Clube ativo",
  "Clube inativo",
  "Novo cliente",
  "Manutenção atrasada",
  "VIP",
] as const;

export type ContactTag = (typeof CONTACT_TAGS)[number];

export type Contact = {
  id: string;
  name: string;
  phone: string;
  note?: string;
  tags?: string[];
  lastVisit?: string; // YYYY-MM-DD
  createdAt: string;
};

export type Template = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const contactsStorage = {
  getAll: (): Contact[] => getItem<Contact[]>("zap_contacts", []),
  save: (contacts: Contact[]) => setItem("zap_contacts", contacts),
  add: (contact: Omit<Contact, "id" | "createdAt">): Contact => {
    const contacts = contactsStorage.getAll();
    const newContact: Contact = {
      ...contact,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    contactsStorage.save([...contacts, newContact]);
    return newContact;
  },
  update: (id: string, data: Partial<Omit<Contact, "id" | "createdAt">>) => {
    const contacts = contactsStorage.getAll();
    contactsStorage.save(contacts.map((c) => (c.id === id ? { ...c, ...data } : c)));
  },
  remove: (id: string) => {
    contactsStorage.save(contactsStorage.getAll().filter((c) => c.id !== id));
  },
  importMany: (rows: Omit<Contact, "id" | "createdAt">[]): number => {
    const existing = contactsStorage.getAll();
    const existingPhones = new Set(existing.map((c) => c.phone.replace(/\D/g, "")));
    const toAdd = rows.filter((r) => !existingPhones.has(r.phone.replace(/\D/g, "")));
    const newContacts: Contact[] = toAdd.map((r) => ({
      ...r,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }));
    contactsStorage.save([...existing, ...newContacts]);
    return newContacts.length;
  },
};

export const templatesStorage = {
  getAll: (): Template[] => getItem<Template[]>("zap_templates", []),
  save: (templates: Template[]) => setItem("zap_templates", templates),
  add: (template: Omit<Template, "id" | "createdAt">): Template => {
    const templates = templatesStorage.getAll();
    const newTemplate: Template = {
      ...template,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    templatesStorage.save([...templates, newTemplate]);
    return newTemplate;
  },
  update: (id: string, data: Partial<Omit<Template, "id" | "createdAt">>) => {
    const templates = templatesStorage.getAll();
    templatesStorage.save(templates.map((t) => (t.id === id ? { ...t, ...data } : t)));
  },
  remove: (id: string) => {
    templatesStorage.save(templatesStorage.getAll().filter((t) => t.id !== id));
  },
  duplicate: (id: string) => {
    const all = templatesStorage.getAll();
    const original = all.find((t) => t.id === id);
    if (!original) return;
    templatesStorage.add({ title: `${original.title} (cópia)`, body: original.body });
  },
};

export function personalizeMessage(template: string, contact: Contact): string {
  const daysSince = contact.lastVisit
    ? Math.floor((Date.now() - new Date(contact.lastVisit).getTime()) / 86_400_000)
    : null;

  return template
    .replace(/\{nome\}/gi, contact.name)
    .replace(/\{telefone\}/gi, contact.phone)
    .replace(/\{observacao\}/gi, contact.note ?? "")
    .replace(/\{dias_sem_visita\}/gi, daysSince !== null ? String(daysSince) : "");
}

export function buildWaLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}

export function daysSince(dateStr: string | undefined): number | null {
  if (!dateStr) return null;
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000);
}
