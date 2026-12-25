"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAcesso } from "@/lib/acesso";
import { db, exigir } from "@/lib/db";
import { ligarAvisos } from "@/lib/instagram";

export type Estado = { erro: string } | null;

export async function salvar(id: string | null, _antes: Estado, f: FormData): Promise<Estado> {
  await exigirAcesso();
  const t = (nome: string) => String(f.get(nome) ?? "").trim();
  const palavras = [...new Set(t("palavras").split(",").map((p) => p.trim()).filter(Boolean))];
  const dados = {
    nome: t("nome"),
    palavras,
    media_id: t("media_id") || null,
    resposta_publica: t("resposta_publica") || null,
    abertura: t("abertura"),
    botao: t("botao"),
    entrega: t("entrega"),
    link_titulo: t("link_titulo"),
    link_url: t("link_url"),
    lembrete: t("lembrete") || null,
    lembrete_minutos: Number(t("lembrete_minutos")) || 60,
  };
  if (!palavras.length) return { erro: "Escreva pelo menos uma palavra-chave." };
  if (!dados.nome || !dados.abertura || !dados.botao || !dados.entrega || !dados.link_titulo) return { erro: "Preencha nome, mensagens e botões." };
  if (!/^https:\/\/\S+\.\S+/.test(dados.link_url)) return { erro: "O link do material precisa começar com https://" };

  const res = id ? await db().from("automacoes").update(dados).eq("id", id).select("id") : await db().from("automacoes").insert(dados).select("id");
  if (res.error) return { erro: `Não salvou: ${res.error.message}` };
  redirect("/painel");
}

export async function alternar(id: string, ativa: boolean) {
  await exigirAcesso();
  exigir(await db().from("automacoes").update({ ativa }).eq("id", id).select("id"), "ligar ou pausar");
  revalidatePath("/painel");
}

export async function apagarAutomacao(id: string) {
  await exigirAcesso();
  exigir(await db().from("automacoes").delete().eq("id", id).select("id"), "apagar automação");
  redirect("/painel");
}

export async function apagarEntrega(id: string) {
  await exigirAcesso();
  exigir(await db().from("entregas").delete().eq("id", id).select("id"), "apagar entrega");
  revalidatePath("/painel/entregas");
}

export async function ligar() {
  await exigirAcesso();
  let erro = "";
  try {
    await ligarAvisos();
  } catch (e) {
    erro = e instanceof Error ? e.message : String(e);
  }
  redirect(erro ? `/painel/conexao?erro=${encodeURIComponent(erro)}` : "/painel/conexao?ok=1");
}
