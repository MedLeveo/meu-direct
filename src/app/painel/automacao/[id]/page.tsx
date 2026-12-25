import { notFound } from "next/navigation";
import { exigirAcesso } from "@/lib/acesso";
import { db, exigir, type Automacao } from "@/lib/db";
import { posts, type Post } from "@/lib/instagram";
import { Formulario } from "./formulario";

export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  await exigirAcesso();
  const { id } = await params;
  let a: Automacao | null = null;
  if (id !== "nova") {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    a = exigir(await db().from("automacoes").select("*").eq("id", id).maybeSingle(), "automação") as Automacao | null;
    if (!a) notFound();
  }
  let lista: Post[] = [];
  let erro = "";
  try {
    lista = await posts();
  } catch (e) {
    erro = e instanceof Error ? e.message : String(e);
  }
  return <Formulario a={a} posts={lista} erroPosts={erro} />;
}
