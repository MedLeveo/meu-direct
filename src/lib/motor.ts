import { enderecoDoApp } from "./config";
import { db, exigir, type Automacao, type Entrega } from "./db";
import { PREFIXO, type Evento } from "./eventos";
import * as ig from "./instagram";
import { escolher } from "./palavras";

const HORA = 3_600_000;
const erroDe = (e: unknown) => (e instanceof Error ? e.message : String(e));
const agora = () => new Date().toISOString();
const antes = (ms: number) => new Date(Date.now() - ms).toISOString();

async function atualizar(id: string, campos: Partial<Entrega>) {
  exigir(await db().from("entregas").update(campos).eq("id", id).select("id"), "atualizar entrega");
}

// Só um processo consegue mudar o status: é isso que impede mensagem em dobro.
async function travar(id: string, de: Entrega["status"][], campos: Partial<Entrega>): Promise<Entrega | null> {
  const res = await db().from("entregas").update(campos).eq("id", id).in("status", de).select("*");
  return (exigir(res, "travar entrega") as Entrega[])[0] ?? null;
}

async function automacaoDe(e: Entrega): Promise<Automacao> {
  return exigir(await db().from("automacoes").select("*").eq("id", e.automacao_id).single(), "buscar automação") as Automacao;
}

// Os eventos são gravados antes do 200 para a Meta. O envio vem depois.
export async function receber(ev: Evento): Promise<(() => Promise<void>) | null> {
  if (ev.tipo === "comentario") {
    const id = await registrar(ev);
    return id ? () => abrir(id) : null;
  }
  if (ev.tipo === "botao") return () => entregar(ev.entrega, ev.pessoa);

  // Quem responde qualquer coisa em vez de tocar no botão também recebe.
  const res = await db()
    .from("entregas")
    .select("id")
    .eq("pessoa_id", ev.pessoa)
    .eq("status", "abertura")
    .gte("criado_em", antes(7 * 24 * HORA))
    .order("criado_em", { ascending: false })
    .limit(1);
  const aberta = (exigir(res, "buscar entrega aberta") as { id: string }[])[0];
  return aberta ? () => entregar(aberta.id, ev.pessoa) : null;
}

async function registrar(ev: Extract<Evento, { tipo: "comentario" }>): Promise<string | null> {
  const lista = exigir(await db().from("automacoes").select("*").eq("ativa", true).order("criado_em", { ascending: false }), "buscar automações") as Automacao[];
  const a = escolher(lista, ev.texto, ev.medias);
  if (!a) return null;

  const jaTem = exigir(
    await db().from("entregas").select("id").eq("automacao_id", a.id).eq("pessoa_id", ev.pessoa).not("status", "in", "(repetido,falhou)").limit(1),
    "buscar entregas anteriores",
  ) as { id: string }[];

  const res = await db()
    .from("entregas")
    .insert({
      automacao_id: a.id,
      comentario_id: ev.comentario,
      pessoa_id: ev.pessoa,
      username: ev.username,
      texto: ev.texto.slice(0, 500),
      status: jaTem.length ? "repetido" : "recebido",
    })
    .select("id")
    .single();
  if (res.error?.code === "23505") return null; // a Meta avisou duas vezes do mesmo comentário
  const { id } = exigir(res, "registrar comentário") as { id: string };
  return jaTem.length ? null : id;
}

export async function abrir(id: string): Promise<void> {
  const e = await travar(id, ["recebido"], { status: "enviando" });
  if (!e) return;
  const avisos: string[] = [];
  try {
    const a = await automacaoDe(e);
    if (a.resposta_publica) {
      await ig.responderComentario(e.comentario_id, a.resposta_publica).catch((x) => avisos.push(`Resposta pública falhou: ${erroDe(x)}`));
    }
    const para = { comment_id: e.comentario_id };
    try {
      await ig.enviarComBotao(para, a.abertura, { type: "postback", title: a.botao, payload: `${PREFIXO}${e.id}` });
    } catch (x) {
      // Se a Meta recusar o botão, vai como texto, e a resposta da pessoa libera a entrega.
      await ig.enviarTexto(para, `${a.abertura}\n\nResponde aqui que eu te envio.`);
      avisos.push(`Foi sem botão: ${erroDe(x)}`);
    }
    // A pessoa pode tocar no botão antes desta linha: por isso só muda se ainda estiver "enviando".
    await travar(e.id, ["enviando"], { status: "abertura", erro: avisos.join(" | ") || null });
  } catch (x) {
    await atualizar(e.id, { status: "falhou", erro: [...avisos, erroDe(x)].join(" | ") });
  }
}

export async function entregar(id: string, pessoa: string): Promise<void> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  const e = await travar(id, ["enviando", "abertura", "falhou"], { status: "entregando", pessoa_id: pessoa, respondeu_em: agora() });
  if (!e) return;
  try {
    const a = await automacaoDe(e);
    const url = `${enderecoDoApp()}/r/${e.id}`; // passa pelo app para saber quem abriu
    try {
      await ig.enviarComBotao({ id: pessoa }, a.entrega, { type: "web_url", title: a.link_titulo, url });
    } catch {
      await ig.enviarTexto({ id: pessoa }, `${a.entrega}\n\n${url}`);
    }
    await atualizar(e.id, { status: "entregue", entregue_em: agora(), erro: null });
  } catch (x) {
    await atualizar(e.id, { status: "falhou", erro: erroDe(x) });
  }
}

// Chamado a cada 5 minutos: refaz o que ficou parado e manda os lembretes.
export async function ciclo(): Promise<{ refeitas: number; lembretes: number }> {
  const paradas = exigir(
    await db().from("entregas").select("id").eq("status", "recebido").lt("criado_em", antes(2 * 60_000)).gte("criado_em", antes(24 * HORA)).limit(20),
    "buscar paradas",
  ) as { id: string }[];
  for (const p of paradas) await abrir(p.id);

  // Entrega interrompida no meio: vira falha, e um novo toque no botão refaz.
  const cortadas = await db().from("entregas").update({ status: "falhou", erro: "Entrega interrompida" }).eq("status", "entregando").lt("respondeu_em", antes(5 * 60_000)).select("id");
  exigir(cortadas, "liberar entregas interrompidas");

  // A Meta só aceita mensagem até 24h depois da última ação da pessoa. Paramos em 23h.
  const res = await db()
    .from("entregas")
    .select("id, pessoa_id, respondeu_em, entregue_em, automacoes!inner(lembrete, lembrete_minutos)")
    .eq("status", "entregue")
    .is("aberto_em", null)
    .is("lembrete_em", null)
    .not("automacoes.lembrete", "is", null)
    .eq("automacoes.ativa", true)
    .gte("respondeu_em", antes(23 * HORA))
    .order("entregue_em")
    .limit(200);
  const fila = exigir(res, "buscar lembretes") as unknown as (Pick<Entrega, "id" | "pessoa_id" | "entregue_em"> & {
    automacoes: { lembrete: string; lembrete_minutos: number };
  })[];
  const naHora = fila.filter((e) => Date.parse(e.entregue_em!) <= Date.now() - e.automacoes.lembrete_minutos * 60_000).slice(0, 20);

  let lembretes = 0;
  for (const e of naHora) {
    const trava = await db().from("entregas").update({ lembrete_em: agora() }).eq("id", e.id).is("lembrete_em", null).is("aberto_em", null).select("id");
    if (!(exigir(trava, "travar lembrete") as unknown[]).length) continue;
    try {
      await ig.enviarTexto({ id: e.pessoa_id }, e.automacoes.lembrete);
      lembretes++;
    } catch (x) {
      await atualizar(e.id, { erro: `Lembrete falhou: ${erroDe(x)}` });
    }
  }
  return { refeitas: paradas.length, lembretes };
}
