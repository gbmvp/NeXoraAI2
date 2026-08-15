# COMO PEGAR SUA API DO GEMINI — PASSO A PASSO

Você não precisa entender programação para fazer esta parte.

## O que é a API?

Imagine que o site Nexora é o corpo e a interface.

A API do Gemini é o "cérebro" que responde às perguntas.

Sem a chave, o projeto abre em modo demonstração.
Com a chave, o chat passa a usar IA real.

---

# PARTE 1 — CRIAR A CHAVE

## Passo 1

Abra o Google AI Studio no navegador:

`https://aistudio.google.com/`

Entre com sua conta Google.

## Passo 2

Procure no AI Studio a área **API Keys** / **Get API key**.

A documentação atual do Google orienta criar a chave na página de API Keys do Google AI Studio.

## Passo 3

Clique em **Create API key**.

Se aparecer uma opção para criar ou escolher um projeto Google Cloud, escolha/crie um projeto.

## Passo 4

Copie a chave criada.

Ela será parecida com uma sequência longa de letras e números.

**NÃO envie essa chave no GitHub e não coloque no código.**

---

# PARTE 2 — COLOCAR A CHAVE NA VERCEL

Entre no seu projeto na Vercel.

Vá em:

**Project → Settings → Environment Variables**

Crie uma variável:

Nome:

`GEMINI_API_KEY`

Valor:

cole a chave que você copiou.

Depois crie outra variável:

Nome:

`GEMINI_MODEL`

Valor:

`gemini-3.6-flash`

Salve.

Depois faça um novo deploy:

**Deployments → Redeploy**

Pronto.

Ao abrir seu site novamente, o chat já deve responder usando o Gemini.

---

# IMPORTANTE SOBRE GRÁTIS

O Gemini possui Free Tier para modelos elegíveis e com limites de uso.

"Grátis" não significa ilimitado para milhares de usuários.

Quando muitas pessoas utilizarem seu site, você precisará:

- controlar o número de mensagens;
- acompanhar a cota no Google AI Studio;
- possivelmente ativar faturamento quando o projeto crescer.

A Nexora V2 já está preparada para controlar limites por usuário quando você conectar o Supabase.

---

# SEGURANÇA DA CHAVE

Nunca coloque sua chave dentro de:

- `page.jsx`;
- HTML;
- CSS;
- código do navegador;
- GitHub público;
- mensagens ou prints públicos.

Use apenas a variável `GEMINI_API_KEY` da Vercel.

A rota `/api/chat` lê a chave no servidor, e o visitante não precisa recebê-la no navegador.

---

# RESTRIÇÃO DA CHAVE

O Google recomenda proteger chaves.

Na página **API Keys** do AI Studio, a documentação atual permite aplicar restrição para uso somente com a Gemini API.

Depois que tudo estiver funcionando, procure a opção de restrição da chave e escolha a restrição específica para Gemini API.
