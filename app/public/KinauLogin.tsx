"use client";
// Halaman login PT Kinau Digital Kreatif.
// Layout mengikuti referensi (form kiri, panel gelap kanan), palet dari logo Kinau,
// ilustrasi 2.5D clay front-facing: pelanggan mendesain ID Card sendiri. SVG murni + CSS.
import { useState } from "react";

/* ================= Logo Kinau (digambar ulang sebagai SVG) =================
   Catatan: ini tiruan dari foto logo yang diberikan. Untuk produksi, ganti dengan
   file logo resmi (SVG/PNG transparan) agar bentuk hurufnya persis. */
function KinauShapes({ mono }: { mono?: string }) {
  const blue = mono ?? "#1f6fe0";
  const k = mono ?? "url(#kn-k)";
  return (
    <g>
      <g fill={blue}>
        <rect x="0" y="0" width="6" height="70" rx="3" />
        <rect x="13" y="0" width="6" height="70" rx="3" />
        <rect x="26" y="0" width="6" height="70" rx="3" />
      </g>
      {/* K berbentuk kupu-kupu */}
      <g fill={k}>
        <rect x="46" y="0" width="19" height="70" rx="8" />
        <path d="M60,34 L82,4 Q86,0 91,3 L99,9 Q103,13 100,18 L78,44 Z" />
        <path d="M62,38 L96,36 Q104,36 104,44 L104,60 Q104,70 94,70 L76,70 Q66,70 64,60 Z" />
      </g>
      <g fill={blue}>
        <rect x="112" y="0" width="18" height="70" rx="7" />
        {/* N */}
        <rect x="138" y="0" width="17" height="70" rx="7" />
        <rect x="175" y="0" width="17" height="70" rx="7" />
        <path d="M148,2 L166,2 L182,68 L164,68 Z" stroke={blue} strokeWidth="4" strokeLinejoin="round" />
        {/* A */}
        <path fillRule="evenodd" d="M200,70 V22 Q200,0 222,0 H234 Q256,0 256,22 V70 H238 V48 H218 V70 Z M218,16 H238 V34 H218 Z" />
        {/* U */}
        <path d="M264,0 H282 V50 Q282,54 286,54 H298 Q302,54 302,50 V0 H320 V52 Q320,70 302,70 H282 Q264,70 264,52 Z" />
      </g>
      {!mono && <path d="M320,40 L330,47 L320,62 Z" fill="#f1b93a" />}
    </g>
  );
}

export function KinauLogo({ height = 40 }: { height?: number }) {
  return (
    <svg viewBox="0 0 334 108" height={height} role="img" aria-label="PT Kinau Digital Kreatif">
      <defs>
        <linearGradient id="kn-k" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3b6cf5" /><stop offset="1" stopColor="#6a2fe0" />
        </linearGradient>
      </defs>
      <KinauShapes />
      <text x="46" y="98" fontSize="14" fontWeight="600" fill="#1f2d4d" letterSpacing="1.2"
        textLength="276" lengthAdjust="spacing" fontFamily="system-ui, 'Segoe UI', sans-serif">
        PT KINAU DIGITAL KREATIF
      </text>
    </svg>
  );
}

/* ================= Pola heksagon untuk latar panel ================= */
function hexPath(w: number, h: number, r = 38) {
  const dx = Math.sqrt(3) * r, dy = 1.5 * r;
  let d = "";
  for (let row = -1; row * dy < h + r; row++) {
    for (let col = -1; col * dx < w + dx; col++) {
      const cx = col * dx + (Math.abs(row) % 2 ? dx / 2 : 0), cy = row * dy;
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i - 30);
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      });
      d += `M${pts.join("L")}Z`;
    }
  }
  return d;
}
const HEX = hexPath(600, 800);
const STAR = "M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10Z";
const BARCODE = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1];

/* ================= Ilustrasi clay: orang mendesain ID Card ================= */
function ClayScene() {
  const CLAY = "url(#kn-clay)";
  let bx = 262;
  return (
    <svg viewBox="0 0 400 560" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="Ilustrasi seseorang mendesain ID Card sendiri: unggah foto, isi nama, pilih warna">
      <defs>
        {[
          ["cream", "#ffffff", "#d6d0f0"], ["blue", "#6aa2ff", "#1f5fd6"], ["purple", "#a58bff", "#5a35d8"],
          ["yellow", "#ffe28a", "#f2a82a"], ["skin", "#ffdcc4", "#f0b48e"], ["hair", "#7a4a35", "#4a2a1c"],
          ["bowl", "#9296d8", "#3a3f86"],
        ].map(([id, a, b]) => (
          <linearGradient key={id} id={`kn-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <linearGradient id="kn-band" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a6bf0" /><stop offset="1" stopColor="#6a3fe0" />
        </linearGradient>
        <radialGradient id="kn-glow">
          <stop offset="0" stopColor="#3f7bff" stopOpacity=".5" /><stop offset="1" stopColor="#3f7bff" stopOpacity="0" />
        </radialGradient>
        <filter id="kn-clay" filterUnits="userSpaceOnUse" x="-20" y="-20" width="440" height="600" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="a" />
          <feOffset in="a" dy="4" result="b" />
          <feFlood floodColor="#02051a" floodOpacity="0.35" />
          <feComposite in2="b" operator="in" result="drop" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.3" result="c" />
          <feOffset in="c" dx="-1.5" dy="-2.2" result="d" />
          <feComposite in="SourceAlpha" in2="d" operator="arithmetic" k2="1" k3="-1" result="e" />
          <feFlood floodColor="#2a1a6a" floodOpacity="0.3" />
          <feComposite in2="e" operator="in" result="inner" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="f" />
          <feOffset in="f" dx="1.5" dy="2.2" result="h" />
          <feComposite in="SourceAlpha" in2="h" operator="arithmetic" k2="1" k3="-1" result="i" />
          <feFlood floodColor="#ffffff" floodOpacity="0.7" />
          <feComposite in2="i" operator="in" result="hi" />
          <feMerge>
            <feMergeNode in="drop" /><feMergeNode in="SourceGraphic" />
            <feMergeNode in="inner" /><feMergeNode in="hi" />
          </feMerge>
        </filter>
        <filter id="kn-blur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
        <clipPath id="kn-photo"><circle cx="304" cy="196" r="28" /></clipPath>
      </defs>

      <circle cx="250" cy="240" r="200" fill="url(#kn-glow)" />

      {/* dekor melayang */}
      <g filter={CLAY}>
        <rect x="20" y="300" width="64" height="14" rx="7" fill="url(#kn-cream)" transform="rotate(-18 52 307)" />
        <rect x="20" y="404" width="50" height="12" rx="6" fill="url(#kn-yellow)" transform="rotate(-16 45 410)" />
        <circle cx="60" cy="236" r="7" fill="url(#kn-purple)" />
        <circle cx="352" cy="64" r="8" fill="url(#kn-blue)" />
      </g>
      <g transform="translate(98 62)"><path className="kn-tw" d={STAR} fill="#ffd35e" /></g>
      <g transform="translate(360 296) scale(.8)"><path className="kn-tw kn-d" d={STAR} fill="#ffd35e" /></g>

      {/* panggung: mangkuk + piringan */}
      <g filter={CLAY}><path d="M72,444 A128,100 0 0 0 328,444 Z" fill="url(#kn-bowl)" /></g>
      <g filter={CLAY}><ellipse cx="200" cy="444" rx="132" ry="24" fill="url(#kn-cream)" /></g>
      <ellipse cx="200" cy="445" rx="104" ry="16" fill="#e6e0f7" opacity=".7" />

      {/* panel unggah foto */}
      <g className="kn-float">
        <g filter={CLAY}><rect x="16" y="92" width="108" height="86" rx="20" fill="url(#kn-cream)" /></g>
        <rect x="28" y="104" width="84" height="62" rx="14" fill="none" stroke="#8a6bff" strokeWidth="2" strokeDasharray="5 5" />
        <g fill="url(#kn-purple)">
          <circle cx="60" cy="132" r="9" /><circle cx="73" cy="127" r="12" /><circle cx="85" cy="133" r="8" />
          <rect x="52" y="132" width="40" height="10" rx="5" />
        </g>
        <g className="kn-up">
          <path d="M72,137 V120 M65,127 L72,120 L79,127" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <rect x="48" y="151" width="48" height="5" rx="2.5" fill="#cfc7ee" />
        <rect x="58" y="160" width="28" height="4" rx="2" fill="#e0daf4" />
      </g>

      {/* label siap cetak */}
      <g className="kn-float kn-d2">
        <g filter={CLAY}><rect x="248" y="90" width="100" height="24" rx="12" fill="url(#kn-cream)" /></g>
        <circle cx="263" cy="102" r="7" fill="url(#kn-blue)" />
        <path d="M259.5,102.5 l2.5,2.5 l5,-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="276" y="106" fontSize="11.5" fontWeight="700" fill="#1f2d4d" fontFamily="system-ui, 'Segoe UI', sans-serif">Siap cetak</text>
      </g>

      {/* ID Card */}
      <g className="kn-float kn-d1" style={{ transformOrigin: "304px 224px" }}>
        <g transform="rotate(3 304 224)">
          <g filter={CLAY}><rect x="236" y="124" width="136" height="206" rx="18" fill="url(#kn-cream)" /></g>
          <path d="M236,142 a18,18 0 0 1 18,-18 H354 a18,18 0 0 1 18,18 V178 H236 Z" fill="url(#kn-band)" />
          <rect x="290" y="131" width="28" height="7" rx="3.5" fill="#0b1240" opacity=".35" />
          <g transform="translate(271 152) scale(.2)"><KinauShapes mono="#fff" /></g>
          {/* foto */}
          <g filter={CLAY}><circle cx="304" cy="196" r="33" fill="url(#kn-cream)" /></g>
          <circle cx="304" cy="196" r="28" fill="#dbe6ff" />
          <g clipPath="url(#kn-photo)">
            <ellipse cx="304" cy="228" rx="26" ry="20" fill="url(#kn-yellow)" />
            <circle cx="304" cy="192" r="13" fill="url(#kn-skin)" />
            <path d="M291,191 C290,176 318,176 317,191 C313,184 295,184 291,191 Z" fill="url(#kn-hair)" />
          </g>
          <g className="kn-pulse">
            <g filter={CLAY}><circle cx="329" cy="219" r="10" fill="url(#kn-yellow)" /></g>
            <path d="M329,214 v10 M324,219 h10" stroke="#3b2a00" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* nama yang sedang diketik */}
          <rect x="258" y="246" width="92" height="10" rx="5" fill="#e6e1f5" />
          <rect className="kn-type" x="258" y="246" width="92" height="10" rx="5" fill="#1f2d4d" />
          <rect x="272" y="264" width="64" height="7" rx="3.5" fill="#cfc7ee" />
          <rect x="262" y="280" width="38" height="14" rx="7" fill="url(#kn-blue)" />
          <rect x="306" y="280" width="44" height="14" rx="7" fill="url(#kn-yellow)" />
          <g fill="#1f2d4d">
            {BARCODE.map((w, i) => { const x = bx; bx += w + 2; return <rect key={i} x={x} y="302" width={w} height="16" rx=".5" />; })}
          </g>
        </g>
      </g>

      {/* karakter */}
      <g filter={CLAY}>
        <rect x="138" y="330" width="29" height="100" rx="14" fill="url(#kn-blue)" />
        <rect x="173" y="330" width="29" height="100" rx="14" fill="url(#kn-blue)" />
        <rect x="136" y="318" width="68" height="30" rx="14" fill="url(#kn-blue)" />
        <ellipse cx="151" cy="433" rx="23" ry="11" fill="url(#kn-cream)" />
        <ellipse cx="189" cy="433" rx="23" ry="11" fill="url(#kn-cream)" />
        <rect x="128" y="438" width="46" height="7" rx="3.5" fill="url(#kn-purple)" />
        <rect x="166" y="438" width="46" height="7" rx="3.5" fill="url(#kn-purple)" />
        <rect x="134" y="232" width="72" height="104" rx="30" fill="url(#kn-yellow)" />
        <path d="M140,252 C126,270 124,296 130,314" stroke="url(#kn-yellow)" strokeWidth="22" strokeLinecap="round" fill="none" />
        <circle cx="130" cy="322" r="10" fill="url(#kn-skin)" />
      </g>
      <g className="kn-bob" style={{ transformOrigin: "170px 232px" }}>
        <g filter={CLAY}>
          <ellipse cx="170" cy="232" rx="13" ry="8" fill="url(#kn-skin)" />
          <circle cx="170" cy="148" r="14" fill="url(#kn-hair)" />
          <circle cx="132" cy="194" r="7" fill="url(#kn-skin)" /><circle cx="208" cy="194" r="7" fill="url(#kn-skin)" />
          <circle cx="170" cy="190" r="38" fill="url(#kn-skin)" />
          <path d="M132,192 C128,148 212,148 208,192 C200,170 186,162 170,162 C154,162 140,172 132,192 Z" fill="url(#kn-hair)" />
          <rect x="160" y="148" width="20" height="7" rx="3.5" fill="url(#kn-yellow)" />
        </g>
        <circle cx="147" cy="206" r="7" fill="#ff8f9c" opacity=".5" filter="url(#kn-blur)" />
        <circle cx="193" cy="206" r="7" fill="#ff8f9c" opacity=".5" filter="url(#kn-blur)" />
        <g className="kn-blink" style={{ transformOrigin: "170px 196px" }}>
          <circle cx="156" cy="196" r="3.8" fill="#35262a" /><circle cx="184" cy="196" r="3.8" fill="#35262a" />
        </g>
        <path d="M163,208 Q170,215 177,208" stroke="#b0605a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>
      {/* lengan kanan yang menulis di kartu */}
      <g className="kn-draw" style={{ transformOrigin: "204px 252px" }}>
        <g filter={CLAY}>
          <path d="M200,252 C226,254 244,240 258,222" stroke="url(#kn-yellow)" strokeWidth="22" strokeLinecap="round" fill="none" />
          <circle cx="262" cy="216" r="11" fill="url(#kn-skin)" />
        </g>
        <path d="M262,214 L292,242" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        <path d="M262,214 L292,242" stroke="#8a6bff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="294" cy="244" r="3" fill="#1f2d4d" />
      </g>

      {/* panel warna */}
      <g className="kn-float kn-d2">
        <g filter={CLAY}><rect x="248" y="348" width="124" height="58" rx="18" fill="url(#kn-cream)" /></g>
        <circle cx="272" cy="368" r="10" fill="url(#kn-yellow)" />
        <circle cx="298" cy="368" r="10" fill="url(#kn-blue)" />
        <circle cx="324" cy="368" r="10" fill="url(#kn-purple)" />
        <circle cx="350" cy="368" r="10" fill="#1f2d4d" />
        <circle className="kn-pulse" cx="298" cy="368" r="14.5" fill="none" stroke="#1f2d4d" strokeWidth="2" />
        <rect x="262" y="389" width="96" height="6" rx="3" fill="#e1daf3" />
        <circle cx="322" cy="392" r="7" fill="url(#kn-purple)" />
      </g>
    </svg>
  );
}

/* ================= Halaman login ================= */
const css = `
  .kn { --ink:#0e1020; --mute:#6b7285; --line:#cfe0f7;
        min-height: 100vh; display: grid; place-items: center; padding: 20px; background: #eceffa;
        font-family: Raleway, "Segoe UI", system-ui, -apple-system, sans-serif; color: var(--ink); }
  .kn *, .kn *::before, .kn *::after { box-sizing: border-box; }
  .kn-shell { width: min(1180px, 100%); min-height: 700px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px;
        padding: 16px; border-radius: 30px; position: relative; overflow: hidden;
        background: linear-gradient(165deg, #eef0ff 0%, #fafbff 45%, #eefaf5 100%); }
  .kn-left { position: relative; display: flex; align-items: center; justify-content: center; padding: 72px 12px 24px; }
  .kn-brand { position: absolute; top: 30px; left: 48px; }
  .kn-form { width: min(380px, 100%); }
  .kn-form h1 { font-family: Comfortaa, Raleway, "Segoe UI", system-ui, sans-serif; font-weight: 600; font-size: 31px; margin: 0; letter-spacing: -.01em; }
  .kn-sub { margin: 6px 0 36px; font-size: 13.5px; color: #4a5068; }
  .kn-field { position: relative; margin-bottom: 18px; }
  .kn-field input { width: 100%; height: 54px; padding: 0 48px 0 18px; border-radius: 13px; font: inherit; font-size: 14.5px; color: var(--ink);
        background: rgba(255,255,255,.8); border: 1.5px solid transparent; outline: none; box-shadow: 0 3px 14px rgba(70,80,160,.07); }
  .kn-field input::placeholder { color: #98a0b3; }
  .kn-field.lab input, .kn-field input:focus { background: #f1f6ff; border-color: var(--line); }
  .kn-field label { position: absolute; top: -9px; left: 14px; padding: 0 6px; font-size: 12px; color: #4a5068; background: #f1f6ff; border-radius: 4px; }
  .kn-field button { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); border: 0; background: none; padding: 8px; cursor: pointer; color: #6b7285; display: grid; }
  .kn-forgot { display: block; text-align: right; font-size: 13px; color: #3a4057; text-decoration: none; margin: 4px 2px 22px; }
  .kn-submit { width: 100%; height: 52px; border: 0; border-radius: 11px; background: var(--ink); color: #fff; font: inherit; font-size: 15.5px; font-weight: 600; cursor: pointer;
        transition: transform .15s, box-shadow .15s; }
  .kn-submit:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(14,16,32,.25); }
  .kn-or { display: flex; align-items: center; gap: 14px; margin: 26px 0; font-size: 12.5px; color: #4a5068; }
  .kn-or::before, .kn-or::after { content: ""; flex: 1; height: 1.5px; background: #d7e2ef; }
  .kn-google { width: 100%; height: 52px; border-radius: 11px; border: 1.5px solid #d3deed; background: rgba(255,255,255,.7); font: inherit; font-size: 14px; font-weight: 600;
        display: flex; align-items: center; justify-content: center; gap: 12px; cursor: pointer; color: var(--ink); }
  .kn-google svg { width: 20px; height: 20px; }
  .kn-foot { text-align: center; font-size: 13px; color: #3a4057; margin: 26px 0 0; }
  .kn-foot a { color: var(--ink); font-weight: 700; text-decoration: none; }

  .kn-panel { position: relative; overflow: hidden; border-radius: 30px 30px 20px 112px; min-height: 640px;
        background: linear-gradient(160deg, #101c52 0%, #0a1238 55%, #070d2b 100%); }
  .kn-hex { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .9;
        -webkit-mask-image: radial-gradient(ellipse at 50% 42%, #000 18%, transparent 76%); mask-image: radial-gradient(ellipse at 50% 42%, #000 18%, transparent 76%); }
  .kn-art { position: absolute; inset: 0; padding: 16px 12px 8px; }

  .kn-float { animation: knfloat 4.4s ease-in-out infinite; }
  .kn-d1 { animation-delay: .6s; } .kn-d2 { animation-delay: 1.4s; }
  .kn-bob   { animation: knbob 3.2s ease-in-out infinite; }
  .kn-blink { animation: knblink 4.5s infinite; }
  .kn-draw  { animation: kndraw 1.8s ease-in-out infinite alternate; }
  .kn-up    { animation: knup 1.6s ease-in-out infinite; }
  .kn-type  { transform-box: fill-box; transform-origin: left center; animation: kntype 4s ease-in-out infinite; }
  .kn-pulse { transform-box: fill-box; transform-origin: center; animation: knpulse 2s ease-in-out infinite; }
  .kn-tw    { transform-box: fill-box; transform-origin: center; animation: kntw 2.4s ease-in-out infinite; }
  .kn-tw.kn-d { animation-delay: .8s; }
  @keyframes knfloat { 50% { transform: translateY(-6px); } }
  @keyframes knbob   { 50% { transform: translateY(-2.5px); } }
  @keyframes knblink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
  @keyframes kndraw  { from { transform: rotate(-2.5deg); } to { transform: rotate(3deg); } }
  @keyframes knup    { 0%,100% { transform: translateY(2px); opacity: .7; } 50% { transform: translateY(-3px); opacity: 1; } }
  @keyframes kntype  { 0% { transform: scaleX(0); } 55%,90% { transform: scaleX(1); } 100% { transform: scaleX(0); } }
  @keyframes knpulse { 50% { transform: scale(1.14); } }
  @keyframes kntw    { 50% { transform: scale(.5) rotate(25deg); opacity: .5; } }
  @media (prefers-reduced-motion: reduce) {
    .kn-float,.kn-bob,.kn-blink,.kn-draw,.kn-up,.kn-pulse,.kn-tw { animation: none; }
    .kn-type { animation: none; }
  }
  @media (max-width: 900px) {
    .kn-shell { grid-template-columns: 1fr; }
    .kn-panel { display: none; }
    .kn-brand { left: 28px; }
  }
`;

const EyeOff = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" /><circle cx="12" cy="12" r="2.6" /><path d="M4 20 20 4" />
  </svg>
);
const EyeOn = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" /><circle cx="12" cy="12" r="2.6" />
  </svg>
);
const GoogleG = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

// demo = true hanya untuk pratinjau (mengisi email contoh agar terlihat kondisi fokus)
export default function KinauLogin({ demo = false }: { demo?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="kn">
      <style>{css}</style>
      <div className="kn-shell">
        <section className="kn-left">
          <div className="kn-brand"><KinauLogo height={46} /></div>
          <form className="kn-form" onSubmit={(e) => e.preventDefault()}>
            <h1>Selamat Datang Kembali!</h1>
            <p className="kn-sub">Silakan masukkan detail login Anda di bawah ini</p>

            <div className={`kn-field${demo ? " lab" : ""}`}>
              <label htmlFor="kn-email">Email</label>
              <input id="kn-email" type="email" autoComplete="email" placeholder="nama@perusahaan.com" defaultValue={demo ? "nama@perusahaan.com" : undefined} />
            </div>
            <div className="kn-field">
              <input type={show ? "text" : "password"} autoComplete="current-password" placeholder="Kata sandi" aria-label="Kata sandi" />
              <button type="button" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShow(!show)}>
                {show ? <EyeOn /> : <EyeOff />}
              </button>
            </div>
            <a className="kn-forgot" href="#">Lupa Kata Sandi ?</a>

            <button className="kn-submit" type="submit">Masuk</button>
            <div className="kn-or">ATAU</div>
            <button className="kn-google" type="button"><GoogleG />Masuk dengan Google</button>
            <p className="kn-foot">Belum punya akun ? <a href="#">Buat akun</a></p>
          </form>
        </section>

        <aside className="kn-panel" aria-hidden="false">
          <svg className="kn-hex" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d={HEX} fill="none" stroke="rgba(150,175,255,.16)" strokeWidth="1.3" />
          </svg>
          <div className="kn-art"><ClayScene /></div>
        </aside>
      </div>
    </div>
  );
}
