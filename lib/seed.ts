import { templatesStorage } from "./storage";

const seedData = [
  // ── CLUBE DE ASSINATURA ───────────────────────────────────────────
  {
    title: "Cobrança — Clube (vencimento amanhã)",
    body: `Olá, {nome}.

Passando pra lembrar que o vencimento do seu Clube de Manutenção é *amanhã*.

Valor: R$ [VALOR]
Forma de pagamento: [PIX / BOLETO / CARTÃO]

Qualquer dúvida, é só falar aqui. Estamos à disposição.

— Estudio Vitor di Luna`,
  },
  {
    title: "Cobrança — Clube (vencimento hoje)",
    body: `{nome}, bom dia.

Hoje é o dia de renovar o seu Clube de Manutenção.

Para garantir que seu atendimento continue sem interrupção, basta realizar o pagamento:

Valor: R$ [VALOR]
Chave PIX: [CHAVE]

Confirme aqui quando estiver pago.

— Estudio Vitor di Luna`,
  },
  {
    title: "Cobrança — Clube (em atraso)",
    body: `{nome}, tudo bem?

Identificamos que o seu Clube de Manutenção está com pagamento em aberto desde [DATA].

Para não perder o benefício do plano e garantir seu próximo atendimento, regularize sua situação:

Valor: R$ [VALOR]
Chave PIX: [CHAVE]

Se tiver algum imprevisto, nos avise. Estamos aqui pra encontrar uma solução.

— Estudio Vitor di Luna`,
  },
  {
    title: "Confirmação — Clube renovado",
    body: `{nome}, boa notícia.

Seu Clube de Manutenção foi renovado com sucesso.

Próximo agendamento disponível a partir de [DATA].
Para marcar, é só falar aqui no WhatsApp.

Obrigado pela confiança.

— Estudio Vitor di Luna`,
  },

  // ── MANUTENÇÃO ────────────────────────────────────────────────────
  {
    title: "Lembrete — Manutenção (30 dias)",
    body: `Oi, {nome}.

Já faz cerca de 30 dias desde a sua última manutenção aqui no estúdio.

Esse é o período ideal pra garantir que sua prótese continue com o melhor aspecto — fixação, acabamento e naturalidade em dia.

Quer agendar? Me fala sua disponibilidade.

— Estudio Vitor di Luna`,
  },
  {
    title: "Lembrete — Manutenção (45+ dias, urgente)",
    body: `{nome}, tudo certo?

Faz mais de 45 dias desde a sua última manutenção e queremos que você continue com o melhor resultado possível.

Quando a manutenção atrasa, a fixação perde força e o aspecto natural pode ser comprometido. Vale a pena não deixar passar muito mais.

Agenda aqui com a gente. Temos horários essa semana.

— Estudio Vitor di Luna`,
  },
  {
    title: "Confirmação de agendamento",
    body: `{nome}, agendamento confirmado!

Data: [DATA]
Horário: [HORÁRIO]
Local: Rua Agenor Lopes, 25 — Sala 1402, Recife

Chegue com 5 minutinhos de antecedência. Qualquer imprevisto, nos avise.

Até lá!

— Estudio Vitor di Luna`,
  },

  // ── REATIVAÇÃO ────────────────────────────────────────────────────
  {
    title: "Reativação — 60 dias sem visita",
    body: `Oi, {nome}. Sentimos sua falta por aqui.

Faz um tempo que não te vemos no estúdio. Tudo bem?

Se precisar de manutenção ou quiser uma avaliação do estado atual da sua prótese, estamos à disposição. Um retorno simples pode fazer toda a diferença no resultado.

Quando puder, me chama aqui.

— Estudio Vitor di Luna`,
  },
  {
    title: "Reativação — 90+ dias com oferta",
    body: `{nome}, boa tarde.

Já faz alguns meses que não nos vemos, e gostaríamos de ter você de volta.

Para facilitar seu retorno, temos uma condição especial aguardando por você: [DESCREVER OFERTA].

Válido até [DATA LIMITE].

Se quiser saber mais, é só responder aqui. Sem compromisso.

— Estudio Vitor di Luna`,
  },
  {
    title: "Reativação — Última tentativa",
    body: `{nome}, uma última palavra.

Não queremos perder o contato com você. Há algum tempo sem notícias — se houver algo que possamos fazer diferente ou melhorar, gostaríamos muito de saber.

Se decidir voltar, estaremos aqui. O estúdio continua o mesmo: cuidado, discrição e resultado natural.

Um abraço.

— Estudio Vitor di Luna`,
  },

  // ── RELACIONAMENTO ────────────────────────────────────────────────
  {
    title: "Boas-vindas — Novo cliente",
    body: `{nome}, seja bem-vindo ao Estudio Vitor di Luna.

É um prazer tê-lo como cliente. Nosso compromisso é com o seu resultado — natural, discreto e de qualidade.

Guarde este contato. Sempre que precisar agendar, tirar dúvidas ou falar sobre sua prótese, estamos aqui.

Até breve.

— Vitor di Luna`,
  },
  {
    title: "Pós-atendimento — Feedback",
    body: `{nome}, tudo bem por aí?

Esperamos que esteja satisfeito com o resultado do seu atendimento.

Se tiver algum comentário, sugestão ou quiser compartilhar como ficou, adoraríamos ouvir. E se quiser nos avaliar no Google, seria muito importante pra gente: [LINK]

Obrigado pela confiança.

— Estudio Vitor di Luna`,
  },
  {
    title: "Aniversário do cliente",
    body: `{nome}, parabéns!

No seu aniversário, o Estudio Vitor di Luna quer celebrar com você.

Como presente, preparamos [DESCREVER BENEFÍCIO] válido durante todo o mês do seu aniversário.

Aproveite e agende quando quiser.

Um abraço,
— Vitor di Luna`,
  },
];

/**
 * Popula os templates padrão caso o localStorage esteja vazio.
 * Sem chave de controle — simplesmente checa se há dados.
 */
export function seedIfNeeded(): void {
  try {
    const existing = localStorage.getItem("zap_templates");
    const parsed = existing ? JSON.parse(existing) : [];
    if (Array.isArray(parsed) && parsed.length > 0) return;
    seedData.forEach((t) => templatesStorage.add(t));
  } catch {
    // localStorage indisponível (SSR ou private mode)
  }
}
