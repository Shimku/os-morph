"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OS_DEFS, OS_ORDER, OSKey, buildSrcdoc } from "./themes";

const PRESETS = [
  "https://cerebras.ai",
  "https://news.ycombinator.com",
  "https://sorta.so",
  "https://en.wikipedia.org/wiki/Wafer-scale_integration",
  "https://stripe.com",
  "https://shimku.com/ipod",
];

const PROVIDERS = {
  cerebras: { label: "Cerebras", base: "https://api.cerebras.ai/v1", defModel: "llama-3.3-70b" },
  kimi: { label: "Kimi (Moonshot)", base: "https://api.moonshot.ai/v1", defModel: "kimi-k2-0905-preview" },
  custom: { label: "Custom", base: "", defModel: "llama-3.3-70b" },
} as const;
type Provider = keyof typeof PROVIDERS;

const LS = {
  cerebras: "osmorph_cerebras_key",
  kimi: "osmorph_kimi_key",
  customKey: "osmorph_custom_key",
  customBase: "osmorph_custom_base",
  provider: "osmorph_provider",
  model: "osmorph_model",
};

function stripFences(s: string): string {
  let t = s.trim();
  t = t.replace(/^```(?:html|HTML)?\s*/i, "").replace(/```\s*$/i, "");
  return t.trim();
}

export default function Page() {
  const [url, setUrl] = useState("https://cerebras.ai");
  const [os, setOs] = useState<OSKey>("win95");
  const [customOs, setCustomOs] = useState("BlackBerry OS 7");
  const [view, setView] = useState<"transformed" | "split" | "html">("transformed");

  const [provider, setProvider] = useState<Provider>("cerebras");
  const [cerebrasKey, setCerebrasKey] = useState("");
  const [kimiKey, setKimiKey] = useState("");
  const [customKey, setCustomKey] = useState("");
  const [customBase, setCustomBase] = useState("");

  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState("llama-3.3-70b");

  const [showKey, setShowKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Paste your Cerebras API key (🔑) and hit Transform.");
  const [rawHtml, setRawHtml] = useState("");
  const [srcdoc, setSrcdoc] = useState(DEMO_SRCDOC);

  const [ttft, setTtft] = useState<number | null>(null);
  const [tokps, setTokps] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState<number>(0);

  const siteCache = useRef<Record<string, any>>({});
  const history = useRef<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const activeBase = provider === "custom" ? customBase || "https://api.cerebras.ai/v1" : PROVIDERS[provider].base;
  const activeKey = provider === "cerebras" ? cerebrasKey : provider === "kimi" ? kimiKey : customKey;

  // load persisted
  useEffect(() => {
    try {
      setCerebrasKey(localStorage.getItem(LS.cerebras) || "");
      setKimiKey(localStorage.getItem(LS.kimi) || "");
      setCustomKey(localStorage.getItem(LS.customKey) || "");
      setCustomBase(localStorage.getItem(LS.customBase) || "");
      const p = (localStorage.getItem(LS.provider) as Provider) || "cerebras";
      setProvider(p);
      const m = localStorage.getItem(LS.model);
      if (m) setModel(m);
    } catch {}
  }, []);

  const loadModels = useCallback(async () => {
    try {
      const r = await fetch(`/api/models?base=${encodeURIComponent(activeBase)}`, {
        headers: activeKey ? { "x-cerebras-key": activeKey } : {},
      });
      const j = await r.json();
      const ids: string[] = (j?.data || []).map((d: any) => d.id).filter(Boolean);
      if (ids.length) {
        setModels(ids);
        setModel((cur) => (ids.includes(cur) ? cur : (PROVIDERS[provider].defModel && ids.includes(PROVIDERS[provider].defModel) ? PROVIDERS[provider].defModel : ids[0])));
      }
    } catch {}
  }, [activeBase, activeKey, provider]);

  useEffect(() => { loadModels(); }, [loadModels]);

  function saveKeys(next?: Partial<{ cerebras: string; kimi: string; customKey: string; customBase: string; provider: Provider }>) {
    try {
      localStorage.setItem(LS.cerebras, next?.cerebras ?? cerebrasKey);
      localStorage.setItem(LS.kimi, next?.kimi ?? kimiKey);
      localStorage.setItem(LS.customKey, next?.customKey ?? customKey);
      localStorage.setItem(LS.customBase, next?.customBase ?? customBase);
      localStorage.setItem(LS.provider, next?.provider ?? provider);
      localStorage.setItem(LS.model, model);
    } catch {}
  }

  const getSite = useCallback(async (u: string) => {
    if (siteCache.current[u]) return siteCache.current[u];
    setStatus(`Scraping ${u} …`);
    const r = await fetch(`/api/scrape?url=${encodeURIComponent(u)}`);
    const j = await r.json();
    if (j.error) throw new Error(j.error);
    siteCache.current[u] = j;
    return j;
  }, []);

  const transform = useCallback(async (targetUrl: string, targetOs: OSKey) => {
    if (!activeKey) { setShowKey(true); setStatus("No API key yet — paste one in the 🔑 popover."); return; }
    abortRef.current?.abort();
    const ac = new AbortController(); abortRef.current = ac;
    setBusy(true); setTtft(null); setTokps(null); setElapsed(0);
    let site: any;
    try { site = await getSite(targetUrl); }
    catch (e: any) { setBusy(false); setStatus("Scrape failed: " + e.message); return; }

    setStatus(`Transforming into ${OS_DEFS[targetOs].label} on ${PROVIDERS[provider].label} …`);
    const t0 = performance.now();
    let firstTokenAt = 0; let acc = ""; let lastPaint = 0;
    const title = site.title || targetUrl;

    // Mount the authentic OS shell ONCE so streaming patches DOM in-place with zero flicker!
    if (targetOs !== "custom") {
      setSrcdoc(buildSrcdoc(targetOs, `<div style="padding:18px;opacity:.65;font-size:13px">Morphing into ${OS_DEFS[targetOs].label}…</div>`, title));
    }

    const paint = (final = false) => {
      const cleaned = stripFences(acc);
      setRawHtml(cleaned);
      if (targetOs !== "custom" && iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage({ type: "os-morph-patch", html: cleaned }, "*");
      } else if (final || targetOs === "custom") {
        setSrcdoc(buildSrcdoc(targetOs, cleaned, title));
      }
      if (final) setView((v) => v);
    };

    try {
      const res = await fetch("/api/transform", {
        method: "POST",
        signal: ac.signal,
        headers: { "content-type": "application/json", "x-cerebras-key": activeKey },
        body: JSON.stringify({ os: targetOs, customOs, model, baseUrl: activeBase, site }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.message || j.error || `HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let serverTokps: number | null = null;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n"); buf = parts.pop() || "";
        for (const p of parts) {
          const line = p.trim();
          if (!line.startsWith("data:")) continue;
          let j: any; try { j = JSON.parse(line.slice(5).trim()); } catch { continue; }
          if (j.delta) {
            if (!firstTokenAt) { firstTokenAt = performance.now(); setTtft(Math.round(firstTokenAt - t0)); }
            acc += j.delta;
            const now = performance.now();
            const secs = (now - firstTokenAt) / 1000;
            const estTok = acc.length / 4;
            if (secs > 0.05) setTokps(Math.round(estTok / secs));
            setElapsed(Math.round(now - t0));
            if (now - lastPaint > 60) { lastPaint = now; paint(); }
          }
          if (j.time_info?.completion_time && j.usage?.completion_tokens) {
            serverTokps = Math.round(j.usage.completion_tokens / j.time_info.completion_time);
          } else if (j.usage?.completion_tokens && firstTokenAt) {
            // keep estimate
          }
          if (j.error) throw new Error(j.error);
        }
      }
      paint(true);
      const totalMs = Math.round(performance.now() - t0);
      setElapsed(totalMs);
      if (serverTokps) setTokps(serverTokps);
      setStatus(`Done — ${OS_DEFS[targetOs].label} · ${title}`);
    } catch (e: any) {
      if (e.name === "AbortError") return;
      setStatus("Transform error: " + e.message);
    } finally {
      setBusy(false);
    }
  }, [activeKey, activeBase, provider, customOs, model, getSite]);

  const go = useCallback((pushUrl?: string) => {
    const u = pushUrl || url;
    if (pushUrl && (history.current[history.current.length - 1] !== url)) history.current.push(url);
    if (pushUrl) setUrl(pushUrl);
    transform(u, os);
  }, [url, os, transform]);

  const switchOs = useCallback((next: OSKey) => {
    setOs(next);
    if (activeKey) transform(url, next); // uses cache -> instant
  }, [url, activeKey, transform]);

  // iframe link clicks -> navigate & transform next page
  useEffect(() => {
    function onMsg(e: MessageEvent) {
      if (e.data?.type === "os-morph-nav" && e.data.url) {
        history.current.push(url);
        setUrl(e.data.url);
        transform(e.data.url, os);
      }
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [url, os, transform]);

  const back = useCallback(() => {
    const prev = history.current.pop();
    if (prev) { setUrl(prev); transform(prev, os); }
  }, [os, transform]);

  const osList = OS_ORDER.map((k) => OS_DEFS[k]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", color: "#e8ecf5", fontFamily: "ui-sans-serif,system-ui,-apple-system,sans-serif" }}>
      {/* HUD */}
      <div style={hud}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 800, letterSpacing: -0.4, fontSize: 16, display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ color: "#ff7a2f" }}>◈</span> OS&nbsp;Morph
          </div>
          <button onClick={back} title="Back" style={ghostBtn}>←</button>
          <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder="https://…" style={urlInput} />
          <button onClick={() => go()} disabled={busy} style={primaryBtn}>{busy ? "Morphing…" : "Transform"}</button>

          {/* speedometer */}
          <div style={speedo}>
            <Metric label="TTFT" val={ttft != null ? ttft + "ms" : "—"} />
            <Metric label="tok/s" val={tokps != null ? String(tokps) : "—"} hot />
            <Metric label="time" val={elapsed ? (elapsed / 1000).toFixed(2) + "s" : "—"} />
          </div>

          <select value={model} onChange={(e) => { setModel(e.target.value); try { localStorage.setItem(LS.model, e.target.value); } catch {} }} style={select} title="Model">
            {models.length === 0 && <option>{model}</option>}
            {models.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>

          <button onClick={() => setShowKey((s) => !s)} style={{ ...ghostBtn, borderColor: activeKey ? "#2e7d4f" : "#8a3b2f" }} title="API key">
            🔑 {activeKey ? PROVIDERS[provider].label : "Add key"}
          </button>

          <div style={{ display: "flex", gap: 2, marginLeft: "auto", background: "#11151f", padding: 3, borderRadius: 9 }}>
            {(["transformed", "split", "html"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} style={{ ...tabBtn, ...(view === v ? tabBtnActive : {}) }}>{v === "transformed" ? "Transformed" : v === "split" ? "Split" : "HTML"}</button>
            ))}
            {view === "html" && <button onClick={() => navigator.clipboard?.writeText(rawHtml)} style={tabBtn}>Copy</button>}
          </div>
        </div>

        {/* presets + OS pills */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
          <span style={lbl}>DEMO</span>
          {PRESETS.map((p) => (
            <button key={p} onClick={() => go(p)} style={chip}>{p.replace(/^https?:\/\//, "").replace(/\/$/, "").slice(0, 26)}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 7, alignItems: "center" }}>
          <span style={lbl}>OS</span>
          {osList.map((o) => (
            <button key={o.key} onClick={() => switchOs(o.key)} style={{ ...pill, ...(os === o.key ? pillActive : {}) }}>
              <span style={{ marginRight: 5 }}>{o.emoji}</span>{o.label}
            </button>
          ))}
          {os === "custom" && (
            <input value={customOs} onChange={(e) => setCustomOs(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder="e.g. BlackBerry OS 7, MS-DOS, Nintendo Wii" style={{ ...urlInput, maxWidth: 260 }} />
          )}
        </div>
        <div style={{ marginTop: 7, fontSize: 12, color: "#8b93a7" }}>{status}</div>
      </div>

      {/* API key popover */}
      {showKey && (
        <div style={popover}>
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
              <button key={p} onClick={() => { setProvider(p); saveKeys({ provider: p }); }} style={{ ...pill, ...(provider === p ? pillActive : {}) }}>{PROVIDERS[p].label}</button>
            ))}
          </div>
          {provider === "cerebras" && <KeyField label="Cerebras API key" value={cerebrasKey} onChange={(v) => { setCerebrasKey(v); try { localStorage.setItem(LS.cerebras, v); } catch {} }} />}
          {provider === "kimi" && <KeyField label="Kimi (Moonshot) API key" value={kimiKey} onChange={(v) => { setKimiKey(v); try { localStorage.setItem(LS.kimi, v); } catch {} }} />}
          {provider === "custom" && (
            <>
              <KeyField label="Custom API key" value={customKey} onChange={(v) => { setCustomKey(v); try { localStorage.setItem(LS.customKey, v); } catch {} }} />
              <div style={{ height: 8 }} />
              <KeyField label="Custom Base URL" value={customBase} onChange={(v) => { setCustomBase(v); try { localStorage.setItem(LS.customBase, v); } catch {} }} placeholder="https://api.cerebras.ai/v1" />
            </>
          )}
          <div style={{ fontSize: 11, color: "#8b93a7", marginTop: 8 }}>
            Base: <code>{activeBase}</code>. Keys saved per provider in your browser only. Switching providers auto-refreshes the model list.
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button onClick={() => { saveKeys(); loadModels(); setShowKey(false); setStatus("Key saved. Hit Transform!"); }} style={primaryBtn}>Save</button>
            <button onClick={() => setShowKey(false)} style={ghostBtn}>Close</button>
          </div>
        </div>
      )}

      {/* stage */}
      <div style={{ flex: 1, background: "#05070d", padding: 14, display: "flex", gap: 12 }}>
        {view === "html" ? (
          <pre style={{ flex: 1, margin: 0, overflow: "auto", background: "#0b0f17", border: "1px solid #1b2130", borderRadius: 12, padding: 16, color: "#9fe6b5", fontSize: 12, whiteSpace: "pre-wrap" }}>{rawHtml || "// transformed HTML will appear here"}</pre>
        ) : (
          <>
            {view === "split" && (
              <iframe title="original" src={url} style={frame} sandbox="allow-same-origin" />
            )}
            <iframe ref={iframeRef} title="transformed" srcDoc={srcdoc} style={frame} sandbox="allow-scripts allow-same-origin allow-popups" />
          </>
        )}
      </div>
    </div>
  );
}

function Metric({ label, val, hot }: { label: string; val: string; hot?: boolean }) {
  return (
    <div style={{ textAlign: "center", minWidth: 54 }}>
      <div style={{ fontSize: 9, letterSpacing: 1, color: "#6b7488" }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 800, color: hot ? "#ff9a4d" : "#e8ecf5", fontVariantNumeric: "tabular-nums" }}>{val}</div>
    </div>
  );
}

function KeyField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label style={{ display: "block" }}>
      <div style={{ fontSize: 11, color: "#9aa3b7", marginBottom: 4 }}>{label}</div>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder || "sk-…"} style={{ ...urlInput, width: "100%", maxWidth: "none", boxSizing: "border-box" }} />
    </label>
  );
}

// styles
const hud: any = { background: "linear-gradient(#0d1119,#0a0d14)", borderBottom: "1px solid #1b2130", padding: "12px 14px", position: "sticky", top: 0, zIndex: 20 };
const urlInput: any = { flex: "1 1 240px", minWidth: 180, maxWidth: 420, background: "#11151f", border: "1px solid #232b3b", color: "#e8ecf5", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none" };
const primaryBtn: any = { background: "linear-gradient(#ff8a3d,#f26a1b)", color: "#fff", border: "none", borderRadius: 9, padding: "9px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" };
const ghostBtn: any = { background: "#11151f", color: "#cfd6e6", border: "1px solid #232b3b", borderRadius: 9, padding: "9px 12px", fontSize: 13, cursor: "pointer" };
const speedo: any = { display: "flex", gap: 10, background: "#0b0f17", border: "1px solid #1b2130", borderRadius: 10, padding: "5px 12px" };
const select: any = { background: "#11151f", color: "#cfd6e6", border: "1px solid #232b3b", borderRadius: 9, padding: "9px 8px", fontSize: 12, maxWidth: 180 };
const tabBtn: any = { background: "transparent", color: "#9aa3b7", border: "none", borderRadius: 7, padding: "6px 11px", fontSize: 12, cursor: "pointer", fontWeight: 600 };
const tabBtnActive: any = { background: "#242d3f", color: "#fff" };
const chip: any = { background: "#11151f", color: "#aeb6c8", border: "1px solid #232b3b", borderRadius: 20, padding: "5px 11px", fontSize: 11, cursor: "pointer" };
const pill: any = { background: "#11151f", color: "#cfd6e6", border: "1px solid #232b3b", borderRadius: 20, padding: "6px 12px", fontSize: 12, cursor: "pointer" };
const pillActive: any = { background: "linear-gradient(#3a2416,#2a1a10)", borderColor: "#ff8a3d", color: "#fff", boxShadow: "0 0 0 1px #ff8a3d" };
const lbl: any = { fontSize: 10, color: "#5c6478", letterSpacing: 1, fontWeight: 700 };
const popover: any = { position: "absolute", right: 14, top: 120, zIndex: 40, width: 340, background: "#0d1119", border: "1px solid #232b3b", borderRadius: 14, padding: 16, boxShadow: "0 20px 60px rgba(0,0,0,.6)" };
const frame: any = { flex: 1, width: "100%", height: "100%", minHeight: "70vh", border: "1px solid #1b2130", borderRadius: 12, background: "#fff" };

const DEMO_SRCDOC = buildSrcdoc("win95", `<div class="window" style="width:100%"><div class="title-bar"><div class="title-bar-text">OS Morph — Demo</div><div class="title-bar-controls"><button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button></div></div><div class="window-body"><ul role="menu-bar"><li role="menuitem">File</li><li role="menuitem">Edit</li><li role="menuitem">Help</li></ul><p style="margin:12px 2px">👋 Paste your <b>Cerebras</b> key (🔑), enter a URL, pick an OS era, and hit <b>Transform</b>. Switching OS on the same URL re-renders instantly from cache.</p><fieldset><legend>Try a preset</legend><p>cerebras.ai · news.ycombinator.com · sorta.so · stripe.com · shimku.com/ipod</p></fieldset><div class="status-bar"><p class="status-bar-field">Ready</p><p class="status-bar-field">Cerebras</p></div></div></div>`, "OS Morph");
