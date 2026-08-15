# COMO ATIVAR O PLANO PRO COM STRIPE

Esta parte é opcional.
O chat funciona sem Stripe.

## Você vai precisar

- uma conta Stripe;
- um produto;
- um preço de assinatura;
- uma Secret Key;
- um Webhook Secret.

## Variáveis usadas pelo projeto

`STRIPE_SECRET_KEY`

`STRIPE_PRICE_ID`

`STRIPE_WEBHOOK_SECRET`

`NEXT_PUBLIC_SITE_URL`

Exemplo do site:

`https://nexora-ai.vercel.app`

## Produto / preço

No Stripe, crie um produto chamado, por exemplo:

`Nexora PRO`

Crie um preço recorrente mensal e copie o Price ID (`price_...`).

Cole em:

`STRIPE_PRICE_ID`

## Webhook

Depois que o site estiver publicado, registre este endpoint no Stripe:

`https://SEU-SITE.vercel.app/api/stripe/webhook`

O projeto trata:

- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`

Copie o segredo de assinatura do webhook e coloque em:

`STRIPE_WEBHOOK_SECRET`

## Atenção

Stripe cobra taxas quando pagamentos reais são processados.
Use o modo de teste primeiro.
