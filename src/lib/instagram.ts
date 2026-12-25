/* Conversa com a API do Instagram (login unificado, graph.facebook.com). */

export type Post = { id: string; caption?: string; permalink: string; thumbnail_url?: string; media_url?: string; media_type: string };

function base(): string {
  return `${process.env.GRAPH_URL || "https://graph.facebook.com"}/${process.env.GRAPH_VERSAO || "v27.0"}`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function chamar(metodo: "GET" | "POST", caminho: string, dados: Record<string, unknown> = {}): Promise<any> {
  const token = process.env.INSTAGRAM_TOKEN;
  if (!token) throw new Error("Falta INSTAGRAM_TOKEN");
  const url = new URL(`${base()}/${caminho}`);
  if (metodo === "GET") for (const [k, v] of Object.entries(dados)) url.searchParams.set(k, String(v));
  const resp = await fetch(url, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: metodo === "POST" ? JSON.stringify(dados) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const json: any = await resp.json().catch(() => null);
  if (json?.error) throw new Error(`Meta [${json.error.code}] ${json.error.message}`);
  if (!resp.ok || !json) throw new Error(`Meta respondeu HTTP ${resp.status}`);
  return json;
}

let contaCache: string | null = null;

export async function contaId(): Promise<string> {
  if (process.env.INSTAGRAM_ID) return process.env.INSTAGRAM_ID;
  if (contaCache) return contaCache;
  const { data } = await chamar("GET", "me/assigned_instagram_accounts");
  if (!data?.length) throw new Error("O token não enxerga nenhuma conta do Instagram. Gere o token de novo e escolha a sua conta.");
  // Responder pela conta errada é pior do que não responder.
  if (data.length > 1) throw new Error(`O token enxerga ${data.length} contas. Preencha INSTAGRAM_ID com uma delas: ${data.map((c: any) => c.id).join(", ")}`);
  return (contaCache = String(data[0].id));
}

export async function perfil(): Promise<{ username: string }> {
  return chamar("GET", await contaId(), { fields: "username" });
}

export async function posts(): Promise<Post[]> {
  const r = await chamar("GET", `${await contaId()}/media`, { fields: "id,caption,permalink,thumbnail_url,media_url,media_type", limit: 18 });
  return r.data ?? [];
}

const CAMPOS = ["comments", "messages", "messaging_postbacks"];

export async function camposLigados(): Promise<string[]> {
  const r = await chamar("GET", `${await contaId()}/subscribed_apps`);
  return (r.data ?? []).flatMap((a: any) => a.subscribed_fields ?? []);
}

export async function ligarAvisos(): Promise<void> {
  await chamar("POST", `${await contaId()}/subscribed_apps`, { subscribed_fields: CAMPOS.join(",") });
}

export async function webhookLigado(): Promise<boolean> {
  const campos = await camposLigados();
  return CAMPOS.every((c) => campos.includes(c));
}

export async function responderComentario(comentario: string, texto: string): Promise<void> {
  await chamar("POST", `${comentario}/replies`, { message: texto });
}

type Destino = { id: string } | { comment_id: string };
type Botao = { type: "postback"; title: string; payload: string } | { type: "web_url"; title: string; url: string };

export async function enviarTexto(para: Destino, texto: string): Promise<void> {
  await chamar("POST", `${await contaId()}/messages`, { recipient: para, message: { text: texto } });
}

export async function enviarComBotao(para: Destino, texto: string, botao: Botao): Promise<void> {
  await chamar("POST", `${await contaId()}/messages`, {
    recipient: para,
    message: {
      attachment: {
        type: "template",
        payload: { template_type: "button", text: texto.slice(0, 640), buttons: [{ ...botao, title: botao.title.slice(0, 20) }] },
      },
    },
  });
}
