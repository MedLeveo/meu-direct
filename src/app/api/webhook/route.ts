import { after, NextResponse, type NextRequest } from "next/server";
import { lerEventos } from "@/lib/eventos";
import { contaId } from "@/lib/instagram";
import { receber } from "@/lib/motor";
import { assinaturaValida, igual } from "@/lib/seguranca";

export const maxDuration = 60;

// A Meta chama uma vez para conferir o endereço.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const token = process.env.WEBHOOK_VERIFY_TOKEN;
  if (token && q.get("hub.mode") === "subscribe" && igual(q.get("hub.verify_token") ?? "", token)) {
    return new NextResponse(q.get("hub.challenge") ?? "");
  }
  return new NextResponse("Token de verificação não confere", { status: 403 });
}

export async function POST(req: NextRequest) {
  const corpo = await req.text();
  if (!assinaturaValida(corpo, req.headers.get("x-hub-signature-256"))) return new NextResponse("Assinatura inválida", { status: 403 });

  // Se o banco falhar aqui, sai erro 500 e a Meta manda o aviso de novo.
  const eventos = lerEventos(JSON.parse(corpo));
  if (eventos.length) {
    const minha = await contaId();
    for (const ev of eventos.filter((e) => e.conta === minha)) {
      const enviar = await receber(ev);
      if (enviar) after(() => enviar().catch((e) => console.error("envio:", e)));
    }
  }
  return NextResponse.json({ ok: true });
}
