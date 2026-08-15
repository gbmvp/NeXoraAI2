import { NextResponse } from "next/server";
import { consumeQuota, userFromRequest } from "../../../lib/server-auth";
import { guestRate } from "../../../lib/guest-rate";

export const runtime = "nodejs";

const SYSTEM = {
  geral: "Você é a Nexora AI, uma assistente premium, inteligente, prática e clara. Responda em português do Brasil por padrão. Use boa estrutura quando isso ajudar, mas evite enrolação.",
  criativo: "Você é a Nexora AI no modo Criativo. Crie ideias originais, textos fortes, conceitos e estratégias. Responda em português do Brasil por padrão.",
  codigo: "Você é a Nexora AI no modo Código. Atue como engenheira de software experiente. Gere código moderno, seguro e correto, explicando decisões relevantes. Responda em português do Brasil por padrão.",
  estudo: "Você é a Nexora AI no modo Estudo. Ensine de forma progressiva, simples e didática, usando exemplos. Responda em português do Brasil por padrão.",
  analise: "Você é a Nexora AI no modo Análise. Examine documentos, imagens, dados e argumentos com rigor, deixando claro o que é fato, inferência e incerteza. Responda em português do Brasil por padrão."
};

function demoReply(text, attachment) {
  const fileText = attachment?.name
    ? `\n\nTambém recebi o arquivo **${attachment.name}**. A análise real do arquivo será ativada quando você adicionar a chave do Gemini.`
    : "";

  return `**Nexora V2 está funcionando em modo demonstração.**

Você escreveu: “${text.slice(0, 300)}${text.length > 300 ? "…" : ""}”${fileText}

A interface, histórico, voz, anexos, login opcional, planos e painel administrativo já estão preparados.

Para respostas reais, você só precisa colocar \`GEMINI_API_KEY\` nas variáveis da Vercel.`;
}

function cleanMessages(messages) {
  return (Array.isArray(messages) ? messages : [])
    .filter(m => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string")
    .slice(-18);
}

function toContents(messages, attachment) {
  const clean = cleanMessages(messages);

  return clean.map((m, index) => {
    const parts = [{ text: m.content.slice(0, 12000) }];

    if (
      attachment &&
      index === clean.length - 1 &&
      m.role === "user" &&
      attachment.data &&
      attachment.mimeType
    ) {
      parts.push({
        inlineData: {
          mimeType: attachment.mimeType,
          data: attachment.data
        }
      });
    }

    return {
      role: m.role === "assistant" ? "model" : "user",
      parts
    };
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const messages = cleanMessages(body?.messages);
    const last = [...messages].reverse().find(m => m.role === "user");
    const mode = SYSTEM[body?.mode] ? body.mode : "geral";
    const attachment = body?.attachment || null;

    if (!last?.content?.trim()) {
      return NextResponse.json({ error: "Digite uma mensagem." }, { status: 400 });
    }

    if (last.content.length > 8000) {
      return NextResponse.json({ error: "Mensagem muito longa. Limite: 8.000 caracteres." }, { status: 400 });
    }

    if (attachment?.data?.length > 14_000_000) {
      return NextResponse.json({ error: "Arquivo muito grande para este modo. Use até aproximadamente 8 MB." }, { status: 413 });
    }

    const user = await userFromRequest(request);

    if (user) {
      const quota = await consumeQuota(user.id, "chat", user.profile?.plan || "free");
      if (!quota.allowed) {
        return NextResponse.json(
          { error: `Seu limite diário de ${quota.limit} mensagens foi atingido.`, quota },
          { status: 429 }
        );
      }
    } else {
      const guest = guestRate(request, "chat");
      if (!guest.allowed) {
        return NextResponse.json(
          { error: "Muitas mensagens em pouco tempo. Tente novamente em alguns minutos." },
          { status: 429 }
        );
      }
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return NextResponse.json({
        reply: demoReply(last.content, attachment),
        demo: true,
        plan: user?.profile?.plan || "guest"
      });
    }

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.6-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM[mode] }]
        },
        contents: toContents(messages, attachment),
        generationConfig: {
          temperature: mode === "criativo" ? 1.0 : 0.72,
          maxOutputTokens: 3000
        }
      }),
      cache: "no-store"
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);
      return NextResponse.json(
        { error: data?.error?.message || "O Gemini recusou a solicitação." },
        { status: response.status }
      );
    }

    const reply = data?.candidates?.[0]?.content?.parts
      ?.map(p => p?.text || "")
      .join("")
      .trim();

    if (!reply) {
      return NextResponse.json({ error: "A IA não retornou texto. Tente novamente." }, { status: 502 });
    }

    return NextResponse.json({
      reply,
      demo: false,
      model,
      plan: user?.profile?.plan || "guest"
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro interno ao processar a mensagem." }, { status: 500 });
  }
}
