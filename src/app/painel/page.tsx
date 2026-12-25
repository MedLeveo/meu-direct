import Link from "next/link";
import { exigirAcesso } from "@/lib/acesso";
import { db, exigir, type Automacao, type Resumo } from "@/lib/db";
import { alternar } from "./acoes";

const pct = (parte: number, todo: number) => (todo ? `${Math.round((parte / todo) * 100)}%` : "–");

export default async function Painel() {
  await exigirAcesso();
  const [a, r] = await Promise.all([
    db().from("automacoes").select("*").order("criado_em", { ascending: false }),
    db().from("resumo").select("*"),
  ]);
  const lista = exigir(a, "automações") as Automacao[];
  const resumo = exigir(r, "números") as Resumo[];
  const de = (id: string) => resumo.find((x) => x.automacao_id === id) ?? { comentarios: 0, entregues: 0, abriram: 0, falhas: 0 };
  const soma = (k: "comentarios" | "entregues" | "abriram" | "falhas") => resumo.reduce((t, x) => t + x[k], 0);

  return (
    <>
      <div className="linha">
        <h1>Automações</h1>
        <Link className="botao principal" href="/painel/automacao/nova">Nova automação</Link>
      </div>
      <section className="numeros" aria-label="Totais">
        <div><strong>{soma("comentarios")}</strong><span className="fraco">pediram</span></div>
        <div><strong>{soma("entregues")}</strong><span className="fraco">receberam o link</span></div>
        <div><strong>{soma("abriram")}</strong><span className="fraco">abriram ({pct(soma("abriram"), soma("entregues"))})</span></div>
        <div><strong>{soma("falhas")}</strong><span className="fraco">falharam</span></div>
      </section>
      <section className="cartao rolar">
        {lista.length === 0 ? (
          <div className="vazio">
            <h2>Nenhuma automação ainda</h2>
            <p className="fraco">Escolha uma palavra, escreva a mensagem e cole o link do seu material.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Automação</th><th className="n">Pediram</th><th className="n">Receberam</th><th className="n">Abriram</th><th>Situação</th><th /></tr>
            </thead>
            <tbody>
              {lista.map((x) => {
                const n = de(x.id);
                return (
                  <tr key={x.id}>
                    <td>
                      <Link href={`/painel/automacao/${x.id}`}><strong>{x.nome}</strong></Link>
                      <div>{x.palavras.map((p) => <span className="palavra" key={p}>{p}</span>)}<span className="mini fraco">{x.media_id ? "um post" : "todos os posts"}</span></div>
                    </td>
                    <td className="n">{n.comentarios}</td>
                    <td className="n">{n.entregues}</td>
                    <td className="n">{n.abriram} <span className="fraco mini">{pct(n.abriram, n.entregues)}</span></td>
                    <td><span className={`selo ${x.ativa ? "ok" : ""}`}>{x.ativa ? "Ligada" : "Pausada"}</span></td>
                    <td className="n">
                      <form action={alternar.bind(null, x.id, !x.ativa)}><button className="miudo">{x.ativa ? "Pausar" : "Ligar"}</button></form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
