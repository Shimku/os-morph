import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function strip(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/\s+/g, " ").trim();
}

function pickText(re: RegExp, html: string, max = 40): string[] {
  const out: string[] = []; let m;
  while ((m = re.exec(html)) !== null) {
    const t = strip(m[1] || "");
    if (t && t.length > 1 && t.length < 160) out.push(t);
    if (out.length > max) break;
  }
  return out;
}

function pickLinks(html: string, baseUrl: string, max = 24): { text: string; href: string }[] {
  const out: { text: string; href: string }[] = [];
  const seen = new Set<string>();
  const re = /<a\b[^>]*href=["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    let href = m[1]; const text = strip(m[2] || "");
    if (!text || text.length < 2 || text.length > 60) continue;
    if (/^(javascript:|mailto:|tel:)/i.test(href)) continue;
    try { href = new URL(href, baseUrl).toString(); } catch { continue; }
    if (!/^https?:/i.test(href)) continue;
    const kk = text.toLowerCase();
    if (seen.has(kk)) continue; seen.add(kk);
    out.push({ text, href });
    if (out.length >= max) break;
  }
  return out;
}

export async function GET(req: NextRequest) {
  let url = (req.nextUrl.searchParams.get("url") || "").trim();
  if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
  if (!url || !/^https?:\/\//i.test(url))
    return Response.json({ error: "Provide a valid http(s) url" }, { status: 400 });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal, redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timer);
    const finalUrl = res.url || url;
    const html = await res.text();
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
    const desc =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] || "";
    const headings = [
      ...pickText(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, html),
      ...pickText(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, html),
      ...pickText(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, html),
    ];
    const links = pickLinks(html, finalUrl, 24);
    const buttons = pickText(/<button[^>]*>([\s\S]*?)<\/button>/gi, html, 12);
    const paras = pickText(/<p[^>]*>([\s\S]*?)<\/p>/gi, html, 20);

    let out: any = {
      url: finalUrl,
      title: strip(title).slice(0, 160),
      description: strip(desc).slice(0, 300),
      headings: [...new Set(headings)].slice(0, 18),
      links: links.slice(0, 20),
      buttons: [...new Set(buttons)].slice(0, 10),
      paragraphs: paras,
    };
    let json = JSON.stringify(out);
    while (json.length > 4500 && out.paragraphs.length) { out.paragraphs.pop(); json = JSON.stringify(out); }
    while (json.length > 4500 && out.links.length > 8) { out.links.pop(); json = JSON.stringify(out); }
    return new Response(json, { headers: { "content-type": "application/json" } });
  } catch (e: any) {
    clearTimeout(timer);
    return Response.json({ error: "fetch failed: " + (e?.message || String(e)), url }, { status: 502 });
  }
}
