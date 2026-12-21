import React, { useMemo, useState } from 'react';
import { AccessoryItem, DressItem } from '../types';
import { handleImgError } from '../utils/media';

interface VirtualAtelierProps {
  collections: DressItem[];
  accessories: AccessoryItem[];
  initialDressId?: string;
  onOpenGuide: () => void;
  onReserveLook: (
    dress: DressItem,
    accessoriesList: AccessoryItem[],
    lighting: string,
    footwear: string,
    notes: string
  ) => void;
  onInspectDress: (id: string) => void;
}

const LIGHTING_MOODS = [
  {
    id: 'Gallery Ivory',
    label: 'Gallery Ivory (4500K)',
    bg: 'from-[#FAF7F0] via-[#F4EFE4] to-[#EAE3D8]',
    text: 'text-[#171717]',
    badge: 'bg-white/90 text-[#171717] border-[#EAE3D8]',
    overlay: 'bg-transparent',
  },
  {
    id: 'Gala Candlelight',
    label: 'Gala Candlelight (2700K)',
    bg: 'from-[#2A1D15] via-[#3A281B] to-[#1A120D]',
    text: 'text-[#F8F6F1]',
    badge: 'bg-black/60 text-[#E5C89B] border-[#C6A477]/40',
    overlay: 'bg-amber-950/20 mix-blend-multiply',
  },
  {
    id: 'Runway Spotlight',
    label: 'Runway Spotlight (5600K)',
    bg: 'from-[#101012] via-[#1C1C22] to-[#0B0B0D]',
    text: 'text-[#F8F6F1]',
    badge: 'bg-black/75 text-white border-white/20',
    overlay: 'bg-slate-900/10',
  },
  {
    id: 'Courtyard Daylight',
    label: 'Heritage Courtyard',
    bg: 'from-[#EFECE6] via-[#E5DFD3] to-[#DCD3C2]',
    text: 'text-[#171717]',
    badge: 'bg-white/85 text-[#171717] border-[#C6A477]/30',
    overlay: 'bg-amber-50/10',
  },
];

const FOOTWEAR_OPTIONS = [
  'Hand-Lasted Antique Zari Juttis',
  '105mm Champagne Satin Stiletto Pumps',
  'Sculpted Velvet Block Heels (70mm)',
  'Raw Silk Hand-Embroidered Mojris',
  'Minimalist Metallic Leather Strappy Sandals',
];

export const VirtualAtelier: React.FC<VirtualAtelierProps> = ({
  collections,
  accessories,
  initialDressId,
  onOpenGuide,
  onReserveLook,
  onInspectDress,
}) => {
  const [selectedDressId, setSelectedDressId] = useState<string>(
    initialDressId || collections[0]?.id || ''
  );
  const [selectedAccIds, setSelectedAccIds] = useState<string[]>(() =>
    accessories[0] ? [accessories[0].id] : []
  );
  const [lightingId, setLightingId] = useState<string>(LIGHTING_MOODS[0].id);
  const [footwear, setFootwear] = useState<string>(FOOTWEAR_OPTIONS[0]);
  const [stylingNotes, setStylingNotes] = useState<string>(
    'Prepare bespoke blouse & drape trial in main bridal suite.'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const selectedDress = useMemo(
    () => collections.find((d) => d.id === selectedDressId) || collections[0],
    [collections, selectedDressId]
  );

  const selectedAccessories = useMemo(
    () => accessories.filter((a) => selectedAccIds.includes(a.id)),
    [accessories, selectedAccIds]
  );

  const lighting = useMemo(
    () => LIGHTING_MOODS.find((l) => l.id === lightingId) || LIGHTING_MOODS[0],
    [lightingId]
  );

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(collections.map((d) => d.category)))],
    [collections]
  );

  const visibleDresses = useMemo(
    () =>
      categoryFilter === 'ALL'
        ? collections
        : collections.filter((d) => d.category === categoryFilter),
    [collections, categoryFilter]
  );

  const toggleAccessory = (id: string) => {
    setSelectedAccIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 4
        ? [...prev.slice(1), id]
        : [...prev, id]
    );
  };

  const totalEnsemblePrice = useMemo(() => {
    const dressPrice = selectedDress?.price || 0;
    const accTotal = selectedAccessories.reduce((sum, a) => sum + a.price, 0);
    return dressPrice + accTotal;
  }, [selectedDress, selectedAccessories]);

  if (!selectedDress) {
    return null;
  }

  return (
    <section className="py-12 md:py-16 px-5 md:px-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#EAE3D8]">
        <div>
          <span className="text-[11px] uppercase tracking-[0.28em] text-[var(--accent-gold-dark)] font-bold">
            Interactive Ensemble Composer
          </span>
          <h2 className="font-serif text-4xl md:text-5xl mt-2 text-[#171717]">
            Virtual Atelier Studio
          </h2>
          <p className="text-sm text-[#6B655D] mt-2 max-w-2xl">
            Pair any silhouette from our {collections.length} signature couture pieces with up to 4 handcrafted accessories, switch ambient salon lighting, and reserve an ELR-2026 look ID.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="self-start md:self-auto px-5 py-2.5 rounded-full border border-[#C6A477] text-xs uppercase tracking-widest font-semibold text-[#171717] hover:bg-[#171717] hover:text-white transition"
        >
          ? What Is Virtual Atelier
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Look Canvas */}
        <div
          className={`lg:col-span-7 rounded-3xl p-6 md:p-8 bg-gradient-to-br ${lighting.bg} ${lighting.text} border border-[#EAE3D8] shadow-xl transition-colors duration-500`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <span className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-widest font-semibold border ${lighting.badge}`}>
              {lighting.label}
            </span>
            <div className="flex flex-wrap gap-2">
              {LIGHTING_MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLightingId(m.id)}
                  className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold transition border ${
                    lightingId === m.id
                      ? 'bg-[#C6A477] text-[#171717] border-[#C6A477]'
                      : 'border-current/20 opacity-75 hover:opacity-100'
                  }`}
                >
                  {m.id}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-7 relative aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black/5">
              <img
                src={selectedDress.image}
                alt={selectedDress.name}
                onError={(e) => handleImgError(e, selectedDress.silhouetteType, selectedDress.name)}
                className="w-full h-full object-cover"
              />
              <div className={`absolute inset-0 pointer-events-none ${lighting.overlay}`} />
              <div className="absolute bottom-3 left-3 right-3 bg-black/70 backdrop-blur-md text-white p-3.5 rounded-xl flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#E5C89B]">
                    {selectedDress.sku} • {selectedDress.designer}
                  </p>
                  <p className="font-serif text-base leading-tight mt-0.5">{selectedDress.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectDress(selectedDress.id)}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-white text-[#171717] text-[10px] font-bold uppercase tracking-wider hover:bg-[#E5C89B] transition"
                >
                  Inspect
                </button>
              </div>
            </div>

            <div className="sm:col-span-5 space-y-4">
              <div className="rounded-2xl p-4 bg-white/10 backdrop-blur-md border border-current/15">
                <p className="text-[10px] uppercase tracking-widest opacity-75 font-semibold mb-2">
                  Paired Accessories ({selectedAccessories.length}/4)
                </p>
                {selectedAccessories.length === 0 ? (
                  <p className="text-xs opacity-70 italic">Select up to 4 pieces from the right panel.</p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedAccessories.map((acc) => (
                      <div key={acc.id} className="flex items-center gap-2.5">
                        <img
                          src={acc.image}
                          alt={acc.name}
                          onError={(e) => handleImgError(e, acc.silhouetteType, acc.name)}
                          className="w-10 h-10 rounded-lg object-cover border border-white/20 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate">{acc.name}</p>
                          <p className="text-[10px] opacity-75">₹{acc.price.toLocaleString('en-IN')}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleAccessory(acc.id)}
                          className="text-xs px-2 py-0.5 rounded-full border border-current/25 hover:bg-red-500/20"
                          title="Remove accessory"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl p-4 bg-white/10 backdrop-blur-md border border-current/15 space-y-2">
                <p className="text-[10px] uppercase tracking-widest opacity-75 font-semibold">
                  Selected Footwear
                </p>
                <p className="text-xs font-medium">{footwear}</p>
                <div className="pt-2 border-t border-current/15 flex items-baseline justify-between">
                  <span className="text-[11px] uppercase tracking-wider opacity-75">Look Total</span>
                  <span className="font-serif text-2xl font-semibold text-[#C6A477]">
                    ₹{totalEnsemblePrice.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onReserveLook(selectedDress, selectedAccessories, lighting.id, footwear, stylingNotes)
                }
                className="w-full py-3.5 rounded-full bg-[#C6A477] text-[#171717] font-bold text-xs uppercase tracking-[0.2em] shadow-lg hover:brightness-105 transition"
              >
                Reserve Look & Generate ELR-2026 ID
              </button>
            </div>
          </div>
        </div>

        {/* Right: Wardrobe & Accessory Selectors */}
        <div className="lg:col-span-5 space-y-6">
          {/* Silhouette Selector */}
          <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-serif text-xl text-[#171717]">1. Choose Couture Ensemble</h3>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs px-3 py-1.5 rounded-full border border-[#EAE3D8] bg-[#FAF8F4] text-[#171717]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {visibleDresses.map((dress) => {
                const active = dress.id === selectedDress.id;
                return (
                  <button
                    key={dress.id}
                    type="button"
                    onClick={() => setSelectedDressId(dress.id)}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition ${
                      active
                        ? 'border-[#C6A477] bg-[#FAF6EE] shadow-sm'
                        : 'border-[#EAE3D8] hover:border-[#C6A477]/60'
                    }`}
                  >
                    <img
                      src={dress.image}
                      alt={dress.name}
                      onError={(e) => handleImgError(e, dress.silhouetteType, dress.name)}
                      className="w-11 h-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#171717] line-clamp-2 leading-snug">
                        {dress.name}
                      </p>
                      <p className="text-[10px] text-[#7A6F64] mt-0.5">
                        ₹{dress.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessory Selector */}
          <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm">
            <h3 className="font-serif text-xl text-[#171717] mb-1">2. Layer Handcrafted Accessories</h3>
            <p className="text-xs text-[#7A6F64] mb-4">Click to toggle up to 4 jewellery & clutch accents.</p>

            <div className="grid grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {accessories.map((acc) => {
                const selected = selectedAccIds.includes(acc.id);
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => toggleAccessory(acc.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-left transition ${
                      selected
                        ? 'border-[#C6A477] bg-[#171717] text-white'
                        : 'border-[#EAE3D8] text-[#171717] hover:border-[#C6A477]'
                    }`}
                  >
                    <img
                      src={acc.image}
                      alt={acc.name}
                      onError={(e) => handleImgError(e, acc.silhouetteType, acc.name)}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold line-clamp-1">{acc.name}</p>
                      <p className={`text-[10px] ${selected ? 'text-[#E5C89B]' : 'text-[#7A6F64]'}`}>
                        ₹{acc.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footwear & Salon Trial Notes */}
          <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest font-bold text-[#7A6F64] mb-1.5">
                3. Footwear Pairing
              </label>
              <select
                value={footwear}
                onChange={(e) => setFootwear(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAE3D8] text-xs bg-[#FAF8F4] text-[#171717]"
              >
                {FOOTWEAR_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest font-bold text-[#7A6F64] mb-1.5">
                4. Stylist Fitting Notes
              </label>
              <textarea
                rows={2}
                value={stylingNotes}
                onChange={(e) => setStylingNotes(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAE3D8] text-xs bg-[#FAF8F4] text-[#171717]"
                placeholder="Custom blouse neckline, dupatta pinning preference, or heel height..."
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
