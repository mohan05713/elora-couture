import type { ClothMaterial, EloraDatabase, SilhouetteType } from '../types';

export const CLOTH_MATERIALS: ClothMaterial[] = [
  {
    id: 'kanchipuram-silk',
    name: 'Kanchipuram Pure Mulberry Silk & 24K Zari',
    weave: 'Korvai Temple Weave · 3-Ply Twisted Mulberry Yarn + Real Gold Zari',
    swatchHex: '#8B1E24',
    zariHex: '#C6A477',
    sketchNotes: 'Hand-drawn 6.2m drape folds, zari pallu hatching & korvai border grid',
    grainOpacity: 0.24
  },
  {
    id: 'banarasi-organza',
    name: 'Handwoven Banarasi Katan Silk & Organza',
    weave: 'Kadwa Floral Brocade · Sheer Crisp Silk Organza Over-Drape',
    swatchHex: '#7A2048',
    zariHex: '#D8B878',
    sketchNotes: 'Translucent layer shading, floral kadwa motif stippling & bodice darts',
    grainOpacity: 0.18
  },
  {
    id: 'lesage-boucle',
    name: 'French Lesage Tweed & Pearl Bouclé',
    weave: 'Textured Multi-Yarn Loop Bouclé · Braided Metallic Ribbon Trim',
    swatchHex: '#EAE3D8',
    zariHex: '#B6915E',
    sketchNotes: 'Cross-hatched tweed loop texture, lapel notches & pearl button markers',
    grainOpacity: 0.30
  },
  {
    id: 'liquid-charmeuse',
    name: '45° Bias-Cut Liquid Silk Charmeuse',
    weave: '22-Momme High-Luster Satin Weave · Fluid Bias Drape',
    swatchHex: '#1B4332',
    zariHex: '#C6A477',
    sketchNotes: 'Long sweeping charcoal contour lines, cowl fold shadows & bias grain arrow',
    grainOpacity: 0.14
  },
  {
    id: 'mongolian-cashmere',
    name: 'Double-Faced Cashmere & Silk Velvet',
    weave: 'Combed Mongolian Cashmere · Hand-Felled Couture Seam Allowance',
    swatchHex: '#2C241E',
    zariHex: '#C6A477',
    sketchNotes: 'Heavy architectural coat silhouette, storm-flap chalk lines & welt pockets',
    grainOpacity: 0.28
  }
];

export const FALLBACK_WATERFALL: string[] = [
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c784?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80'
];

function escSvg(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateCroquisSketchSvg(
  silhouetteType: SilhouetteType,
  title: string,
  designer: string,
  materialObj?: ClothMaterial
): string {
  const t = escSvg(title).slice(0, 34);
  const d = escSvg(designer || 'ÉLORA Atelier').slice(0, 26);
  const mat = materialObj || CLOTH_MATERIALS[0];
  const mName = escSvg(mat.name).slice(0, 38);
  const mNotes = escSvg(mat.sketchNotes).slice(0, 56);

  let garmentLines = '';
  if (silhouetteType === 'saree') {
    garmentLines = `
      <path d="M182,118 C172,144 168,166 180,188 L224,188 C236,166 230,144 218,118 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.1"/>
      <path d="M174,128 L254,298 M180,124 L264,290 M170,136 L246,304" stroke="#221E1A" stroke-width="1.3" stroke-dasharray="6 2"/>
      <path d="M176,214 C150,285 144,385 138,468 L262,468 C256,385 248,285 228,214 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M180,222 L172,465 M192,222 L188,465 M204,222 L206,465 M216,222 L224,465 M226,222 L242,465" stroke="#1B1917" stroke-width="1.15" opacity="0.72"/>
      <path d="M140,442 L260,442 M141,452 L259,452 M142,460 L258,460" stroke="#9A7343" stroke-width="2.2"/>
      <path d="M170,124 C135,190 112,295 102,402 L144,412 C156,320 168,235 184,174" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="1.9"/>
    `;
  } else if (silhouetteType === 'lehenga') {
    garmentLines = `
      <path d="M178,120 L222,120 L230,176 L170,176 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.1"/>
      <path d="M168,208 C142,295 98,395 78,468 L322,468 C302,395 258,295 232,208 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M168,208 L232,208" stroke="#9A7343" stroke-width="3.5"/>
      <path d="M142,300 L96,466 M174,212 L152,466 M200,212 L200,466 M226,212 L248,466 M258,300 L304,466" stroke="#1B1917" stroke-width="1.1" opacity="0.65"/>
      <path d="M84,442 L316,442 M82,454 L318,454" stroke="#9A7343" stroke-width="2" stroke-dasharray="5 3"/>
    `;
  } else if (silhouetteType === 'suit') {
    garmentLines = `
      <path d="M166,122 L234,122 L246,236 L154,236 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M180,122 L200,168 L220,122" fill="none" stroke="#1B1917" stroke-width="1.6"/>
      <line x1="200" y1="168" x2="200" y2="236" stroke="#1B1917" stroke-width="1.5"/>
      <path d="M164,242 L236,242 L258,420 L142,420 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2"/>
      <path d="M154,236 L246,236" stroke="#9A7343" stroke-width="2.4"/>
    `;
  } else if (silhouetteType === 'sherwani') {
    garmentLines = `
      <path d="M178,108 L222,108 L222,122 L178,122 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M162,122 L238,122 L254,378 L146,378 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <line x1="200" y1="122" x2="200" y2="378" stroke="#9A7343" stroke-width="2"/>
    `;
  } else {
    garmentLines = `
      <path d="M172,126 C186,140 214,140 228,126 L222,208 L178,208 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M178,208 C138,278 96,380 86,468 L314,468 C304,380 262,278 222,208 Z" fill="url(#charcoalHatch)" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M188,210 C168,302 150,392 142,466 M200,210 L200,466 M212,210 C232,302 250,392 258,466" stroke="#1B1917" stroke-width="1.2" opacity="0.68"/>
      <line x1="178" y1="208" x2="222" y2="208" stroke="#9A7343" stroke-width="2.6"/>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 560" width="840" height="1120">
      <defs>
        <linearGradient id="sketchPaper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F7F3EA"/>
          <stop offset="100%" stop-color="#EAE1D0"/>
        </linearGradient>
        <pattern id="charcoalHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#1B1917" stroke-width="0.9" opacity="${mat.grainOpacity}"/>
        </pattern>
      </defs>
      <rect width="420" height="560" fill="url(#sketchPaper)"/>
      <rect x="14" y="14" width="392" height="532" fill="none" stroke="#1B1917" stroke-width="0.8" opacity="0.35"/>
      <line x1="200" y1="38" x2="200" y2="482" stroke="#1B1917" stroke-width="0.7" stroke-dasharray="5 4" opacity="0.35"/>
      <ellipse cx="200" cy="76" rx="13" ry="19" fill="none" stroke="#1B1917" stroke-width="1.6"/>
      ${garmentLines}
      <g transform="translate(278, 224)">
        <rect x="0" y="0" width="114" height="72" rx="6" fill="#FFFFFF" stroke="#1B1917" stroke-width="1"/>
        <rect x="8" y="8" width="98" height="32" rx="3" fill="${mat.swatchHex}" stroke="${mat.zariHex}" stroke-width="1.8"/>
        <text x="8" y="53" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#1B1917">MATERIAL SWATCH</text>
        <text x="8" y="64" font-family="Georgia, serif" font-size="7.5" fill="#776B5D">${mName.slice(0, 22)}</text>
      </g>
      <text x="26" y="34" font-family="Georgia, serif" font-size="9.5" letter-spacing="2.5" fill="#9A7343">CHARCOAL CROQUIS · ATELIER SKETCH</text>
      <text x="26" y="498" font-family="Georgia, serif" font-size="13" font-style="italic" font-weight="bold" fill="#1B1917">${t}</text>
      <text x="26" y="514" font-family="Arial, sans-serif" font-size="8.5" fill="#4A443D">MATERIAL: ${mName}</text>
      <text x="26" y="528" font-family="Georgia, serif" font-size="8.5" font-style="italic" fill="#776B5D">${mNotes}</text>
      <text x="26" y="541" font-family="Arial, sans-serif" font-size="8" letter-spacing="1.8" fill="#9A7343">DESIGNED BY ${d.toUpperCase()}</text>
    </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

export function generateCoutureFallbackSvg(type: SilhouetteType, title: string, accentHex = '#C6A477'): string {
  const t = escSvg(title || 'ÉLORA Couture').slice(0, 34);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 530" width="800" height="1060">
      <rect width="400" height="530" fill="#181614"/>
      <rect x="18" y="18" width="364" height="494" rx="22" fill="none" stroke="${accentHex}" stroke-width="1.2" opacity="0.55"/>
      <text x="200" y="68" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="4" fill="${accentHex}">ÉLORA COUTURE · ${type.toUpperCase()}</text>
      <text x="200" y="492" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#F8F6F1">${t}</text>
    </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

export function handleImgError(e: React.SyntheticEvent<HTMLImageElement>, type: SilhouetteType, title: string): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = generateCoutureFallbackSvg(type, title);
}

export function compressImageFile(file: File, maxDim = 860, quality = 0.74): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = String(evt.target?.result || '');
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function getLiveWaterfallPhotos(db: EloraDatabase): string[] {
  const pool: string[] = [];
  const addUnique = (src?: string) => {
    if (src && !src.startsWith('data:image/svg') && !pool.includes(src)) {
      pool.push(src);
    }
  };
  db.lookbookGallery.forEach((g) => addUnique(g.image));
  db.collections.forEach((c) => addUnique(c.image));
  db.models.forEach((m) => addUnique(m.photo));
  db.designers.forEach((d) => addUnique(d.photo));
  db.accessories.forEach((a) => addUnique(a.image));
  db.users.forEach((u) => addUnique(u.avatar));
  FALLBACK_WATERFALL.forEach((src) => addUnique(src));
  while (pool.length < 20) pool.push(FALLBACK_WATERFALL[pool.length % FALLBACK_WATERFALL.length]);
  return pool.slice(0, 20);
}
