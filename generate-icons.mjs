// Genera los PNG fuente (icono + splash) con el rayo de Netzual a partir de SVG.
// Luego `npx capacitor-assets generate` crea todas las densidades para Android.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

mkdirSync("assets", { recursive: true });

const BG = "#04080A";
// rayo (lucide "zap", relleno) con gradiente esmeralda→cyan→cielo
const boltDefs = `
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#34D399"/>
    <stop offset="0.55" stop-color="#22D3EE"/>
    <stop offset="1" stop-color="#38BDF8"/>
  </linearGradient>
  <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
    <feDropShadow dx="0" dy="0" stdDeviation="26" flood-color="#22D3EE" flood-opacity="0.55"/>
  </filter>`;
const boltPath = `M13 2 L4.09 12.11 a1 1 0 0 0 .76 1.65 H11 l-1 8 8.91-10.11 a1 1 0 0 0-.76-1.65 H12 l1-8 z`;
const bolt = (scale) =>
  `<g filter="url(#glow)" transform="translate(512,512) scale(${scale}) translate(-12,-12)">
     <path d="${boltPath}" fill="url(#g)"/>
   </g>`;

// ---- ICONO: primer plano (transparente, rayo centrado en zona segura) ----
const iconForeground = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>${boltDefs}</defs>
  ${bolt(24)}
</svg>`;

// ---- ICONO: fondo (oscuro con aurora sutil) ----
const iconBackground = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="a" cx="30%" cy="25%" r="75%">
      <stop offset="0" stop-color="#0E3B34"/>
      <stop offset="1" stop-color="${BG}"/>
    </radialGradient>
    <radialGradient id="b" cx="80%" cy="85%" r="60%">
      <stop offset="0" stop-color="#0B2E3A"/>
      <stop offset="1" stop-color="${BG}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#a)"/>
  <rect width="1024" height="1024" fill="url(#b)"/>
</svg>`;

// ---- ICONO completo (fondo + rayo, para legacy/redondo) ----
const iconOnly = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    ${boltDefs}
    <radialGradient id="a" cx="30%" cy="25%" r="75%">
      <stop offset="0" stop-color="#0E3B34"/><stop offset="1" stop-color="${BG}"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" rx="220" fill="url(#a)"/>
  ${bolt(26)}
</svg>`;

// ---- SPLASH (lienzo grande, oscuro, rayo centrado) ----
const splash = `
<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#34D399"/><stop offset="0.55" stop-color="#22D3EE"/><stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="0" stdDeviation="90" flood-color="#22D3EE" flood-opacity="0.5"/>
    </filter>
    <radialGradient id="bgv" cx="50%" cy="42%" r="60%">
      <stop offset="0" stop-color="#0C2C2A"/><stop offset="1" stop-color="${BG}"/>
    </radialGradient>
  </defs>
  <rect width="2732" height="2732" fill="url(#bgv)"/>
  <g filter="url(#glow)" transform="translate(1366,1366) scale(58) translate(-12,-12)">
    <path d="${boltPath}" fill="url(#g)"/>
  </g>
</svg>`;

const render = (svg, out, size) =>
  sharp(Buffer.from(svg)).resize(size, size).png().toFile(out).then(() => console.log("✓", out));

await Promise.all([
  render(iconForeground, "assets/icon-foreground.png", 1024),
  render(iconBackground, "assets/icon-background.png", 1024),
  render(iconOnly, "assets/icon-only.png", 1024),
  render(iconOnly, "assets/logo.png", 1024),
  render(splash, "assets/splash.png", 2732),
  render(splash, "assets/splash-dark.png", 2732),
]);
console.log("Listo. Assets fuente generados en assets/");
