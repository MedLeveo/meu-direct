import type { Automacao } from "./db";

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Palavra inteira: "IA" não dispara em "dia".
export function contem(texto: string, palavra: string): boolean {
  const alvo = normalizar(palavra);
  return alvo !== "" && ` ${normalizar(texto)} `.includes(` ${alvo} `);
}

// Automação presa ao post vence a que vale para todos.
export function escolher(automacoes: Automacao[], texto: string, medias: string[]): Automacao | null {
  const servem = automacoes.filter(
    (a) => a.ativa && (!a.media_id || medias.includes(a.media_id)) && a.palavras.some((p) => contem(texto, p)),
  );
  return servem.find((a) => a.media_id) ?? servem[0] ?? null;
}
