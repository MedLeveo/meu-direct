import { exigirAcesso } from "@/lib/acesso";
import { db, exigir, type Entrega } from "@/lib/db";
import { apagarEntrega } from "../acoes";

function situacao(e: Entrega): [string, string] {
  if (e.status === "falhou") return ["Falhou", "ruim"];
  if (e.aberto_em) return ["Abriu o link", "ok"];
  if (e.status === "entregue") return [e.lembrete_em ? "Recebeu e foi lembrado" : "Recebeu o link", "ok"];
  if (e.status === "abertura") return ["Falta tocar no botão", ""];
  if (e.status === "repetido") return ["Já tinha recebido", ""];
  return ["Enviando", ""];
}

const hora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function Entregas() {
  await exigirAcesso();
  const res = await db().from("entregas").select("*, automacoes(nome)").order("criado_em", { ascending: false }).limit(100);
  const lista = exigir(res, "entregas") as (Entrega & { automacoes: { nome: string } })[];
  return (
    <>
      <div><h1>Entregas</h1><p className="fraco">As últimas 100 pessoas. Para testar de novo com o mesmo perfil, apague a entrega dele.</p></div>
      <section className="cartao rolar">
        {lista.length === 0 ? (
          <div className="vazio"><h2>Ninguém pediu ainda</h2><p className="fraco">Comente a palavra-chave usando outro perfil para testar.</p></div>
        ) : (
          <table>
            <thead><tr><th>Pessoa</th><th>Comentou</th><th>Automação</th><th>Situação</th><th>Quando</th><th /></tr></thead>
            <tbody>
              {lista.map((e) => {
                const [texto, cor] = situacao(e);
                return (
                  <tr key={e.id}>
                    <td><strong>{e.username ? `@${e.username}` : "Sem nome"}</strong></td>
                    <td>{e.texto}</td>
                    <td>{e.automacoes.nome}</td>
                    <td><span className={`selo ${cor}`}>{texto}</span>{e.erro && <div className="mini fraco" style={{ maxWidth: 280 }}>{e.erro}</div>}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{hora.format(new Date(e.criado_em))}</td>
                    <td className="n"><form action={apagarEntrega.bind(null, e.id)}><button className="miudo">Apagar</button></form></td>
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
