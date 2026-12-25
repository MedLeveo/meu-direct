"use client";

import { useActionState, useState } from "react";
import type { Automacao } from "@/lib/db";
import type { Post } from "@/lib/instagram";
import { apagarAutomacao, salvar } from "../../acoes";

const PADRAO = {
  nome: "",
  palavras: "",
  resposta_publica: "Te mandei no direct!",
  abertura: "Oi! Vi seu comentário. Toca no botão que eu te envio o material.",
  botao: "Quero receber",
  entrega: "Pronto, aqui está o seu material:",
  link_titulo: "Abrir material",
  link_url: "",
  lembrete: "Conseguiu abrir o material? O link está na mensagem acima.",
  lembrete_minutos: "60",
  media_id: "",
};

function inicial(a: Automacao | null): typeof PADRAO {
  if (!a) return PADRAO;
  return {
    nome: a.nome,
    palavras: a.palavras.join(", "),
    resposta_publica: a.resposta_publica ?? "",
    abertura: a.abertura,
    botao: a.botao,
    entrega: a.entrega,
    link_titulo: a.link_titulo,
    link_url: a.link_url,
    lembrete: a.lembrete ?? "",
    lembrete_minutos: String(a.lembrete_minutos),
    media_id: a.media_id ?? "",
  };
}

const TEMPOS = [["30", "30 minutos"], ["60", "1 hora"], ["180", "3 horas"], ["720", "12 horas"], ["1200", "20 horas"]];

export function Formulario({ a, posts, erroPosts }: { a: Automacao | null; posts: Post[]; erroPosts: string }) {
  const [v, setV] = useState(() => inicial(a));
  const [estado, acao, salvando] = useActionState(salvar.bind(null, a?.id ?? null), null);
  const [confirmar, setConfirmar] = useState(false);
  const campo = (nome: keyof typeof PADRAO) => ({
    name: nome,
    value: v[nome],
    onChange: (e: { target: { value: string } }) => setV({ ...v, [nome]: e.target.value }),
  });
  const tempos = TEMPOS.some(([m]) => m === v.lembrete_minutos) ? TEMPOS : [...TEMPOS, [v.lembrete_minutos, `${v.lembrete_minutos} minutos`]];
  const foraDaLista = v.media_id && !posts.some((p) => p.id === v.media_id);

  return (
    <>
      <h1>{a ? "Editar automação" : "Nova automação"}</h1>
      <div className="edicao">
        <form className="campos" action={acao}>
          {estado?.erro && <p className="aviso" role="alert">{estado.erro}</p>}
          <section className="cartao dentro">
            <h2>Quando alguém comentar</h2>
            <div className="dois">
              <label>Nome<input {...campo("nome")} required placeholder="Guia de receitas" /></label>
              <label>Palavras-chave<input {...campo("palavras")} required placeholder="GUIA, QUERO" /></label>
            </div>
            <p className="mini fraco">Separe por vírgula. Maiúscula, acento e pontuação não fazem diferença.</p>
            <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 6 }}>
              <legend style={{ fontWeight: 600, padding: 0, marginBottom: 6 }}>Em qual post</legend>
              {erroPosts && <p className="aviso">Não consegui listar os posts: {erroPosts}</p>}
              <div className="posts">
                <label><input type="radio" name="media_id" value="" checked={!v.media_id} onChange={() => setV({ ...v, media_id: "" })} /><span>Todos os posts</span></label>
                {foraDaLista && <label><input type="radio" name="media_id" value={v.media_id} checked readOnly /><span>Post escolhido antes</span></label>}
                {posts.map((p) => {
                  const img = p.thumbnail_url ?? p.media_url;
                  return (
                    <label key={p.id} title={p.caption?.slice(0, 120)}>
                      <input type="radio" name="media_id" value={p.id} checked={v.media_id === p.id} onChange={() => setV({ ...v, media_id: p.id })} aria-label={p.caption?.slice(0, 60) || "Post sem legenda"} />
                      <span style={img ? { backgroundImage: `url("${img}")` } : undefined}>{img ? "" : p.caption?.slice(0, 40)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <label>Resposta no comentário <small>Opcional. Aparece para todo mundo.</small><input {...campo("resposta_publica")} maxLength={300} /></label>
          </section>

          <section className="cartao dentro">
            <h2>Primeira mensagem</h2>
            <label>Texto<textarea {...campo("abertura")} required maxLength={600} /></label>
            <label>Botão <small>Até 20 letras. O toque da pessoa libera o envio do link.</small><input {...campo("botao")} required maxLength={20} /></label>
          </section>

          <section className="cartao dentro">
            <h2>Entrega do material</h2>
            <label>Texto<textarea {...campo("entrega")} required maxLength={600} /></label>
            <div className="dois">
              <label>Botão<input {...campo("link_titulo")} required maxLength={20} /></label>
              <label>Link do material<input {...campo("link_url")} type="url" required placeholder="https://" /></label>
            </div>
          </section>

          <section className="cartao dentro">
            <h2>Lembrete para quem não abriu</h2>
            <label>Texto <small>Deixe vazio para não mandar.</small><textarea {...campo("lembrete")} maxLength={600} /></label>
            <label>Mandar depois de<select {...campo("lembrete_minutos")}>{tempos.map(([m, t]) => <option key={m} value={m}>{t}</option>)}</select></label>
          </section>

          <div className="linha">
            <button className="principal" disabled={salvando}>{salvando ? "Salvando…" : "Salvar automação"}</button>
            {a && (confirmar
              ? <span className="linha"><span className="mini">Apaga também o histórico de entregas.</span><button type="button" className="perigo" onClick={() => apagarAutomacao(a.id)}>Apagar mesmo</button><button type="button" onClick={() => setConfirmar(false)}>Cancelar</button></span>
              : <button type="button" className="perigo" onClick={() => setConfirmar(true)}>Apagar</button>)}
          </div>
        </form>

        <aside className="fone" aria-label="Prévia da conversa">
          <div className="quem">Prévia do direct</div>
          <div className="balao">{v.abertura}<b>{v.botao}</b></div>
          <div className="balao eu">{v.botao}</div>
          <div className="balao">{v.entrega}<b>{v.link_titulo}</b></div>
          {v.lembrete && <><div className="tempo">{tempos.find(([m]) => m === v.lembrete_minutos)?.[1]} depois, se não abriu</div><div className="balao">{v.lembrete}</div></>}
        </aside>
      </div>
    </>
  );
}
