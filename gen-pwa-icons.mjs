// Genera los iconos PWA de Netzual en la carpeta public/ de la web (laredsocial).
import sharp from "sharp";
const OUT = "C:/Users/MrDW/Documents/Claude/laredsocial/public";
const BG = "#04080A";
const boltPath = `M13 2 L4.09 12.11 a1 1 0 0 0 .76 1.65 H11 l-1 8 8.91-10.11 a1 1 0 0 0-.76-1.65 H12 l1-8 z`;
const defs = `
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#34D399"/><stop offset="0.55" stop-color="#22D3EE"/><stop offset="1" stop-color="#38BDF8"/>
  </linearGradient>
  <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
    <feDropShadow dx="0" dy="0" stdDeviation="24" flood-color="#22D3EE" flood-opacity="0.55"/>
  </filter>
  <radialGradient id="a" cx="30%" cy="25%" r="80%">
    <stop offset="0" stop-color="#0E3B34"/><stop offset="1" stop-color="${BG}"/>
  </radialGradient>`;
const icon = ({ round = true, scale = 26 } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>${defs}</defs>
  <rect width="1024" height="1024" ${round ? 'rx="220"' : ""} fill="url(#a)"/>
  <g filter="url(#glow)" transform="translate(512,512) scale(${scale}) translate(-12,-12)">
    <path d="${boltPath}" fill="url(#g)"/>
  </g>
</svg>`;
const render = (svg, out, size) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(`${OUT}/${out}`).then(() => console.log("✓", out));
await Promise.all([
  render(icon({ round: true, scale: 26 }), "icon-192.png", 192),
  render(icon({ round: true, scale: 26 }), "icon-512.png", 512),
  render(icon({ round: false, scale: 21 }), "icon-maskable-512.png", 512), // maskable: sin bordes, rayo en zona segura
  render(icon({ round: true, scale: 26 }), "apple-touch-icon.png", 180),
]);
console.log("Iconos PWA listos en", OUT);
