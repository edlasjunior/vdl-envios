export type TagStyle = { bg: string; text: string; border: string };

export const TAG_STYLES: Record<string, TagStyle> = {
  "Clube ativo":         { bg: "#bbf7d0", text: "#14532d", border: "#86efac" },
  "Clube inativo":       { bg: "#fecaca", text: "#7f1d1d", border: "#fca5a5" },
  "Novo cliente":        { bg: "#bfdbfe", text: "#1e3a8a", border: "#93c5fd" },
  "Manutenção atrasada": { bg: "#fde68a", text: "#78350f", border: "#fcd34d" },
  "VIP":                 { bg: "#fef3c7", text: "#78350f", border: "#fde68a" },
};

export const TAG_DEFAULT: TagStyle = {
  bg: "#fef3c7",
  text: "#78350f",
  border: "#fde68a",
};

export function tagStyle(tag: string): TagStyle {
  return TAG_STYLES[tag] ?? TAG_DEFAULT;
}
