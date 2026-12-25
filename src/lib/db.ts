import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (cliente) return cliente;
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !chave) throw new Error("Faltam SUPABASE_URL e SUPABASE_SECRET_KEY");
  cliente = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}

// Erro do banco nunca pode passar por "lista vazia".
export function exigir<T>(res: { data: T; error: { message: string } | null }, oque: string): NonNullable<T> {
  if (res.error) throw new Error(`${oque}: ${res.error.message}`);
  return res.data as NonNullable<T>;
}

export type Automacao = {
  id: string;
  nome: string;
  palavras: string[];
  media_id: string | null;
  resposta_publica: string | null;
  abertura: string;
  botao: string;
  entrega: string;
  link_titulo: string;
  link_url: string;
  lembrete: string | null;
  lembrete_minutos: number;
  ativa: boolean;
  criado_em: string;
};

export type Entrega = {
  id: string;
  automacao_id: string;
  comentario_id: string;
  pessoa_id: string;
  username: string | null;
  texto: string;
  status: "recebido" | "enviando" | "abertura" | "entregando" | "entregue" | "repetido" | "falhou";
  erro: string | null;
  respondeu_em: string | null;
  entregue_em: string | null;
  aberto_em: string | null;
  lembrete_em: string | null;
  criado_em: string;
};

export type Resumo = { automacao_id: string; comentarios: number; entregues: number; abriram: number; falhas: number };
