# Meu Direct

Automação de comentário para direct no Instagram, rodando na sua conta.

1. A pessoa comenta a sua palavra no post.
2. Ela recebe uma mensagem no direct com um botão.
3. Ao tocar no botão, recebe o link do material.
4. Se não abrir, recebe um lembrete.

O painel tem senha e mostra quantas pessoas pediram, receberam e abriram.

## Comece por aqui

Abra o [PROMPT.md](PROMPT.md), copie o prompt e mande para a sua IA. Ela segue este guia com você.

**Você precisa de:**
- Instagram profissional (empresa ou criador de conteúdo) e público;
- conta no Facebook;
- conta grátis no [Supabase](https://supabase.com) e na [Vercel](https://vercel.com);
- uma IA que mexe no computador, como o Claude Code.

**Custo:** o código é grátis e cabe nos planos gratuitos para começar. Esses planos têm limite de uso, e o plano grátis da Vercel é para uso pessoal, não comercial. Confira as regras atuais de cada um.

## Passo a passo na Meta

> Telas conferidas em dezembro de 2026. A Meta muda os nomes de vez em quando.

### 1. Criar o app

1. Entre em [developers.facebook.com/apps](https://developers.facebook.com/apps) com o Facebook que cuida do seu Instagram e clique em **Criar aplicativo**.
2. Dê um nome e avance.
3. Em **Casos de uso**, abra **Gerenciamento de conteúdo** e marque **Gerenciar mensagens e conteúdo no Instagram**.
4. Em **Empresa**, escolha o seu portfólio empresarial. Se não tiver, clique em **Crie um portfólio empresarial**, que é grátis. Não pule: sem portfólio, a tela do passo 3 não aparece.
5. Avance até o fim e crie o app.

### 2. Adicionar o seu Instagram como testador

1. No menu do app, abra **Funções do app > Funções** e clique em **Adicionar pessoas**.
2. Escolha **Testador do Instagram** e digite o seu usuário.
3. Entre no Instagram pelo navegador e aceite o convite em **Configurações > Permissões do site > Apps e sites > Convites para testar**.

### 3. Gerar o token

1. Abra **Casos de uso**, clique em **Personalizar** no caso do Instagram e entre em **Configuração da API com login unificado**.
2. Clique em **Criar nova configuração** e depois em **Usar esta configuração**. Confira se `instagram_basic`, `instagram_manage_messages` e `instagram_manage_comments` estão na lista.
3. Em **Gerar tokens de acesso**, adicione a sua conta e clique em **Gerar token**. Ao entrar, compartilhe **só** o Instagram que vai usar.
4. O token aparece uma vez. Cole direto no `.env.local`, em `INSTAGRAM_TOKEN`.
5. Em **Configurações do app > Básico**, copie a **Chave secreta do app** para `META_APP_SECRET`.

Não use **Configuração da API com login do Instagram**: a Meta avisa que apps novos não conseguem mais usar essa opção. Muitos tutoriais ainda mostram esse caminho.

### 4. Colocar o código no ar

A sua IA faz esta parte:
1. roda [`supabase/1-tabelas.sql`](supabase/1-tabelas.sql) no SQL Editor do Supabase;
2. publica o projeto na Vercel com as variáveis do [`.env.example`](.env.example).

### 5. Ligar o webhook

Webhook é o endereço que a Meta chama quando alguém comenta.

1. No painel do seu app, abra **Conexão** e copie a **URL de callback** e o **Verificar token**.
2. Na Meta, volte à tela do passo 3, abra **Configurar webhooks**, cole os dois e clique em **Verificar e salvar**.
3. Assine os campos `comments`, `messages` e `messaging_postbacks`.

### 6. Publicar o app

1. Em **Configurações do app > Básico**, preencha a **URL da Política de Privacidade** (está na aba Conexão do painel) e o que mais a Meta pedir. Leia o texto da página antes e ajuste ao seu caso.
2. No menu, clique em **Publicar**.
3. No painel, abra **Conexão** e clique em **Ligar avisos**.

### 7. Lembretes

Troque o endereço e a senha em [`supabase/2-lembretes.sql`](supabase/2-lembretes.sql) e rode no SQL Editor. Sem isso, tudo funciona, menos o lembrete.

### 8. Testar

Crie uma automação e comente a palavra usando **outro perfil**: o app ignora comentários da sua própria conta. Acompanhe na aba **Entregas**.

## Se não funcionar

| O que aconteceu | O que conferir |
|---|---|
| Não aparece "login unificado" | O app precisa estar ligado a um portfólio empresarial. |
| O webhook não verifica | `WEBHOOK_VERIFY_TOKEN` igual nos dois lados e projeto publicado de novo depois de criar as variáveis. |
| Comentei e nada apareceu em Entregas | App publicado, avisos ligados, campo `comments` assinado, perfil público e comentário feito por outro perfil. |
| Tudo certo e o comentário não chega | Veja "Análise do app", abaixo. |
| Aparece como enviado, mas a pessoa não viu | Ela deve olhar em **Solicitações de mensagem**. Se bloqueou solicitações, não recebe. |
| Direct não chega e o painel mostra erro | No Instagram, em Configurações > Mensagens, permita o acesso às mensagens por ferramentas conectadas. |
| "O token enxerga mais de uma conta" | Coloque em `INSTAGRAM_ID` o número da conta certa e publique de novo. |

**Análise do app.** A Meta diz que um app usado só na sua própria conta não precisa de análise. Outra página da documentação diz que os avisos de comentário exigem acesso avançado. Se os comentários de outras pessoas não chegarem, peça o acesso avançado em **Análise do app**.

## Limites da Meta

- Uma mensagem por comentário, em até 7 dias.
- As mensagens seguintes só depois que a pessoa responde ou toca no botão, e em até 24 horas.
- Cada pessoa recebe uma vez por automação.

## Segurança

- Nunca publique o `.env.local` nem mostre token e chaves em vídeo ou print.
- Se um token vazar, gere outro e remova o antigo.
- O painel guarda nome de usuário e comentário das pessoas. Use uma senha forte.

## Licença

[MIT](LICENSE). Sem ligação com a Meta ou o Instagram.
