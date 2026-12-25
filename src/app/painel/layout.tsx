import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { COOKIE, exigirAcesso } from "@/lib/acesso";

async function sair() {
  "use server";
  (await cookies()).delete(COOKIE);
  redirect("/entrar");
}

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  await exigirAcesso();
  return (
    <>
      <header className="topo">
        <div>
          <Link href="/painel" className="marca">Meu Direct</Link>
          <nav>
            <Link href="/painel">Automações</Link>
            <Link href="/painel/entregas">Entregas</Link>
            <Link href="/painel/conexao">Conexão</Link>
          </nav>
          <form action={sair}><button className="miudo">Sair</button></form>
        </div>
      </header>
      <main className="pagina">{children}</main>
    </>
  );
}
