# NEXORA AI V2 — SaaS pronto para Vercel

Versão 2 com arquitetura para crescer sem obrigar você a configurar tudo no primeiro dia.

## O que já existe

- Chat Gemini com modo DEMO sem chave
- Interface premium futurista
- Histórico local de conversas
- Modos Geral, Criativo, Código, Estudo e Análise
- Upload de PDF e imagens para análise multimodal
- Voz para texto pelo navegador
- Leitura das respostas em voz alta pelo navegador
- Estúdio de geração de imagens
- Login / cadastro opcional com Supabase
- Banco de usuários
- Limites diários Free / PRO
- Plano PRO opcional com Stripe Checkout
- Webhook para ativar/desativar PRO automaticamente
- Painel administrativo em `/admin`
- Proteção da Gemini API no servidor
- Rate limit inicial para visitantes
- Layout responsivo

---

# ORDEM MAIS FÁCIL PARA VOCÊ

## ETAPA 1 — PUBLIQUE COM GEMINI

Leia:

`GUIA_API_GEMINI.md`

Só precisa de:

`GEMINI_API_KEY`

Essa é a forma mais simples de colocar a IA real no ar.

## ETAPA 2 — LOGIN

Depois leia:

`GUIA_SUPABASE.md`

Isso ativa:

- cadastro;
- login;
- banco;
- plano de usuário;
- limites diários;
- painel admin.

## ETAPA 3 — PAGAMENTO

Por último:

`GUIA_STRIPE.md`

Isso ativa o botão de assinatura PRO.

---

# Publicar na Vercel

1. Descompacte o ZIP.
2. Coloque a pasta em um repositório GitHub.
3. Na Vercel: **Add New → Project**.
4. Importe o repositório.
5. Adicione as Environment Variables.
6. Deploy.

O framework é detectado como Next.js.

---

# Variáveis

Veja `.env.example`.

Você NÃO precisa preencher tudo.

### Para chat real

```env
GEMINI_API_KEY=sua_chave
GEMINI_MODEL=gemini-3.6-flash
```

### Para login e banco

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
ADMIN_EMAIL=
```

### Para PRO

```env
STRIPE_SECRET_KEY=
STRIPE_PRICE_ID=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_SITE_URL=
```

---

# Sobre geração de imagens

O módulo está implementado com o modelo de imagem do Gemini.

Entretanto, a geração de imagens pode exigir faturamento ativo no provedor.
Sem disponibilidade, o módulo exibe uma mensagem amigável e o restante do SaaS continua funcionando.

---

# Limites definidos no projeto

Com Supabase ativo:

FREE:
- 20 chats/dia
- 2 imagens/dia

PRO:
- 300 chats/dia
- 30 imagens/dia

Você pode alterar esses valores em:

`lib/server-auth.js`

---

# Antes de divulgar para muita gente

Para uma versão comercial grande, recomendo posteriormente acrescentar:

- CAPTCHA/Turnstile no cadastro;
- rate limiter persistente (Redis/KV);
- armazenamento de conversas no banco;
- política de privacidade e termos;
- moderação adicional;
- domínio personalizado;
- observabilidade de erros;
- métricas de custo por usuário.

A V2 já deixa a arquitetura separada para essas evoluções.
