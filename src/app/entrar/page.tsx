import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE } from "@/lib/acesso";
import { criarSessao, igual } from "@/lib/seguranca";

async function entrar(dados: FormData) {
  "use server";
  const senha = process.env.PAINEL_SENHA;
  if (!senha || !igual(String(dados.get("senha") ?? ""), senha)) {
    await new Promise((r) => setTimeout(r, 1000)); // atrapalha quem tenta adivinhar
    redirect("/entrar?erro=1");
  }
  const s = criarSessao();
  (await cookies()).set(COOKIE, s.valor, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: s.maxAge, path: "/" });
  redirect("/painel");
}

export default async function Entrar({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return (
    <main className="entrar">
      <form action={entrar}>
        <h1>Meu Direct</h1>
        {erro && <p className="aviso" role="alert">Senha errada. Tente de novo.</p>}
        <label>
          Senha
          <input name="senha" type="password" autoComplete="current-password" required autoFocus />
        </label>
        <button className="principal">Entrar</button>
      </form>
    </main>
  );
}
