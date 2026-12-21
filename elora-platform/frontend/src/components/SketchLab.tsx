import React, { useState } from 'react';
import type { DesignerProfile, DressItem } from '../types';
import { CLOTH_MATERIALS, generateCroquisSketchSvg, handleImgError } from '../utils/media';

interface SketchLabProps {
  designers: DesignerProfile[];
  collections: DressItem[];
}

export const SketchLab: React.FC<SketchLabProps> = ({ designers, collections }) => {
  const [designerId, setDesignerId] = useState(designers[0]?.id || 'DES-01');
  const [materialId, setMaterialId] = useState(CLOTH_MATERIALS[0].id);
  const [revealPercent, setRevealPercent] = useState(48);

  const activeDes = designers.find((d) => d.id === designerId) || designers[0];
  const activeMat = CLOTH_MATERIALS.find((m) => m.id === materialId) || CLOTH_MATERIALS[0];
  const activeSilhouette = collections.find((c) => c.designer === activeDes?.name)?.silhouetteType || 'saree';
  const sketchSvg = generateCroquisSketchSvg(
    activeSilhouette,
    activeDes?.signatureCollection || activeDes?.name || 'Atelier Couture',
    activeDes?.name || 'ÉLORA Designer',
    activeMat
  );

  if (!activeDes) return null;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-14 py-10">
      <div className="aurora-bg text-white rounded-[2.2rem] sm:rounded-[2.6rem] p-6 sm:p-12 lg:p-14 shadow-2xl border border-champagne/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs tracking-[0.3em] uppercase text-champagne">04 — Charcoal Sketching & Cloth Material Lab</span>
            <h2 className="font-playfair text-3xl sm:text-5xl leading-tight">From Hand-Drawn Charcoal Sketch To Runway Silk.</h2>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Select a Master Designer and switch the Cloth Material Swatch to watch the charcoal pencil croquis transform into runway silk.
            </p>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-champagne mb-2 font-bold">1. Select Master Designer</p>
              <div className="flex flex-wrap gap-1.5">
                {designers.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDesignerId(d.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] transition ${
                      activeDes.id === d.id ? 'bg-champagne text-obsidian font-bold' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-champagne mb-2 font-bold">2. Switch Cloth Material</p>
              <div className="grid grid-cols-1 gap-1.5">
                {CLOTH_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setMaterialId(mat.id)}
                    className={`text-left px-3.5 py-2 rounded-2xl text-[11px] flex items-center justify-between transition ${
                      activeMat.id === mat.id ? 'bg-white text-obsidian font-bold shadow' : 'bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        style={{ background: mat.swatchHex, borderColor: mat.zariHex }}
                        className="w-4 h-4 rounded-full border-2 shrink-0"
                      />
                      {mat.name}
                    </span>
                    <span>{activeMat.id === mat.id ? '✓' : '→'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <div className="flex justify-between text-[11px] tracking-widest uppercase text-champagne">
                <span>Charcoal Sketch</span>
                <span>{revealPercent}%</span>
                <span>Runway Cloth</span>
              </div>
              <input
                type="range"
                min={5}
                max={95}
                value={revealPercent}
                onChange={(e) => setRevealPercent(Number(e.target.value))}
                className="w-full accent-[#C6A477] cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-white/20 select-none bg-[#F7F3EA]">
              <img
                src={activeDes.finishedImage}
                onError={(e) => handleImgError(e, activeSilhouette, activeDes.name)}
                alt={activeDes.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div style={{ clipPath: `inset(0 ${100 - revealPercent}% 0 0)` }} className="absolute inset-0 bg-[#F7F3EA]">
                <img src={sketchSvg} alt="Charcoal Croquis" className="w-full h-full object-contain" />
              </div>
              <div style={{ left: `${revealPercent}%` }} className="absolute top-0 bottom-0 w-0.5 bg-champagne shadow-[0_0_15px_#C6A477]">
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-champagne text-obsidian flex items-center justify-center shadow-xl font-bold text-xs">
                  ⇄
                </div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>
                <strong>Active Material:</strong> {activeMat.name}
              </span>
              <span className="text-champagne">{activeMat.weave}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
