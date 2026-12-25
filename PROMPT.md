# Prompt para mandar para a sua IA

Funciona melhor no Claude Code, que cria os arquivos e publica por você. Copie tudo o que está no quadro.

```text
Quero colocar no ar a minha própria automação de Instagram: a pessoa comenta uma palavra no meu post, recebe uma mensagem no direct, toca no botão e ganha o link do material. Se não abrir, recebe um lembrete.

O código já está pronto aqui: https://github.com/MedLeveo/meu-direct

Seja meu guia do começo ao fim. Eu não sei programar.

Como trabalhar comigo:
- Leia o README.md, o .env.example e a pasta supabase antes de começar.
- Use o código como está. Não reescreva nem adicione funções sem eu pedir.
- Um passo por vez. Diga onde clicar, espere eu confirmar e só então siga.
- Faça sozinho tudo o que conseguir pelo terminal. Só me peça o que depende do meu login.
- Nunca me peça para colar token, chave ou senha na conversa. Crie o arquivo .env.local, abra ele para mim e me diga em qual linha colar cada valor. Não mostre esses valores na tela e nunca envie esse arquivo para o GitHub.
- Se a tela da Meta estiver diferente do README, peça um print com os dados pessoais cobertos e me oriente pelo que aparecer.
- Se der erro, leia a mensagem, explique em uma frase e corrija a causa.

Ordem:
1. Confira se tenho Node.js 22 ou mais novo, conta grátis no Supabase e na Vercel, e Instagram profissional. Me ajude com o que faltar.
2. Baixe o código, instale as dependências e crie o .env.local a partir do .env.example. Gere valores longos e aleatórios para WEBHOOK_VERIFY_TOKEN, CRON_SECRET e PAINEL_SENHA.
3. Supabase: me ajude a criar o projeto, rodar supabase/1-tabelas.sql no SQL Editor e preencher SUPABASE_URL e SUPABASE_SECRET_KEY.
4. Meta: siga comigo os passos 1 a 3 do README para criar o app, conectar o meu Instagram e preencher INSTAGRAM_TOKEN e META_APP_SECRET.
5. Vercel: publique o projeto, cadastre as variáveis do .env.local em Production e publique de novo. Deixe APP_URL vazio na Vercel. Confirme que o endereço /entrar abre.
6. Meta: siga comigo os passos 5 e 6 do README (webhook e publicação do app).
7. No painel, abra Conexão comigo e clique em "Ligar avisos".
8. Lembretes: me entregue o supabase/2-lembretes.sql já com o endereço do app e me diga onde colocar o CRON_SECRET.
9. Teste: crie comigo uma automação e me peça para comentar a palavra usando OUTRO perfil. Confira na aba Entregas se chegou, se o botão entregou o link e se a abertura foi contada.

Só diga que terminou depois que esse teste funcionar.
```
