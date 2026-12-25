"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="cartao vazio" role="alert">
      <h1>Não consegui carregar</h1>
      <p className="fraco">O banco de dados não respondeu. Confira as chaves do Supabase e se as tabelas foram criadas.</p>
      <button onClick={reset}>Tentar de novo</button>
    </div>
  );
}
