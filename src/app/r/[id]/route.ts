import { NextResponse, type NextRequest } from "next/server";
import { db, exigir } from "@/lib/db";

// A prévia do link feita por robôs não conta como abertura.
const ROBO = /facebookexternalhit|meta-external|facebot|bot\b|crawler|spider|preview/i;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse("Link inválido", { status: 404 });
  const res = await db().from("entregas").select("aberto_em, automacoes(link_url)").eq("id", id).maybeSingle();
  const e = exigir(res, "buscar link") as unknown as { aberto_em: string | null; automacoes: { link_url: string } } | null;
  if (!e) return new NextResponse("Link não encontrado", { status: 404 });
  if (!e.aberto_em && !ROBO.test(req.headers.get("user-agent") ?? "")) {
    const r = await db().from("entregas").update({ aberto_em: new Date().toISOString() }).eq("id", id);
    if (r.error) console.error("marcar abertura:", r.error.message); // não impede a pessoa de abrir
  }
  return NextResponse.redirect(e.automacoes.link_url, 302);
}
