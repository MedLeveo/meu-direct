export const metadata = { title: "Política de privacidade" };

// A Meta pede este endereço para publicar o app. Revise o texto antes de usar.
export default function Privacidade() {
  return (
    <main className="texto">
      <h1>Política de privacidade</h1>
      <p>Este aplicativo responde, pelo direct do Instagram, as pessoas que comentam nas publicações do perfil responsável por ele.</p>
      <h2>O que é guardado</h2>
      <p>O nome de usuário e o identificador do Instagram, o texto do comentário que pediu o material, os horários de envio e se o link foi aberto.</p>
      <h2>Para que serve</h2>
      <p>Somente para entregar o material pedido, evitar mensagens repetidas e contar as entregas. Os dados não são vendidos.</p>
      <h2>Onde fica</h2>
      <p>Os dados ficam no Supabase (banco de dados) e o aplicativo roda na Vercel. As mensagens são enviadas pela API do Instagram, da Meta.</p>
      <h2>Como apagar</h2>
      <p>Envie uma mensagem direta para o perfil do Instagram que mandou o material, pedindo a exclusão dos seus dados.</p>
    </main>
  );
}
