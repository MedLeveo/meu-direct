import { NextResponse, type NextRequest } from "next/server";
import { ciclo } from "@/lib/motor";
import { igual } from "@/lib/seguranca";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || !igual(req.headers.get("authorization") ?? "", `Bearer ${segredo}`)) return new NextResponse("Não autorizado", { status: 401 });
  return NextResponse.json(await ciclo());
}
