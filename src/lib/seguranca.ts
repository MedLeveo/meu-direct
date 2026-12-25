import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export function igual(a: string, b: string): boolean {
  const h = (x: string) => createHash("sha256").update(x).digest();
  return timingSafeEqual(h(a), h(b));
}

// Prova que o aviso veio mesmo da Meta.
export function assinaturaValida(corpo: string, cabecalho: string | null): boolean {
  const segredo = process.env.META_APP_SECRET;
  if (!segredo || !cabecalho) return false;
  return igual(cabecalho, `sha256=${createHmac("sha256", segredo).update(corpo).digest("hex")}`);
}

const DIAS = 30;

function assinar(validade: string): string {
  const senha = process.env.PAINEL_SENHA;
  if (!senha) throw new Error("Falta PAINEL_SENHA");
  return createHmac("sha256", senha).update(`painel:${validade}`).digest("hex");
}

export function criarSessao(): { valor: string; maxAge: number } {
  const validade = String(Date.now() + DIAS * 86_400_000);
  return { valor: `${validade}.${assinar(validade)}`, maxAge: DIAS * 86_400 };
}

export function sessaoValida(valor: string | undefined): boolean {
  const [validade, assinatura] = (valor ?? "").split(".");
  return !!validade && !!assinatura && Number(validade) > Date.now() && igual(assinatura, assinar(validade));
}
