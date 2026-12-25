/* Lê o aviso (webhook) que a Meta manda e devolve só o que interessa. */

export type Evento =
  | { tipo: "comentario"; conta: string; comentario: string; pessoa: string; username: string | null; texto: string; medias: string[] }
  | { tipo: "botao"; conta: string; pessoa: string; entrega: string }
  | { tipo: "mensagem"; conta: string; pessoa: string };

export const PREFIXO = "entregar:";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function lerEventos(corpo: any): Evento[] {
  if (corpo?.object !== "instagram") return [];
  const eventos: Evento[] = [];

  for (const entrada of corpo.entry ?? []) {
    const conta = String(entrada.id ?? "");
    if (!conta) continue;

    for (const { field, value: v } of entrada.changes ?? []) {
      if (field !== "comments" || !v) continue;
      const comentario = String(v.comment_id ?? v.id ?? "");
      const pessoa = String(v.from?.id ?? "");
      // O comentário da própria conta (a resposta pública) não pode disparar de novo.
      if (!comentario || !pessoa || pessoa === conta) continue;
      eventos.push({
        tipo: "comentario",
        conta,
        comentario,
        pessoa,
        username: v.from?.username ?? null,
        texto: v.text ?? "",
        medias: [v.media?.id, v.media?.original_media_id].filter(Boolean).map(String),
      });
    }

    for (const m of entrada.messaging ?? []) {
      const pessoa = String(m.sender?.id ?? "");
      if (!pessoa || pessoa === conta || m.message?.is_echo) continue;
      const payload: string = m.postback?.payload ?? m.message?.quick_reply?.payload ?? "";
      if (payload.startsWith(PREFIXO)) eventos.push({ tipo: "botao", conta, pessoa, entrega: payload.slice(PREFIXO.length) });
      else if (m.message && !m.message.is_deleted) eventos.push({ tipo: "mensagem", conta, pessoa });
    }
  }
  return eventos;
}
