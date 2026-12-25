import { exigirAcesso } from "@/lib/acesso";
import { enderecoDoApp } from "@/lib/config";
import { perfil, webhookLigado } from "@/lib/instagram";
import { ligar } from "../acoes";

export default async function Conexao({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  await exigirAcesso();
  const { erro, ok } = await searchParams;
  let usuario = "";
  let falha = "";
  let ligado = false;
  try {
    usuario = (await perfil()).username;
    ligado = await webhookLigado();
  } catch (e) {
    falha = e instanceof Error ? e.message : String(e);
  }
  const app = enderecoDoApp();
  return (
    <>
      <h1>Conexão</h1>
      {erro && <p className="aviso" role="alert">Não ligou: {erro}</p>}
      {ok && <p className="aviso ok" role="status">Avisos ligados. Agora comente com outro perfil para testar.</p>}
      <section className="cartao dentro">
        <div className="linha"><h2>1. Conta do Instagram</h2><span className={`selo ${usuario ? "ok" : "ruim"}`}>{usuario ? `@${usuario}` : "Sem conexão"}</span></div>
        {falha && <p className="aviso">{falha}</p>}
      </section>
      <section className="cartao dentro">
        <h2>2. Dados para colar na Meta</h2>
        <div><p className="mini fraco">URL de callback</p><code className="copiar">{app}/api/webhook</code></div>
        <div><p className="mini fraco">Verificar token</p><code className="copiar">{process.env.WEBHOOK_VERIFY_TOKEN || "Falta WEBHOOK_VERIFY_TOKEN"}</code></div>
        <div><p className="mini fraco">URL da Política de Privacidade</p><code className="copiar">{app}/privacidade</code></div>
      </section>
      <section className="cartao dentro">
        <div className="linha"><h2>3. Avisos de comentário e direct</h2><span className={`selo ${ligado ? "ok" : ""}`}>{ligado ? "Ligados" : "Desligados"}</span></div>
        <p className="fraco">Depois de salvar a URL na Meta e marcar comments, messages e messaging_postbacks, ligue os avisos da sua conta.</p>
        <form action={ligar}><button className="principal">{ligado ? "Ligar de novo" : "Ligar avisos"}</button></form>
      </section>
    </>
  );
}
