import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FALLBACK = ["llama-3.3-70b", "llama3.1-8b", "qwen-3-32b", "gpt-oss-120b"];

export async function GET(req: NextRequest) {
  const key = req.headers.get("x-cerebras-key") || process.env.CEREBRAS_API_KEY || "";
  const base = req.nextUrl.searchParams.get("base") || "https://api.cerebras.ai/v1";
  if (!key) return Response.json({ data: FALLBACK.map((id) => ({ id })), fallback: true });
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/models`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) return Response.json({ data: FALLBACK.map((id) => ({ id })), fallback: true });
    const j = await res.json();
    return Response.json(j);
  } catch {
    return Response.json({ data: FALLBACK.map((id) => ({ id })), fallback: true });
  }
}
