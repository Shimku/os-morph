import { NextRequest } from "next/server";
import { OS_DEFS, OSKey } from "../../themes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const key = req.headers.get("x-cerebras-key") || process.env.CEREBRAS_API_KEY || "";
  const body = await req.json().catch(() => ({}));
  const os: OSKey = body.os || "win95";
  const customOs: string = body.customOs || "";
  const model: string = body.model || "llama-3.3-70b";
  const base: string = (body.baseUrl || "https://api.cerebras.ai/v1").replace(/\/$/, "");
  const site = body.site || {};

  if (!key) {
    return Response.json({ error: "no_key", message: "No API key. Paste your Cerebras key in the 🔑 popover." }, { status: 401 });
  }

  const def = OS_DEFS[os] || OS_DEFS.win95;
  let sys = def.prompt;
  if (os === "custom") {
    sys = `${def.prompt}\n\nThe target OS is: "${customOs || "a classic retro operating system"}". Nail its exact look.`;
  }

  const siteText = JSON.stringify(site).slice(0, 4500);
  const user = `Here is the scraped website content as JSON. Transform it now.\n\n${siteText}`;

  const payload = {
    model,
    stream: true,
    temperature: 0.4,
    max_tokens: 4096,
    messages: [
      { role: "system", content: sys },
      { role: "user", content: user },
    ],
  };

  let upstream: Response;
  try {
    upstream = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(payload),
    });
  } catch (e: any) {
    return Response.json({ error: "upstream_fetch_failed", message: String(e?.message || e) }, { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    const txt = await upstream.text().catch(() => "");
    return Response.json({ error: "upstream_error", status: upstream.status, message: txt.slice(0, 500) }, { status: 502 });
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: any) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      let buf = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() || "";
          for (const line of lines) {
            const t = line.trim();
            if (!t.startsWith("data:")) continue;
            const data = t.slice(5).trim();
            if (data === "[DONE]") continue;
            try {
              const j = JSON.parse(data);
              const delta = j.choices?.[0]?.delta?.content;
              if (delta) send({ delta });
              if (j.usage || j.time_info) send({ usage: j.usage, time_info: j.time_info });
            } catch {}
          }
        }
        send({ done: true });
      } catch (e: any) {
        send({ error: String(e?.message || e) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}
