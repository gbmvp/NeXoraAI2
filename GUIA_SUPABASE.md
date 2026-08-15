# COMO ATIVAR LOGIN + BANCO + LIMITES

Esta parte é opcional.
Primeiro você pode publicar apenas com o Gemini.

## 1. Criar conta

Entre em:

`https://supabase.com/`

Crie um projeto.

## 2. Pegar os dados

No projeto, abra o diálogo **Connect** ou:

**Settings → API Keys**

Você precisa de:

- Project URL
- Publishable key (`sb_publishable_...`)
- Secret key (`sb_secret_...`)

A Publishable key pode ir para o navegador.
A Secret key NÃO pode.

## 3. Vercel

Adicione:

`NEXT_PUBLIC_SUPABASE_URL`

`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

`SUPABASE_SECRET_KEY`

## 4. Criar as tabelas

No Supabase:

**SQL Editor → New query**

Abra o arquivo:

`supabase/schema.sql`

Copie tudo, cole no SQL Editor e clique em **Run**.

## 5. Definir o administrador

Na Vercel crie:

`ADMIN_EMAIL`

e coloque o e-mail que você usará para criar sua conta no Nexora.

Depois de entrar com esse e-mail, acesse:

`/admin`

## 6. Redeploy

Faça Redeploy na Vercel.
