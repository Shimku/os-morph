// Shared theme definitions. Authentic OS CSS + chrome are baked into the iframe
// shell here; Cerebras only streams the inner semantic HTML fragment for presets.

export type OSKey =
  | "win95" | "winxp" | "macos9" | "ios6" | "holo" | "webos"
  | "modern-ios" | "macos" | "ipod" | "custom";

export interface OSDef {
  key: OSKey; label: string; emoji: string;
  mode: "fragment" | "full";
  cssUrls: string[];
  prompt: string;
}

const COMMON_FRAGMENT = `You transform a scraped website into an authentic native app screen.
Return ONLY an HTML fragment (no <html>,<head>,<body>,<style>,<script>, no markdown fences).
Use ONLY the documented CSS classes for this OS. Do NOT invent colors, gradients, shadows or fonts — the authentic OS stylesheet is already loaded.
PRESERVE REAL CONTENT: use the real title, real nav labels, real headings, real button text, and the REAL absolute link URLs. For every link use the actual href from the scraped JSON (href="https://...") — NEVER use href="#". These links must really work.
INTERACTIVE: when you output tabs, give the selected one aria-selected="true"/class="active" and wrap each section's content in <div role="tabpanel"> so clicking a tab switches panels (the shell wires this automatically).
Keep it to about one screen. Output starts immediately with the first tag.`;

export const OS_DEFS: Record<OSKey, OSDef> = {
  win95: { key: "win95", label: "Windows 95", emoji: "🪟", mode: "fragment", cssUrls: ["98.css"],
    prompt: `${COMMON_FRAGMENT}
TARGET: Windows 95 (98.css). ONE window:
<div class="window" style="width:100%"><div class="title-bar"><div class="title-bar-text">SITE TITLE</div><div class="title-bar-controls"><button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button></div></div><div class="window-body">...</div></div>.
Inside: <ul role="menu-bar"><li role="menuitem">File</li>..</ul> from nav labels; <menu role="tablist"><li role="tab" aria-selected="true"><a href="#tab">Tab</a></li>..</menu> plus a <div role="tabpanel"> per tab. Use <fieldset><legend>..</legend>..</fieldset>, <div class="sunken-panel"> for text/stats, <button>, <a href="https://REAL"> for real links, <h3>,<p>. End with <div class="status-bar"><p class="status-bar-field">..</p></div>.` },
  winxp: { key: "winxp", label: "Windows XP", emoji: "🪟", mode: "fragment", cssUrls: ["xp.css"],
    prompt: `${COMMON_FRAGMENT}
TARGET: Windows XP (xp.css/Luna). ONE window:
<div class="window" style="width:100%"><div class="title-bar"><div class="title-bar-text">SITE TITLE</div><div class="title-bar-controls"><button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button></div></div><div class="window-body">...</div></div>.
Inside use <section class="tabs"><menu role="tablist"><button role="tab" aria-selected="true">Tab</button>..</menu><article role="tabpanel">..</article>..</section>. Use <fieldset>,<button>,<a href="https://REAL">,<p>,<h3>.` },
  macos9: { key: "macos9", label: "Mac OS 9", emoji: "🍎", mode: "fragment", cssUrls: ["system.css"],
    prompt: `${COMMON_FRAGMENT}
TARGET: Classic Mac OS (@sakun/system.css Platinum). ONE window:
<div class="window" style="width:100%"><div class="title-bar"><button aria-label="Close" class="close"></button><h1 class="title">SITE TITLE</h1><button aria-label="Resize" class="resize"></button></div><div class="separator"></div><div class="window-pane">...</div></div>.
Inside window-pane: <h1>/<h2>/<p>, <button class="btn">, <button class="btn btn-default">, <div class="field-row">, <fieldset>, <a href="https://REAL">.` },
  ios6: { key: "ios6", label: "iOS 6", emoji: "📱", mode: "fragment", cssUrls: [],
    prompt: `${COMMON_FRAGMENT}
TARGET: iOS 6 skeuomorphic. Structure:
<div class="nav"><button class="nav-back">Back</button><span class="nav-title">SITE TITLE</span><button class="nav-btn">Done</button></div>
First, turn the site's main nav/submenus into an iOS 6 glossy app-icon grid (4-8 icons):
<div class="ios6-grid"><a href="https://REAL" class="ios6-app"><span class="ios6-ico" style="background:linear-gradient(#5ac8fa,#007aff)">🧭</span><span class="ios6-lbl">Short</span></a>...</div> (pick distinct vibrant gradients & fitting emoji per submenu).
Then sections: <div class="group-title">SECTION</div><div class="group">rows</div>.
Rows: <a href="https://REAL" class="cell"><span class="cell-label">Label</span><span class="cell-value">value</span></a> (chevron auto). Plain row <div class="cell"><p>..</p></div>. Buttons <button class="gel">Action</button> / <button class="gel red">Delete</button>.` },
  holo: { key: "holo", label: "Android Holo", emoji: "🤖", mode: "fragment", cssUrls: [],
    prompt: `${COMMON_FRAGMENT}
TARGET: Android 4.0 Holo Dark. Structure:
<div class="actionbar"><span class="ab-icon">◆</span><span class="ab-title">SITE TITLE</span><span class="ab-action">⋮</span></div>
<div class="tabs"><div class="tab active" role="tab">TAB</div><div class="tab" role="tab">TAB</div></div> (uppercase, from nav) with a <div role="tabpanel"> per tab.
Inside the first tabpanel, include a Holo app-icon grid for key submenus (4-8 icons):
<div class="holo-grid"><a href="https://REAL" class="holo-app"><span class="holo-ico">⚡</span><span class="holo-lbl">Short</span></a>...</div>.
Rows: <a href="https://REAL" class="list-item"><span class="li-title">Title</span><span class="li-sub">subtitle</span></a>. Section <div class="section-header">SECTION</div>. Body <p class="holo-p">. Button <button class="holo-btn">ACTION</button>.` },
  webos: { key: "webos", label: "webOS", emoji: "🌊", mode: "fragment", cssUrls: [],
    prompt: `${COMMON_FRAGMENT}
TARGET: Palm webOS card. Structure:
<div class="card-header">SITE TITLE</div><div class="card-body">...</div>.
At the top of card-body, put a webOS launcher icon grid for key submenus (4-8 icons):
<div class="palm-grid"><a href="https://REAL" class="palm-app"><span class="palm-ico">🌊</span><span class="palm-lbl">Short</span></a>...</div>.
Then: <div class="palm-title">SECTION</div><div class="palm-group"><a href="https://REAL" class="palm-row"><span>Label</span><span class="palm-val">value</span></a>..</div>, <p class="palm-p">, <button class="palm-btn">Action</button>.` },
  "modern-ios": { key: "modern-ios", label: "Modern iOS", emoji: "📲", mode: "fragment", cssUrls: [],
    prompt: `${COMMON_FRAGMENT}
TARGET: Modern iOS (iOS 17). Structure:
<div class="mios-nav"><span class="mios-title">SITE TITLE</span></div>
First, turn the main nav/submenus into an iOS 17 app-icon grid (4-8 icons):
<div class="mios-grid"><a href="https://REAL" class="mios-app"><span class="mios-ico" style="background:linear-gradient(#34c759,#30b0c7)">✨</span><span class="mios-lbl">Short</span></a>...</div> (distinct modern gradients & fitting emoji per submenu).
Then <div class="mios-section-title">SECTION</div><div class="mios-card">rows</div>.
Rows: <a href="https://REAL" class="mios-row"><span class="mios-label">Label</span><span class="mios-value">value ›</span></a>. Body <p class="mios-p">. Button <button class="mios-btn">Action</button>.` },
  macos: { key: "macos", label: "macOS", emoji: "💻", mode: "fragment", cssUrls: [],
    prompt: `${COMMON_FRAGMENT}
TARGET: Modern macOS window. Structure:
<div class="mac-win"><div class="mac-titlebar"><span class="tl red"></span><span class="tl yellow"></span><span class="tl green"></span><span class="mac-title">SITE TITLE</span></div><div class="mac-body"><div class="mac-sidebar"><a href="https://REAL" class="mac-sb-item">Label</a>..</div><div class="mac-content">content</div></div></div>.
In mac-content: <h2>,<p>,<div class="mac-card"> rows, <button class="mac-btn">Action</button>, real <a href="https://REAL">.` },
  ipod: { key: "ipod", label: "iPod", emoji: "🎧", mode: "fragment", cssUrls: [],
    prompt: `${COMMON_FRAGMENT}
TARGET: classic iPod menu (shimku.com/ipod style). Output ONLY the menu list that goes on the iPod screen (the device frame, screen header and clickwheel are already drawn by the shell).
Structure a single menu:
<div class="ipod-menu">
  <a href="https://REAL" class="ipod-row"><span class="ipod-label">Now Playing</span><span class="ipod-chev">❯</span></a>
  ...one row per real nav item / heading, using the REAL href...
</div>
The first row should be selected: give it class="ipod-row selected". Use the site title as the menu. Keep 5-9 rows. Each row MUST use the real absolute href. Row label = real nav/heading text. No other markup.` },
  custom: { key: "custom", label: "Custom OS", emoji: "✨", mode: "full", cssUrls: [],
    prompt: `You transform a scraped website into a pixel-faithful, interactive single-file recreation in the design language of the OS named by the user. Output ONE complete self-contained HTML document: <!doctype html><html><head>(all CSS in one <style>)</head><body>. You MAY add a small <script> for working tabs/buttons. No markdown fences. Make it unmistakably authentic to that OS (colors, chrome, fonts, bevels, status/nav bars). Preserve the real title, nav, headings, copy, and use the REAL absolute link URLs (href="https://...", never "#").` },
};

export const OS_ORDER: OSKey[] = [
  "win95", "winxp", "macos9", "ios6", "holo", "webos", "modern-ios", "macos", "ipod", "custom",
];

const SHELL_CSS: Partial<Record<OSKey, string>> = {
  win95: `
    html,body{margin:0;height:100%;font-family:"Pixelated MS Sans Serif","MS Sans Serif",Tahoma,sans-serif;font-size:12px}
    body{background:#008080;padding:14px 14px 48px;box-sizing:border-box;overflow:auto}
    .window{max-width:720px;margin:0 auto}a{color:#000080}
    .taskbar{position:fixed;left:0;right:0;bottom:0;height:30px;background:#c0c0c0;border-top:2px solid #fff;display:flex;align-items:center;gap:6px;padding:3px 4px;z-index:9}
    .startbtn{font-weight:bold;display:flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid #000;border-top-color:#fff;border-left-color:#fff;background:#c0c0c0;box-shadow:inset 1px 1px #dfdfdf,inset -1px -1px #808080}
    .tbclock{margin-left:auto;border:1px solid #808080;border-right-color:#fff;border-bottom-color:#fff;padding:3px 8px;box-shadow:inset 1px 1px #808080}`,
  winxp: `
    html,body{margin:0;height:100%;font-family:Tahoma,"Segoe UI",sans-serif;font-size:12px}
    body{background:linear-gradient(#5a7edc,#3a6ea5 46%,#2e5c99 54%,#1f4e89);background-attachment:fixed;padding:16px 16px 44px;box-sizing:border-box;overflow:auto}
    .window{max-width:760px;margin:0 auto}
    .taskbar{position:fixed;left:0;right:0;bottom:0;height:30px;background:linear-gradient(#3168d5,#4993e8 8%,#2f71d8 42%,#2563c6);display:flex;align-items:center;z-index:9;box-shadow:inset 0 1px #6fa8ff}
    .startbtn{height:30px;display:flex;align-items:center;padding:0 22px 0 12px;font-style:italic;font-weight:bold;font-size:15px;color:#fff;text-shadow:1px 1px 1px #0b3;background:linear-gradient(#5eac56,#3f8a38 50%,#357d30 51%,#2f7a2b);border-radius:0 12px 12px 0}
    .tbclock{margin-left:auto;color:#fff;padding:0 14px;height:30px;display:flex;align-items:center;background:linear-gradient(#17a3e8,#1689d8 50%,#1374c6 51%,#1166bc)}`,
  macos9: `
    html,body{margin:0;height:100%;font-family:"ChicagoFLF",Charcoal,Geneva,sans-serif;font-size:14px}
    body{background:#999 url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='4' height='2'><rect width='4' height='1' fill='%23b8b8b8'/><rect y='1' width='4' height='1' fill='%23a0a0a0'/></svg>");padding:28px 16px 16px;box-sizing:border-box;overflow:auto}
    .window{max-width:720px;margin:0 auto}
    .menubar{position:fixed;top:0;left:0;right:0;height:22px;background:#dcdcdc;border-bottom:1px solid #000;display:flex;align-items:center;gap:18px;padding:0 10px;font-size:13px;z-index:9}
    .menubar .apple{font-weight:bold}`,
  ios6: `
    html,body{margin:0;height:100%;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
    body{background:#1f2124;display:flex;justify-content:center;align-items:flex-start;overflow:auto}
    .screen{width:320px;min-height:100vh;background:#c5ccd3;background-image:linear-gradient(rgba(255,255,255,.04),rgba(0,0,0,.06)),repeating-linear-gradient(135deg,#c9d0d7 0 1px,#bcc4cc 1px 2px);padding-bottom:60px}
    .statusbar{height:20px;background:linear-gradient(#4a4a4a,#111);color:#fff;font-size:12px;font-weight:bold;display:flex;align-items:center;justify-content:space-between;padding:0 7px;text-shadow:0 -1px 0 #000}
    .nav{height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 7px;background:linear-gradient(#b4c0d0 0,#8496b0 50%,#7589a6 51%,#5f7596);border-bottom:1px solid #2d3642}
    .nav-title{color:#fff;font-weight:bold;font-size:17px;text-shadow:0 -1px 0 rgba(0,0,0,.5)}
    .nav-back,.nav-btn{color:#fff;font-size:12px;font-weight:bold;padding:5px 9px;border-radius:5px;border:1px solid #2d3642;background:linear-gradient(rgba(255,255,255,.45),rgba(255,255,255,.08) 50%,rgba(0,0,0,.08) 51%,rgba(0,0,0,.15));text-shadow:0 -1px 0 rgba(0,0,0,.4)}
    .group-title{font-size:13px;font-weight:bold;color:#4c566b;text-shadow:0 1px 0 rgba(255,255,255,.6);padding:14px 16px 6px}
    .group{background:#fff;margin:0 10px;border-radius:10px;border:1px solid #a9abae;overflow:hidden}
    .cell{display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:7px 12px;border-bottom:1px solid #c8c7cc;color:#000;font-size:16px;text-decoration:none}
    .group .cell:last-child{border-bottom:none}
    a.cell::after{content:"›";color:#c7c7cc;font-size:22px;font-weight:bold;margin-left:8px}
    .cell-value{color:#8e8e93;font-size:15px;margin-left:auto;padding-right:4px}
    .cell p{margin:4px 0;font-size:14px;color:#333}
    .gel{display:block;width:calc(100% - 20px);margin:14px 10px;padding:11px;border-radius:9px;color:#fff;font-weight:bold;font-size:16px;border:1px solid #2b5fb0;background:linear-gradient(#7aa5e6,#346fd0 50%,#285fc0 51%,#1f52b0);text-shadow:0 -1px 0 rgba(0,0,0,.4)}
    .gel.red{border-color:#8f1f1f;background:linear-gradient(#e67a7a,#c33 50%,#b02020 51%,#8f1515)}
    .tabbar{position:fixed;bottom:0;width:320px;height:49px;background:linear-gradient(#5a5a5a,#1a1a1a);border-top:1px solid #000;display:flex}
    .tabbar .tab{flex:1;color:#8f8f8f;font-size:10px;text-align:center;padding-top:7px}
    .tabbar .tab.active{color:#4a9bff;text-shadow:0 0 6px #2f7fe6}
    .ios6-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 6px;padding:14px 12px 6px}
    .ios6-app{display:flex;flex-direction:column;align-items:center;text-decoration:none;gap:4px}
    .ios6-ico{position:relative;width:54px;height:54px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 3px 6px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.65);overflow:hidden;border:1px solid rgba(0,0,0,.25)}
    .ios6-ico::after{content:"";position:absolute;top:0;left:-10%;right:-10%;height:50%;background:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.12));border-radius:0 0 50% 50%;pointer-events:none}
    .ios6-lbl{font-size:11px;font-weight:bold;color:#333;text-shadow:0 1px 0 rgba(255,255,255,.7);text-align:center;max-width:68px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
  holo: `
    html,body{margin:0;height:100%;font-family:Roboto,"Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased}
    body{background:linear-gradient(#0a0a0a,#15191c);color:#dcdcdc;padding-bottom:48px;overflow:auto}
    .actionbar{height:48px;background:#1b1f22;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:2px solid #33b5e5;box-shadow:0 1px 6px rgba(51,181,229,.25)}
    .ab-icon{color:#33b5e5;font-size:18px}.ab-title{font-size:18px;color:#fff}.ab-action{margin-left:auto;color:#cfcfcf;font-size:20px}
    .tabs{display:flex;background:#141414;border-bottom:1px solid #222}
    .tab{flex:1;text-align:center;padding:12px 4px;font-size:13px;letter-spacing:.5px;color:#9a9a9a;text-transform:uppercase}
    .tab.active{color:#33b5e5;box-shadow:inset 0 -4px 0 #33b5e5}
    .section-header{color:#33b5e5;text-transform:uppercase;font-size:12px;letter-spacing:.6px;padding:14px 16px 4px;border-bottom:1px solid #222}
    .list-item{display:block;padding:12px 16px;border-bottom:1px solid #1c1c1c;text-decoration:none;color:#eee}
    .li-title{display:block;font-size:16px;color:#fff}.li-sub{display:block;font-size:13px;color:#8f8f8f;margin-top:2px}
    .holo-p{padding:10px 16px;color:#cfcfcf;font-size:14px;line-height:1.5}
    .holo-btn{margin:14px 16px;padding:10px 18px;background:#2a2f33;color:#33b5e5;border:1px solid #33b5e5;text-transform:uppercase;font-size:13px;border-radius:2px}
    .navbar{position:fixed;left:0;right:0;bottom:0;height:40px;background:#000;display:flex;align-items:center;justify-content:center;gap:64px;font-size:18px;color:#cfcfcf;border-top:1px solid #222}
    .holo-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 8px;padding:14px 12px 6px}
    .holo-app{display:flex;flex-direction:column;align-items:center;text-decoration:none;gap:5px}
    .holo-ico{width:50px;height:50px;border-radius:6px;background:linear-gradient(#262c31,#181c20);border:1px solid #33b5e5;box-shadow:0 2px 6px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;font-size:24px}
    .holo-lbl{font-size:11px;color:#dcdcdc;text-align:center;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
  webos: `
    html,body{margin:0;height:100%;font-family:"Helvetica Neue",Prelude,Arial,sans-serif}
    body{background:radial-gradient(circle at 50% 30%,#1c1c1c,#050505);display:flex;flex-direction:column;align-items:center;padding:26px 0 36px;box-sizing:border-box;min-height:100vh;overflow:auto}
    .statusbar-w{position:fixed;top:0;left:0;right:0;height:22px;background:#000;color:#d8d8d8;font-size:12px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;z-index:9}
    .card{width:320px;background:#e7e7e4;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.7),0 0 0 1px #000}
    .card-header{background:linear-gradient(#3a3a3a,#141414);color:#fff;font-size:17px;font-weight:bold;padding:12px 16px;text-shadow:0 -1px 0 #000}
    .card-body{padding:10px 0 14px}
    .palm-title{color:#5a5a5a;font-size:12px;font-weight:bold;text-transform:uppercase;padding:12px 16px 4px}
    .palm-group{background:#fff;margin:0 10px;border-radius:12px;border:1px solid #c7c7c7;overflow:hidden}
    .palm-row{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #e0e0e0;text-decoration:none;color:#111;font-size:15px}
    .palm-group .palm-row:last-child{border-bottom:none}
    .palm-val{color:#888;font-size:14px}.palm-p{padding:8px 18px;color:#333;font-size:14px;line-height:1.5}
    .palm-btn{display:block;margin:14px auto;padding:10px 26px;border-radius:20px;border:1px solid #999;background:linear-gradient(#fdfdfd,#d4d4d4);color:#222;font-size:15px}
    .gesture{position:fixed;bottom:0;left:0;right:0;height:26px;background:#000;display:flex;align-items:center;justify-content:center}
    .gesture i{display:block;width:120px;height:4px;border-radius:3px;background:#2fd0e6;box-shadow:0 0 10px #2fd0e6}
    .palm-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;padding:10px 10px 4px}
    .palm-app{display:flex;flex-direction:column;align-items:center;text-decoration:none;gap:4px}
    .palm-ico{width:48px;height:48px;border-radius:50%;background:linear-gradient(#fff,#cfcfcc);border:1px solid #aaa;box-shadow:0 3px 6px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;font-size:22px}
    .palm-lbl{font-size:11px;font-weight:bold;color:#333;text-align:center;max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
  "modern-ios": `
    html,body{margin:0;height:100%;font-family:-apple-system,"SF Pro Text","Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased}
    body{background:#f2f2f7;color:#000;padding-bottom:20px;overflow:auto}
    .mios-nav{position:sticky;top:0;background:rgba(249,249,249,.82);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);padding:10px 16px;border-bottom:.5px solid rgba(0,0,0,.12);z-index:9}
    .mios-title{font-size:22px;font-weight:700;letter-spacing:-.4px}
    .mios-section-title{font-size:13px;color:#6d6d72;text-transform:uppercase;padding:18px 16px 6px}
    .mios-card{background:#fff;margin:0 16px;border-radius:12px;overflow:hidden}
    .mios-row{display:flex;justify-content:space-between;align-items:center;padding:13px 16px;border-bottom:.5px solid rgba(0,0,0,.08);text-decoration:none;color:#000;font-size:17px}
    .mios-card .mios-row:last-child{border-bottom:none}
    .mios-value{color:#8e8e93;font-size:16px}
    .mios-p{padding:10px 20px;color:#3c3c43;font-size:15px;line-height:1.5}
    .mios-btn{display:block;width:calc(100% - 32px);margin:16px;padding:14px;border:none;border-radius:14px;background:#007aff;color:#fff;font-size:17px;font-weight:600}
    .mios-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 10px;padding:14px 16px 4px}
    .mios-app{display:flex;flex-direction:column;align-items:center;text-decoration:none;gap:5px}
    .mios-ico{width:56px;height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 4px 12px rgba(0,0,0,.14)}
    .mios-lbl{font-size:11px;font-weight:500;color:#1c1c1e;text-align:center;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
  macos: `
    html,body{margin:0;height:100%;font-family:-apple-system,"SF Pro Text","Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased}
    body{background:linear-gradient(135deg,#8e9eab,#eef2f3);padding:24px;box-sizing:border-box;overflow:auto}
    .mac-win{max-width:820px;margin:0 auto;background:#fff;border-radius:11px;overflow:hidden;box-shadow:0 22px 60px rgba(0,0,0,.35);border:1px solid rgba(0,0,0,.12)}
    .mac-titlebar{height:40px;background:linear-gradient(#f6f6f6,#e8e8e8);display:flex;align-items:center;gap:8px;padding:0 14px;border-bottom:1px solid #d0d0d0;position:relative}
    .tl{width:12px;height:12px;border-radius:50%}.tl.red{background:#ff5f56}.tl.yellow{background:#ffbd2e}.tl.green{background:#27c93f}
    .mac-title{position:absolute;left:0;right:0;text-align:center;font-size:13px;font-weight:600;color:#4a4a4a}
    .mac-body{display:flex;min-height:360px}
    .mac-sidebar{width:200px;background:rgba(240,240,243,.9);padding:12px 8px;border-right:1px solid #e0e0e0}
    .mac-sb-item{display:block;padding:7px 10px;border-radius:7px;color:#222;text-decoration:none;font-size:14px;margin-bottom:2px}
    .mac-sb-item:hover{background:#007aff;color:#fff}
    .mac-content{flex:1;padding:22px 26px}.mac-content h2{margin-top:0}
    .mac-card{background:#f5f5f7;border-radius:10px;padding:4px 14px;margin:14px 0}
    .mac-card .mios-row,.mac-card .mac-row{display:flex;justify-content:space-between;padding:11px 0;border-bottom:1px solid #e3e3e6}
    .mac-btn{margin-top:10px;padding:8px 18px;border:none;border-radius:8px;background:#007aff;color:#fff;font-size:14px;font-weight:600}`,
  ipod: `
    html,body{margin:0;height:100%;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
    body{background:radial-gradient(circle at 50% 30%,#2a2a2e,#0a0a0b);display:flex;justify-content:center;align-items:flex-start;padding:22px 0;min-height:100vh;box-sizing:border-box}
    .ipod-device{width:300px;background:linear-gradient(#fbfbfb,#e3e3e6);border-radius:26px;padding:16px 16px 20px;box-shadow:0 20px 50px rgba(0,0,0,.6),inset 0 1px 0 #fff;border:1px solid #bcbcbc}
    .ipod-screen{background:#fff;border-radius:4px;border:2px solid #4a4a4a;overflow:hidden;box-shadow:inset 0 0 0 2px #cfd3da}
    .ipod-titlebar{height:22px;background:linear-gradient(#f4f6fb,#c3ccda);border-bottom:1px solid #8893a6;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold;color:#2d3b57;position:relative}
    .ipod-titlebar .batt{position:absolute;right:5px;top:5px;width:18px;height:9px;border:1px solid #556;border-radius:1px}
    .ipod-titlebar .batt::after{content:"";position:absolute;right:-3px;top:2px;width:2px;height:3px;background:#556}
    .ipod-titlebar .batt i{display:block;height:100%;width:70%;background:#3a7d2c}
    .ipod-menu{background:#fff;max-height:230px;overflow:auto}
    .ipod-row{display:flex;align-items:center;justify-content:space-between;padding:7px 8px;font-size:14px;color:#000;text-decoration:none;border-bottom:1px solid #eef0f3}
    .ipod-row .ipod-chev{color:#9aa;font-weight:bold}
    .ipod-row.selected{background:linear-gradient(#73b8f5,#2f7fe6);color:#fff}
    .ipod-row.selected .ipod-chev{color:#fff}
    .clickwheel{margin:18px auto 0;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fdfdfd,#d9d9dc);box-shadow:inset 0 2px 4px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.25);position:relative;border:1px solid #c2c2c5;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none}
    .clickwheel:active{cursor:grabbing}
    .clickwheel .center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fff,#dcdce0);box-shadow:inset 0 1px 2px #fff,0 1px 3px rgba(0,0,0,.3);border:1px solid #c2c2c5;cursor:pointer}
    .clickwheel span{position:absolute;color:#8a8a8f;font-size:11px;font-weight:bold;letter-spacing:.5px}
    .cw-menu{top:9px;left:50%;transform:translateX(-50%)}
    .cw-l{left:12px;top:50%;transform:translateY(-50%);font-size:14px}
    .cw-r{right:12px;top:50%;transform:translateY(-50%);font-size:14px}
    .cw-b{bottom:10px;left:50%;transform:translateX(-50%);font-size:14px}`,
};

function clockScript(): string {
  return `<script>(function(){var c=document.querySelector('.tbclock,.sb-clock');if(!c)return;function t(){c.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});}t();setInterval(t,15000);})();<\/script>`;
}

// Interactivity: real-link navigation (postMessage to parent), tab switching,
// and iPod clickwheel/row selection.
function interactionScript(): string {
  return `<script>(function(){
    function nav(url){try{parent.postMessage({type:'os-morph-nav',url:url},'*');}catch(e){}}
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href]');
      if(a){var h=a.getAttribute('href')||'';if(/^https?:/i.test(h)){e.preventDefault();nav(a.href);return;}}
      var tab=e.target.closest&&e.target.closest('[role=tab],.tab');
      if(tab&&tab.parentElement){var list=tab.parentElement;var kids=[].slice.call(list.children);var idx=kids.indexOf(tab);kids.forEach(function(t){t.setAttribute('aria-selected','false');t.classList.remove('active');});tab.setAttribute('aria-selected','true');tab.classList.add('active');var panels=document.querySelectorAll('[role=tabpanel]');[].forEach.call(panels,function(p,i){p.style.display=(i===idx)?'':'none';});}
    });
    var panels=document.querySelectorAll('[role=tabpanel]');if(panels.length>1){[].forEach.call(panels,function(p,i){p.style.display=i===0?'':'none';});}
    // iPod clickwheel navigation: circular drag rotation, mouse wheel, buttons, arrow keys, click tick
    var ipodSel=0,audioCtx=null;
    function tick(){
      try{
        if(!audioCtx){var AC=window.AudioContext||window.webkitAudioContext;if(AC)audioCtx=new AC();}
        if(!audioCtx)return;
        if(audioCtx.state==='suspended')audioCtx.resume();
        var o=audioCtx.createOscillator(),g=audioCtx.createGain();
        o.type='triangle';o.frequency.value=1600;
        g.gain.setValueAtTime(0.06,audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001,audioCtx.currentTime+0.015);
        o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+0.016);
      }catch(e){}
    }
    function ipodRows(){return [].slice.call(document.querySelectorAll('.ipod-row'));}
    function ipodPaint(scroll){
      var rows=ipodRows();if(!rows.length)return;
      if(ipodSel>=rows.length)ipodSel=rows.length-1;
      if(ipodSel<0)ipodSel=0;
      rows.forEach(function(r,i){r.classList.toggle('selected',i===ipodSel);});
      if(scroll&&rows[ipodSel])rows[ipodSel].scrollIntoView({block:'nearest'});
    }
    function ipodMove(d){
      var rows=ipodRows();if(!rows.length)return;
      ipodSel=(ipodSel+d+rows.length)%rows.length;
      ipodPaint(true);tick();
    }
    function ipodOpen(){
      var rows=ipodRows();if(!rows.length)return;
      var r=rows[ipodSel];if(!r)return;
      var h=r.getAttribute('href')||'';if(/^https?:/i.test(h))nav(r.href);
    }
    var cw=document.querySelector('.clickwheel');
    if(cw){
      var dragging=false,moved=false,lastAngle=0,accum=0;
      function getAngle(e){
        var rect=cw.getBoundingClientRect();
        return Math.atan2(e.clientY-(rect.top+rect.height/2),e.clientX-(rect.left+rect.width/2));
      }
      cw.addEventListener('pointerdown',function(e){
        if(e.target&&e.target.closest&&e.target.closest('.center'))return;
        dragging=true;moved=false;accum=0;lastAngle=getAngle(e);
        if(cw.setPointerCapture)try{cw.setPointerCapture(e.pointerId);}catch(err){}
      });
      cw.addEventListener('pointermove',function(e){
        if(!dragging)return;
        var a=getAngle(e),da=a-lastAngle;
        if(da>Math.PI)da-=2*Math.PI;
        if(da<-Math.PI)da+=2*Math.PI;
        lastAngle=a;accum+=da;
        var step=0.45;
        while(accum>=step){accum-=step;moved=true;ipodMove(1);}
        while(accum<=-step){accum+=step;moved=true;ipodMove(-1);}
      });
      function endDrag(){dragging=false;}
      cw.addEventListener('pointerup',endDrag);
      cw.addEventListener('pointercancel',endDrag);
      cw.addEventListener('wheel',function(e){e.preventDefault();ipodMove(e.deltaY>0?1:-1);},{passive:false});
      var scr=document.querySelector('.ipod-screen');
      if(scr)scr.addEventListener('wheel',function(e){if(ipodRows().length){e.preventDefault();ipodMove(e.deltaY>0?1:-1);}},{passive:false});
      cw.querySelector('.cw-r').addEventListener('click',function(){if(!moved)ipodMove(1);});
      cw.querySelector('.cw-l').addEventListener('click',function(){if(!moved)ipodMove(-1);});
      cw.querySelector('.cw-b').addEventListener('click',function(){if(!moved)ipodMove(1);});
      cw.querySelector('.cw-menu').addEventListener('click',function(){if(!moved){ipodSel=0;ipodPaint(true);tick();}});
      cw.querySelector('.center').addEventListener('click',ipodOpen);
      document.addEventListener('keydown',function(e){
        if(e.key==='ArrowDown'){e.preventDefault();ipodMove(1);}
        else if(e.key==='ArrowUp'){e.preventDefault();ipodMove(-1);}
        else if(e.key==='Enter'){ipodOpen();}
      });
      ipodPaint(false);
    }

    // Re-init panels + iPod rows after in-place streaming DOM patches (zero flicker!)
    function initDynamic(){
      var panels=document.querySelectorAll('[role=tabpanel]');
      if(panels.length>1){[].forEach.call(panels,function(p,i){p.style.display=i===0?'':'none';});}
      ipodPaint(false);
    }
    window.addEventListener('message',function(e){
      if(e.data&&e.data.type==='os-morph-patch'){
        var el=document.getElementById('os-content');
        if(el){el.innerHTML=e.data.html||'';initDynamic();}
      }
    });
    // Windows Start menu toggle + hover highlight + Shut Down gag
    var sb=document.getElementById('startbtn'),sm=document.getElementById('startmenu');
    if(sb&&sm){
      sb.addEventListener('click',function(e){e.stopPropagation();sm.style.display=(sm.style.display==='none'?'block':'none');});
      document.addEventListener('click',function(e){if(!sm.contains(e.target)&&e.target!==sb){sm.style.display='none';}});
      [].forEach.call(sm.querySelectorAll('.sm-item'),function(it){
        it.addEventListener('mouseenter',function(){it.style.background='#000080';it.style.color='#fff';});
        it.addEventListener('mouseleave',function(){it.style.background='';it.style.color='#000';});
      });
      var sd=sm.querySelector('.sm-shutdown');
      if(sd){sd.addEventListener('click',function(){sm.style.display='none';document.body.innerHTML='<div style="position:fixed;inset:0;background:#000;color:#ff8c00;display:flex;align-items:center;justify-content:center;font-family:Tahoma,sans-serif;font-size:24px;font-weight:bold;text-align:center;padding:20px;cursor:pointer" onclick="location.reload()">It is now safe to turn off<br>your computer.<div style="font-size:12px;color:#888;margin-top:16px">(Click anywhere to reboot)</div></div>';});}
    }
  })();<\/script>`;
}

function wrapChrome(os: OSKey, body: string, title: string): string {
  const t = esc(title).slice(0, 16);
  const slot = `<div id="os-content" style="display:contents">${body}</div>`;
  switch (os) {
    case "win95":
      return `${slot}<div class="startmenu" id="startmenu" style="display:none;position:fixed;left:2px;bottom:30px;width:210px;background:#c0c0c0;border-top:2px solid #fff;border-left:2px solid #fff;border-right:2px solid #404040;border-bottom:2px solid #404040;box-shadow:2px 2px 0 #000;z-index:9999;font-family:Tahoma,MS Sans Serif,sans-serif;font-size:12px">
  <div style="display:flex">
    <div style="width:24px;background:linear-gradient(0deg,#000080,#1084d0);color:#fff;font-weight:bold;writing-mode:vertical-rl;transform:rotate(180deg);padding:8px 3px;font-size:14px;letter-spacing:1px">Windows <span style="font-weight:normal">95</span></div>
    <div style="flex:1;padding:2px 0">
      <a class="sm-item" href="https://cerebras.ai" style="display:block;padding:6px 10px;color:#000;text-decoration:none">⚡ Cerebras.ai</a>
      <a class="sm-item" href="https://apple.com" style="display:block;padding:6px 10px;color:#000;text-decoration:none">🍎 Apple.com</a>
      <a class="sm-item" href="https://news.ycombinator.com" style="display:block;padding:6px 10px;color:#000;text-decoration:none">📰 Hacker News</a>
      <a class="sm-item" href="https://sorta.so" style="display:block;padding:6px 10px;color:#000;text-decoration:none">🗂 Sorta.so</a>
      <a class="sm-item" href="https://shimku.com/ipod" style="display:block;padding:6px 10px;color:#000;text-decoration:none">🎵 Shimku iPod</a>
      <div style="border-top:1px solid #808080;border-bottom:1px solid #fff;margin:3px 4px"></div>
      <div class="sm-item sm-shutdown" style="padding:6px 10px;color:#000;cursor:pointer">🔌 Shut Down...</div>
    </div>
  </div>
</div><div class="taskbar"><div class="startbtn" id="startbtn" style="cursor:pointer"><b>⊞</b> Start</div><div class="tbclock">12:00</div></div>${clockScript()}`;
    case "winxp":
      return `${slot}<div class="startmenu" id="startmenu" style="display:none;position:fixed;left:2px;bottom:32px;width:240px;border-radius:6px 6px 0 0;overflow:hidden;border:2px solid #0b4db6;box-shadow:3px 3px 10px rgba(0,0,0,.45);z-index:9999;font-family:Tahoma,sans-serif;font-size:12px">
  <div style="background:linear-gradient(#1f6ce2,#3c8cf3 45%,#1658c7);color:#fff;padding:8px 10px;font-weight:bold;font-size:13px;text-shadow:1px 1px 1px rgba(0,0,0,.5)">👤 Nikita</div>
  <div style="background:#fff;padding:4px 0;border-top:1px solid #e59700">
    <a class="sm-item" href="https://cerebras.ai" style="display:block;padding:6px 12px;color:#000;text-decoration:none">⚡ Cerebras.ai</a>
    <a class="sm-item" href="https://apple.com" style="display:block;padding:6px 12px;color:#000;text-decoration:none">🍎 Apple.com</a>
    <a class="sm-item" href="https://news.ycombinator.com" style="display:block;padding:6px 12px;color:#000;text-decoration:none">📰 Hacker News</a>
    <a class="sm-item" href="https://sorta.so" style="display:block;padding:6px 12px;color:#000;text-decoration:none">🗂 Sorta.so</a>
    <a class="sm-item" href="https://shimku.com/ipod" style="display:block;padding:6px 12px;color:#000;text-decoration:none">🎵 Shimku iPod</a>
  </div>
  <div style="background:linear-gradient(#3c8cf3,#1f6ce2);padding:6px 10px;text-align:right;color:#fff">
    <span class="sm-shutdown" style="cursor:pointer;font-weight:bold">🔴 Turn Off Computer</span>
  </div>
</div><div class="taskbar"><div class="startbtn" id="startbtn" style="cursor:pointer">start</div><div class="tbclock">12:00</div></div>${clockScript()}`;
    case "macos9":
      return `<div class="menubar"><span class="apple"></span><span>File</span><span>Edit</span><span>View</span><span>Special</span><span class="sb-clock" style="margin-left:auto">12:00</span></div>${slot}${clockScript()}`;
    case "ios6":
      return `<div class="screen"><div class="statusbar"><span>●●●●● Carrier</span><span>${t}</span><span>100%▮</span></div>${slot}<div class="tabbar"><div class="tab active">Home</div><div class="tab">Browse</div><div class="tab">Search</div><div class="tab">More</div></div></div>`;
    case "holo":
      return `${slot}<div class="navbar"><span>◁</span><span>○</span><span>□</span></div>`;
    case "webos":
      return `<div class="statusbar-w"><span>webOS</span><span class="sb-clock">12:00</span><span>📶 100%</span></div><div class="card">${slot}</div><div class="gesture"><i></i></div>${clockScript()}`;
    case "ipod":
      return `<div class="ipod-device"><div class="ipod-screen"><div class="ipod-titlebar">${t || "iPod"}<span class="batt"><i></i></span></div>${slot}</div><div class="clickwheel"><span class="cw-menu">MENU</span><span class="cw-l">◀◀</span><span class="cw-r">▶▶</span><span class="cw-b">▶❙❙</span><div class="center"></div></div></div>`;
    default:
      return slot;
  }
}

function esc(s: string): string {
  return (s || "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" } as any)[c]);
}

export function buildSrcdoc(os: OSKey, bodyFragment: string, title: string): string {
  if (os === "custom") {
    const inject = interactionScript();
    if (/<\/body>/i.test(bodyFragment)) return bodyFragment.replace(/<\/body>/i, inject + "</body>");
    return bodyFragment + inject;
  }
  const def = OS_DEFS[os];
  const links = def.cssUrls.map((u) => `<link rel="stylesheet" href="${u}">`).join("");
  const shell = SHELL_CSS[os] || "";
  const inner = wrapChrome(os, bodyFragment, title);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/os-themes/">${links}<style>${shell}</style></head><body>${inner}${interactionScript()}</body></html>`;
}
