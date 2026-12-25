import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessaoValida } from "./seguranca";

export const COOKIE = "painel";

export async function exigirAcesso(): Promise<void> {
  if (!sessaoValida((await cookies()).get(COOKIE)?.value)) redirect("/entrar");
}
