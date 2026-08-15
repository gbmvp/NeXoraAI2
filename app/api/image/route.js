import { NextResponse } from "next/server";
import { consumeQuota, userFromRequest } from "../../../lib/server-auth";
import { guestRate } from "../../../lib/guest-rate";

export const runtime = "nodejs";

function findImage(node) {
  if (!node) return null;

  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findImage(item);
      if (found) return found;
    }
    return null;
  }

  if (typeof node === "object") {
    const mime = node.mime_type || node.mimeType;
    if (
      typeof node.data === "string" &&
      mime &&
      String(mime).startsWith("image/")
    ) {
      return { data: node.data, mimeType: mime };
    }

    for (const value of Object.values(node)) {
      const found = findImage(value);
      if (found) return found;
    }
  }

  return null;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const prompt = String(body?.prompt || "").trim();
    const aspectRatio = String(body?.aspectRatio || "1:1");
    const size = String(body?.size || "1K");

    if (prompt.length < 3) {
      return NextResponse.json({ error: "Descreva a imagem que deseja criar." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        demo: true,
        message: "O estúdio de imagens está em demonstração. Adicione GEMINI_API_KEY e habilite faturamento compatível no Google para gerar imagens reais."
      });
    }

    const user = await userFromRequest(request);

    if (user) {
      const quota = await consumeQuota(user.id, "image", user.profile?.plan || "free");
      if (!quota.allowed) {
        return NextResponse.json(
          { error: `Seu limite diário de ${quota.limit} imagens foi atingido.` },
          { status: 429 }
        );
      }
    } else {
      const guest = guestRate(request, "image");
      if (!guest.allowed) {
        return NextResponse.json({ error: "Limite temporário de imagens atingido." }, { status: 429 });
      }
    }

    const model = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3.1-flash-image";

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model,
          input: prompt,
          response_format: {
            type: "image",
            aspect_ratio: aspectRatio,
            image_size: size
          }
        }),
        cache: "no-store"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const message = data?.error?.message || "Não foi possível gerar a imagem.";
      return NextResponse.json(
        {
          error: message,
          billingHint: "A geração de imagens pode exigir uma conta Gemini com faturamento habilitado."
        },
        { status: response.status }
      );
    }

    const image = findImage(data);

    if (!image) {
      return NextResponse.json(
        { error: "A API respondeu, mas nenhuma imagem foi encontrada na resposta." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      demo: false,
      image: `data:${image.mimeType};base64,${image.data}`,
      model
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro interno no gerador de imagens." }, { status: 500 });
  }
}
