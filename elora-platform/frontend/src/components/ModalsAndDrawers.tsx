import React, { useMemo, useState } from 'react';
import {
  AccessoryItem,
  BagEntry,
  DressItem,
  ModelProfile,
  OrderLineItem,
  ReferenceBooking,
  SiteConfig,
} from '../types';
import { generateCroquisSketchSvg, handleImgError } from '../utils/media';

/* ================================================================
   1. DRESS INSPECT MODAL
   ================================================================ */
export const DressInspectModal: React.FC<{
  dress: DressItem | null;
  isWishlisted: boolean;
  isCompared: boolean;
  onClose: () => void;
  onAddToBag: (dress: DressItem, size: string) => void;
  onToggleWishlist: (dressId: string) => void;
  onToggleCompare: (dressId: string) => void;
  onStyleInAtelier: (dressId: string) => void;
  onBookFitting: (dress: DressItem) => void;
  onOpenSizeGuide: () => void;
}> = ({
  dress,
  isWishlisted,
  isCompared,
  onClose,
  onAddToBag,
  onToggleWishlist,
  onToggleCompare,
  onStyleInAtelier,
  onBookFitting,
  onOpenSizeGuide,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [showSketch, setShowSketch] = useState(false);

  if (!dress) return null;

  const activeSize =
    selectedSize && dress.sizes.includes(selectedSize)
      ? selectedSize
      : dress.sizes[0] || 'Bespoke';
  const sketchSrc =
    dress.sketch ||
    generateCroquisSketchSvg(dress.silhouetteType, dress.name, dress.designer);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-[#EAE3D8] my-auto grid md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-5 relative bg-[#EAE3D8]/40 min-h-[340px]">
          <img
            src={showSketch ? sketchSrc : dress.image}
            alt={dress.name}
            onError={(e) => handleImgError(e, dress.silhouetteType, dress.name)}
            className="w-full h-full object-cover min-h-[360px]"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <button
              type="button"
              onClick={() => setShowSketch(false)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                !showSketch
                  ? 'bg-[#171717] text-white'
                  : 'bg-white/90 text-[#171717]'
              }`}
            >
              Runway Photo
            </button>
            <button
              type="button"
              onClick={() => setShowSketch(true)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                showSketch
                  ? 'bg-[#171717] text-white'
                  : 'bg-white/90 text-[#171717]'
              }`}
            >
              Croquis Sketch
            </button>
          </div>
          <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/75 text-[#E5C89B] text-[10px] uppercase tracking-widest font-semibold">
            {dress.sku}
          </span>
        </div>

        <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between max-h-[88vh] overflow-y-auto">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#9A7343] font-bold">
                  {dress.collection} • {dress.category}
                </p>
                <h3 className="font-serif text-2xl md:text-3xl mt-1">
                  {dress.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white transition flex items-center justify-center text-sm"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-4 mt-3 pb-4 border-b border-[#EAE3D8]">
              <span className="font-serif text-2xl font-semibold text-[#171717]">
                ₹{dress.price.toLocaleString('en-IN')}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[#EAE3D8] text-[#171717] font-semibold">
                ★ {dress.rating} ({dress.reviews} reviews)
              </span>
              <span className="text-xs text-[#6B655D]">By {dress.designer}</span>
            </div>

            <p className="text-sm text-[#4B463F] mt-4 leading-relaxed">
              {dress.description}
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mt-5 text-xs bg-white p-4 rounded-2xl border border-[#EAE3D8]">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                  Crafted By
                </span>
                <span className="font-medium text-[#171717]">
                  {dress.craftedBy}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                  Origin &amp; Craft Hours
                </span>
                <span className="font-medium text-[#171717]">
                  {dress.origin} • {dress.craftHours} hrs
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                  Material Specification
                </span>
                <span className="font-medium text-[#171717]">
                  {dress.material}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                  2026 Fashion Following
                </span>
                <span className="font-medium text-[#171717]">
                  {dress.trendFollower}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                  Archival Care
                </span>
                <span className="text-[#5C564E]">{dress.careSpec}</span>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-widest font-bold text-[#7A6F64]">
                  Select Size / Fit
                </span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="text-xs underline text-[#9A7343] hover:text-[#171717]"
                >
                  Measurement Chart
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {dress.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                      activeSize === sz
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#EAE3D8] hover:border-[#C6A477]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EAE3D8] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => onAddToBag(dress, activeSize)}
              className="col-span-2 py-3 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#C6A477] hover:text-[#171717] transition"
            >
              Add to Couture Bag
            </button>
            <button
              type="button"
              onClick={() => onStyleInAtelier(dress.id)}
              className="py-3 rounded-full border border-[#C6A477] text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477]/20 transition"
            >
              Style Look
            </button>
            <button
              type="button"
              onClick={() => onBookFitting(dress)}
              className="py-3 rounded-full border border-[#171717] text-xs font-semibold uppercase tracking-wider hover:bg-[#171717] hover:text-white transition"
            >
              Book Trial
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(dress.id)}
              className="col-span-1 sm:col-span-2 py-2 rounded-full border border-[#EAE3D8] bg-white text-xs font-medium hover:border-[#C6A477]"
            >
              {isWishlisted ? '♥ Saved in Wishlist' : '♡ Save to Wishlist'}
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(dress.id)}
              className="col-span-1 sm:col-span-2 py-2 rounded-full border border-[#EAE3D8] bg-white text-xs font-medium hover:border-[#C6A477]"
            >
              {isCompared ? '✓ Added to Compare' : '⇄ Compare Garment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   2. ACCESSORY INSPECT MODAL
   ================================================================ */
export const AccessoryInspectModal: React.FC<{
  accessory: AccessoryItem | null;
  onClose: () => void;
  onAddAccessoryToBag: (acc: AccessoryItem) => void;
}> = ({ accessory, onClose, onAddAccessoryToBag }) => {
  if (!accessory) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl border border-[#EAE3D8] grid sm:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:col-span-5 bg-[#EAE3D8]/40 min-h-[280px]">
          <img
            src={accessory.image}
            alt={accessory.name}
            onError={(e) =>
              handleImgError(e, accessory.silhouetteType, accessory.name)
            }
            className="w-full h-full object-cover"
          />
        </div>
        <div className="sm:col-span-7 p-6 md:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#9A7343]">
                  {accessory.sku} • {accessory.category}
                </span>
                <h3 className="font-serif text-2xl mt-1">{accessory.name}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <p className="font-serif text-xl font-semibold mt-2">
              ₹{accessory.price.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-[#6B655D] mt-1">
              Crafted By{' '}
              <strong className="text-[#171717]">{accessory.craftedBy}</strong> •{' '}
              {accessory.origin}
            </p>
            <p className="text-sm text-[#4B463F] mt-3 leading-relaxed">
              {accessory.description}
            </p>

            <div className="mt-4 bg-white p-3.5 rounded-2xl border border-[#EAE3D8] text-xs space-y-1.5">
              <div>
                <span className="font-bold text-[#9A7343]">Materials:</span>{' '}
                {accessory.material}
              </div>
              <div>
                <span className="font-bold text-[#9A7343]">
                  House / Designer:
                </span>{' '}
                {accessory.designer} ({accessory.color})
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddAccessoryToBag(accessory)}
            className="mt-5 w-full py-3 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#C6A477] hover:text-[#171717] transition"
          >
            Add Accessory to Couture Bag
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   3. MODEL COMP CARD MODAL
   ================================================================ */
export const ModelCompCardModal: React.FC<{
  model: ModelProfile | null;
  onClose: () => void;
  onBookModel: (model: ModelProfile) => void;
}> = ({ model, onClose, onBookModel }) => {
  if (!model) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#171717] text-[#F8F6F1] max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl border border-[#C6A477]/40 grid sm:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:col-span-5 relative min-h-[300px]">
          <img
            src={model.photo}
            alt={model.name}
            onError={(e) => handleImgError(e, 'gown', model.name)}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="sm:col-span-7 p-6 md:p-7">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A477] font-bold">
                ÉLORA Runway Comp Card
              </p>
              <h3 className="font-serif text-3xl mt-1">{model.name}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-white/20 hover:bg-white hover:text-[#171717] text-xs"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-[#C6A477] mt-1">
            {model.speciality} • {model.location} • {model.gender} ({model.age}{' '}
            yrs)
          </p>
          <p className="text-sm text-white/80 mt-4 leading-relaxed">
            {model.bio}
          </p>

          <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-white/15 text-xs">
            <div>
              <span className="block text-[10px] uppercase text-white/50">
                Height
              </span>
              <span className="font-semibold">{model.height}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-white/50">
                Measurements
              </span>
              <span className="font-semibold">{model.measurements}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-white/50">
                Shoe / Eyes
              </span>
              <span className="font-semibold">
                {model.shoeSize} / {model.eyeColor}
              </span>
            </div>
          </div>

          <div className="mt-5 p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs">
            <span className="block text-[10px] uppercase tracking-widest text-[#C6A477] font-bold">
              Runway Highlights &amp; Availability ({model.availability})
            </span>
            <ul className="mt-1.5 space-y-1 text-white/85 list-disc list-inside">
              {model.achievements.map((ach, i) => (
                <li key={i}>{ach}</li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookModel(model);
            }}
            className="mt-5 w-full py-3 rounded-full bg-[#C6A477] text-[#171717] text-xs font-bold uppercase tracking-widest hover:brightness-110 transition"
          >
            Book {model.name} for Runway / Campaign
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   3B. RUNWAY MODEL BOOKING MODAL
   ================================================================ */
export const ModelBookModal: React.FC<{
  open: boolean;
  models: ModelProfile[];
  collections: DressItem[];
  cities: string[];
  initialModel: ModelProfile | null;
  onClose: () => void;
  onSubmit: (payload: {
    model: ModelProfile;
    eventTitle: string;
    city: string;
    eventDate: string;
    durationDays: number;
    dressPaired: string;
    notes: string;
  }) => void;
}> = ({
  open,
  models,
  collections,
  cities,
  initialModel,
  onClose,
  onSubmit,
}) => {
  const [selectedModelId, setSelectedModelId] = useState(
    initialModel?.id || models[0]?.id || ''
  );
  const [eventTitle, setEventTitle] = useState(
    'Bridal Lookbook & Trunk Show Showcase'
  );
  const [city, setCity] = useState(cities[0] || 'Bengaluru Flagship');
  const [eventDate, setEventDate] = useState('2026-12-30');
  const [durationDays, setDurationDays] = useState(1);
  const [dressPaired, setDressPaired] = useState(
    collections[0]?.name || 'Kanchipuram 24K Temple Bridal Saree'
  );
  const [notes, setNotes] = useState('');

  React.useEffect(() => {
    if (initialModel) {
      setSelectedModelId(initialModel.id);
    }
  }, [initialModel]);

  if (!open) return null;

  const activeModel =
    models.find((m) => m.id === selectedModelId) || initialModel || models[0];
  if (!activeModel) return null;

  const estimatedFee = 85000 * durationDays;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({
            model: activeModel,
            eventTitle,
            city,
            eventDate,
            durationDays,
            dressPaired,
            notes,
          });
        }}
        className="bg-[#FAF8F4] text-[#171717] max-w-xl w-full rounded-3xl p-6 md:p-8 shadow-2xl border border-[#EAE3D8] space-y-4 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EAE3D8]">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7343] font-bold">
              Agency Talent Booking
            </span>
            <h3 className="font-serif text-2xl mt-0.5">
              Book Runway &amp; Editorial Model
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
          >
            ✕
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
              Select Model
            </label>
            <select
              value={activeModel.id}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D8] bg-white"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.height} · {m.location})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
              City / Indian Showroom
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D8] bg-white"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
              Campaign / Event Title
            </label>
            <input
              type="text"
              required
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D8] bg-white"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
              Event Date
            </label>
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D8] bg-white"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
              Duration (Days)
            </label>
            <select
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D8] bg-white"
            >
              {[1, 2, 3, 5].map((d) => (
                <option key={d} value={d}>
                  {d} Day{d > 1 ? 's' : ''} (₹{(d * 85000).toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
              Pair with Couture Garment
            </label>
            <select
              value={dressPaired}
              onChange={(e) => setDressPaired(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D8] bg-white"
            >
              {collections.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.sku} — {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Hair, makeup, lighting mood, call time notes..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D8] bg-white text-xs"
        />

        <div className="flex items-center justify-between pt-2 border-t border-[#EAE3D8]">
          <div>
            <span className="text-[10px] uppercase text-[#7A6F64] block">
              Estimated Talent Fee
            </span>
            <span className="font-serif text-xl font-semibold">
              ₹{estimatedFee.toLocaleString('en-IN')}
            </span>
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#C6A477] hover:text-[#171717] transition"
          >
            Confirm Model Hold &amp; Issue ELR-2026 ID
          </button>
        </div>
      </form>
    </div>
  );
};

/* ================================================================
   4. SIDE-BY-SIDE DRESS COMPARATOR MODAL (Up to 3 Garments)
   ================================================================ */
export const ComparatorModal: React.FC<{
  open: boolean;
  dresses: DressItem[];
  onClose: () => void;
  onRemoveDress: (id: string) => void;
  onInspectDress: (id: string) => void;
}> = ({ open, dresses, onClose, onRemoveDress, onInspectDress }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] w-full max-w-5xl rounded-3xl p-6 md:p-8 shadow-2xl border border-[#EAE3D8] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EAE3D8]">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7343] font-bold">
              2026 Couture Comparison Matrix
            </span>
            <h3 className="font-serif text-2xl md:text-3xl">
              Side-by-Side Garment Inspector ({dresses.length}/3)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-sm"
          >
            ✕
          </button>
        </div>

        {dresses.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6B655D]">
            Select up to 3 garments from the Collections catalog using the
            &ldquo;⇄ Compare&rdquo; button.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5 mt-6">
            {dresses.map((d) => (
              <div
                key={d.id}
                className="bg-white rounded-2xl p-4 border border-[#EAE3D8] flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 rounded-xl overflow-hidden mb-3">
                    <img
                      src={d.image}
                      alt={d.name}
                      onError={(e) =>
                        handleImgError(e, d.silhouetteType, d.name)
                      }
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveDress(d.id)}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-black/75 text-white text-[10px]"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                    {d.sku} • {d.origin}
                  </p>
                  <h4 className="font-serif text-lg mt-0.5 leading-snug">
                    {d.name}
                  </h4>
                  <p className="font-semibold text-base mt-1">
                    ₹{d.price.toLocaleString('en-IN')}
                  </p>

                  <dl className="mt-3 pt-3 border-t border-[#EAE3D8] space-y-2 text-xs">
                    <div>
                      <dt className="text-[10px] uppercase text-[#7A6F64]">
                        Designer / Guild
                      </dt>
                      <dd className="font-medium">{d.craftedBy}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-[#7A6F64]">
                        Material
                      </dt>
                      <dd>{d.material}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-[#7A6F64]">
                        Craft Hours &amp; Rating
                      </dt>
                      <dd>
                        {d.craftHours} hrs • ★ {d.rating}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-[#7A6F64]">
                        Fashion Follower
                      </dt>
                      <dd>{d.trendFollower}</dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectDress(d.id);
                  }}
                  className="mt-4 w-full py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
                >
                  Open Full Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ================================================================
   5. GUIDE POPUP MODAL (Virtual Atelier & 2026 Radar with Cancel)
   ================================================================ */
export const GuidePopupModal: React.FC<{
  mode: 'atelier' | 'radar' | null;
  cfg: SiteConfig;
  onClose: () => void;
}> = ({ mode, cfg, onClose }) => {
  if (!mode) return null;

  const isAtelier = mode === 'atelier';
  const title = isAtelier ? cfg.atelierGuideTitle : cfg.radarGuideTitle;
  const intro = isAtelier ? cfg.atelierGuideIntro : cfg.radarGuideIntro;
  const steps = isAtelier ? cfg.atelierGuideSteps : cfg.radarGuideSteps;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] max-w-lg w-full rounded-3xl p-6 md:p-8 shadow-2xl border border-[#C6A477]/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
              {isAtelier
                ? 'Interactive Stylist Guide'
                : 'Trend Intelligence Briefing'}
            </span>
            <h3 className="font-serif text-2xl mt-1">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
            aria-label="Cancel"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-[#4B463F] mt-4 leading-relaxed">{intro}</p>

        <div className="mt-5 space-y-2.5 bg-white p-4 rounded-2xl border border-[#EAE3D8]">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-3 text-xs">
              <span className="w-6 h-6 rounded-full bg-[#C6A477]/20 text-[#9A7343] font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <p className="text-[#171717] pt-0.5 leading-relaxed">{step}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-[#EAE3D8] text-xs font-semibold uppercase tracking-wider text-[#6B655D] hover:border-[#171717] hover:text-[#171717]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
          >
            Got It &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   6. REFERENCE ID TRACKER MODAL
   ================================================================ */
export const RefTrackerModal: React.FC<{
  open: boolean;
  references: ReferenceBooking[];
  onClose: () => void;
}> = ({ open, references, onClose }) => {
  const [query, setQuery] = useState(references[0]?.refNo || 'ELR-2026-8419');

  if (!open) return null;

  const found = references.find(
    (r) => r.refNo.trim().toLowerCase() === query.trim().toLowerCase()
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] max-w-lg w-full rounded-3xl p-6 md:p-8 shadow-2xl border border-[#EAE3D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7343] font-bold">
              Couture Order &amp; Fitting Status
            </span>
            <h3 className="font-serif text-2xl">Track Reference ID</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter ELR-2026-XXXX"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#EAE3D8] bg-white text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {references.slice(0, 4).map((r) => (
            <button
              key={r.refNo}
              type="button"
              onClick={() => setQuery(r.refNo)}
              className="text-[11px] px-3 py-1 rounded-full bg-[#EAE3D8]/70 hover:bg-[#C6A477] hover:text-white transition"
            >
              {r.refNo}
            </button>
          ))}
        </div>

        {found ? (
          <div className="mt-5 p-5 rounded-2xl bg-white border border-[#EAE3D8] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg font-semibold">
                {found.refNo}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#C6A477]/20 text-[#9A7343] font-bold uppercase text-[10px]">
                {found.status}
              </span>
            </div>
            <p className="text-[#4B463F]">
              <strong>Category:</strong> {found.category}
            </p>
            <p className="text-[#4B463F]">
              <strong>Client:</strong> {found.name} ({found.email})
            </p>
            <p className="text-[#4B463F]">
              <strong>Subject:</strong> {found.subject}
            </p>
            <p className="text-[#4B463F]">
              <strong>Details:</strong> {found.details}
            </p>
            <p className="text-[10px] text-[#7A6F64]">Logged: {found.createdAt}</p>
          </div>
        ) : (
          <div className="mt-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            No live record matched <strong>{query || '—'}</strong>. Try one of
            the saved pills above or submit a reservation first.
          </div>
        )}
      </div>
    </div>
  );
};

/* ================================================================
   7. SIZE GUIDE MODAL
   ================================================================ */
export const SizeGuideModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] max-w-2xl w-full rounded-3xl p-6 md:p-8 shadow-2xl border border-[#EAE3D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-2xl">
            ÉLORA Bespoke Measurement Guide (Inches)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
          >
            ✕
          </button>
        </div>
        <div className="overflow-x-auto bg-white rounded-2xl border border-[#EAE3D8]">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#171717] text-white uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Size</th>
                <th className="p-3">Bust</th>
                <th className="p-3">Waist</th>
                <th className="p-3">Hip</th>
                <th className="p-3">Recommended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3D8]">
              <tr>
                <td className="p-3 font-bold">XS (UK 6)</td>
                <td className="p-3">32&quot;</td>
                <td className="p-3">25&quot;</td>
                <td className="p-3">35&quot;</td>
                <td className="p-3">Petite Silhouette</td>
              </tr>
              <tr>
                <td className="p-3 font-bold">S (UK 8-10)</td>
                <td className="p-3">34&quot;</td>
                <td className="p-3">27&quot;</td>
                <td className="p-3">37&quot;</td>
                <td className="p-3">Standard Fitted</td>
              </tr>
              <tr>
                <td className="p-3 font-bold">M (UK 12)</td>
                <td className="p-3">36&quot;</td>
                <td className="p-3">29&quot;</td>
                <td className="p-3">39&quot;</td>
                <td className="p-3">Classic Atelier</td>
              </tr>
              <tr>
                <td className="p-3 font-bold">L (UK 14-16)</td>
                <td className="p-3">39&quot;</td>
                <td className="p-3">32&quot;</td>
                <td className="p-3">42&quot;</td>
                <td className="p-3">Full Drape</td>
              </tr>
              <tr>
                <td className="p-3 font-bold">Bespoke</td>
                <td className="p-3" colSpan={4}>
                  Drafted individually from your Sanctuary Measurement Profile
                  across Bengaluru, Chennai, Mumbai &amp; New Delhi salons.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   8. GLOBAL SEARCH OVERLAY
   ================================================================ */
export const SearchModal: React.FC<{
  open: boolean;
  collections: DressItem[];
  accessories: AccessoryItem[];
  onClose: () => void;
  onInspectDress: (id: string) => void;
  onInspectAccessory: (id: string) => void;
}> = ({
  open,
  collections,
  accessories,
  onClose,
  onInspectDress,
  onInspectAccessory,
}) => {
  const [term, setTerm] = useState('');

  const results = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) {
      return {
        dresses: collections.slice(0, 6),
        accs: accessories.slice(0, 4),
      };
    }
    return {
      dresses: collections
        .filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.material.toLowerCase().includes(q) ||
            d.designer.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q)
        )
        .slice(0, 8),
      accs: accessories
        .filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.material.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q) ||
            a.designer.toLowerCase().includes(q)
        )
        .slice(0, 6),
    };
  }, [term, collections, accessories]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-4 pt-16 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F4] text-[#171717] max-w-3xl w-full rounded-3xl p-6 shadow-2xl border border-[#EAE3D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#EAE3D8]">
          <input
            type="text"
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search Kanchipuram zari sarees, lehengas, polki chokers, designers..."
            className="flex-1 bg-white px-4 py-3 rounded-2xl border border-[#EAE3D8] text-sm outline-none focus:border-[#C6A477]"
          />
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-sm"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-5 max-h-[62vh] overflow-y-auto">
          <div>
            <h4 className="text-[11px] uppercase tracking-widest font-bold text-[#9A7343] mb-3">
              Dresses &amp; Sarees ({results.dresses.length})
            </h4>
            <div className="space-y-2.5">
              {results.dresses.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectDress(d.id);
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#EAE3D8] hover:border-[#C6A477] text-left transition"
                >
                  <img
                    src={d.image}
                    alt={d.name}
                    onError={(e) =>
                      handleImgError(e, d.silhouetteType, d.name)
                    }
                    className="w-12 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{d.name}</p>
                    <p className="text-[10px] text-[#7A6F64] truncate">
                      {d.designer}
                    </p>
                    <p className="text-xs font-bold text-[#9A7343] mt-0.5">
                      ₹{d.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-widest font-bold text-[#9A7343] mb-3">
              Accessories ({results.accs.length})
            </h4>
            <div className="space-y-2.5">
              {results.accs.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectAccessory(a.id);
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#EAE3D8] hover:border-[#C6A477] text-left transition"
                >
                  <img
                    src={a.image}
                    alt={a.name}
                    onError={(e) =>
                      handleImgError(e, a.silhouetteType, a.name)
                    }
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{a.name}</p>
                    <p className="text-[10px] text-[#7A6F64] truncate">
                      {a.designer}
                    </p>
                    <p className="text-xs font-bold text-[#9A7343] mt-0.5">
                      ₹{a.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   9. WISHLIST SLIDE-OVER DRAWER
   ================================================================ */
export const WishlistDrawer: React.FC<{
  open: boolean;
  items: DressItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onInspect: (id: string) => void;
}> = ({ open, items, onClose, onRemove, onInspect }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F4] text-[#171717] h-full p-6 flex flex-col justify-between shadow-2xl border-l border-[#EAE3D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D8]">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#9A7343] font-bold">
                Curated Favorites
              </span>
              <h3 className="font-serif text-2xl">
                Couture Wishlist ({items.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
            >
              ✕
            </button>
          </div>

          <div className="mt-4 space-y-3 overflow-y-auto max-h-[75vh]">
            {items.length === 0 ? (
              <p className="text-sm text-[#6B655D] py-10 text-center">
                No pieces saved yet. Tap ♡ on any creation to archive it here.
              </p>
            ) : (
              items.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#EAE3D8]"
                >
                  <img
                    src={d.image}
                    alt={d.name}
                    onError={(e) =>
                      handleImgError(e, d.silhouetteType, d.name)
                    }
                    className="w-14 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{d.name}</p>
                    <p className="text-[11px] text-[#9A7343] font-semibold">
                      ₹{d.price.toLocaleString('en-IN')}
                    </p>
                    <div className="flex gap-2 mt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspect(d.id);
                        }}
                        className="text-[10px] px-2.5 py-1 rounded-full bg-[#171717] text-white"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(d.id)}
                        className="text-[10px] px-2.5 py-1 rounded-full border border-[#EAE3D8] text-[#6B655D]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   10. COUTURE BAG DRAWER & CHECKOUT
   ================================================================ */
export const BagDrawer: React.FC<{
  open: boolean;
  bag: BagEntry[];
  collections: DressItem[];
  accessories: AccessoryItem[];
  defaultCity: string;
  cities: string[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onCheckout: (
    city: string,
    notes: string,
    paymentMethod: string,
    total: number,
    summary: string,
    lineItems: OrderLineItem[]
  ) => void;
}> = ({
  open,
  bag,
  collections,
  accessories,
  defaultCity,
  cities,
  onClose,
  onUpdateQty,
  onCheckout,
}) => {
  const [city, setCity] = useState(
    defaultCity || cities[0] || 'Bengaluru Flagship'
  );
  const [paymentMethod, setPaymentMethod] = useState(
    'Showroom Trial & Bespoke Deposit'
  );
  const [notes, setNotes] = useState('');

  const resolvedBag = useMemo(() => {
    return bag
      .map((entry, idx) => {
        const item =
          entry.kind === 'dress'
            ? collections.find((d) => d.id === entry.id)
            : accessories.find((a) => a.id === entry.id);
        return item ? { entry, item, idx } : null;
      })
      .filter(Boolean) as {
      entry: BagEntry;
      item: DressItem | AccessoryItem;
      idx: number;
    }[];
  }, [bag, collections, accessories]);

  if (!open) return null;

  const subtotal = resolvedBag.reduce(
    (sum, r) => sum + r.item.price * r.entry.qty,
    0
  );

  const lineItems: OrderLineItem[] = resolvedBag.map(({ entry, item }) => ({
    id: item.id,
    kind: entry.kind,
    sku: item.sku,
    name: item.name,
    size: entry.size,
    qty: entry.qty,
    price: item.price,
    image: item.image,
  }));

  const summaryText = resolvedBag
    .map((r) => `${r.item.name} (${r.entry.size} x${r.entry.qty})`)
    .join('; ');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F4] text-[#171717] h-full p-6 flex flex-col justify-between shadow-2xl border-l border-[#EAE3D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D8]">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#9A7343] font-bold">
                Private Atelier Acquisition
              </span>
              <h3 className="font-serif text-2xl">
                Couture Bag ({bag.reduce((s, i) => s + i.qty, 0)})
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#EAE3D8] hover:bg-[#171717] hover:text-white text-xs"
            >
              ✕
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {resolvedBag.length === 0 ? (
              <p className="text-sm text-[#6B655D] py-10 text-center">
                Your couture bag is empty. Add sarees, lehengas, or handcrafted
                accessories to generate an ELR-2026 reservation.
              </p>
            ) : (
              resolvedBag.map(({ entry, item, idx }) => (
                <div
                  key={`${entry.id}-${entry.size}-${idx}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#EAE3D8]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) =>
                      handleImgError(e, item.silhouetteType, item.name)
                    }
                    className="w-14 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{item.name}</p>
                    <p className="text-[10px] text-[#7A6F64]">
                      Size: {entry.size}
                    </p>
                    <p className="text-xs font-bold text-[#9A7343] mt-0.5">
                      ₹{(item.price * entry.qty).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(idx, -1)}
                      className="w-6 h-6 rounded-full border border-[#EAE3D8] text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold w-4 text-center">
                      {entry.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(idx, 1)}
                      className="w-6 h-6 rounded-full border border-[#EAE3D8] text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {resolvedBag.length > 0 && (
          <div className="pt-4 border-t border-[#EAE3D8] space-y-3">
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-[#7A6F64] mb-1">
                Showroom / Delivery Hub
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D8] bg-white text-xs"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-[#7A6F64] mb-1">
                Settlement / Deposit Mode
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D8] bg-white text-xs"
              >
                <option value="Showroom Trial & Bespoke Deposit">
                  Showroom Trial &amp; Bespoke Deposit
                </option>
                <option value="UPI / Instant RTGS Settlement">
                  UPI / Instant RTGS Settlement
                </option>
                <option value="Corporate / Wedding Card Invoice">
                  Corporate / Wedding Card Invoice
                </option>
              </select>
            </div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional monogram or ceremony date..."
              className="w-full px-3 py-2 rounded-xl border border-[#EAE3D8] bg-white text-xs"
            />
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-xs uppercase tracking-wider text-[#6B655D]">
                Subtotal
              </span>
              <span className="font-serif text-2xl font-semibold">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onCheckout(city, notes, paymentMethod, subtotal, summaryText, lineItems)
              }
              className="w-full py-3.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#C6A477] hover:text-[#171717] transition"
            >
              Confirm Order &amp; Issue ELR-2026 ID
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ================================================================
   11. FLOATING WHATSAPP CONCIERGE BUTTON
   ================================================================ */
export const WhatsAppConciergeButton: React.FC<{ brandName: string }> = ({
  brandName,
}) => {
  const message = encodeURIComponent(
    `Namaste ${brandName} Concierge — I would like to book a private couture consultation at your Indian showroom.`
  );
  return (
    <a
      href={`https://wa.me/918041289200?text=${message}`}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#171717] text-[#F8F6F1] border border-[#C6A477] shadow-2xl hover:bg-[#C6A477] hover:text-[#171717] transition text-xs font-semibold tracking-wider"
      title="Chat on WhatsApp Concierge"
    >
      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
      WhatsApp Concierge
    </a>
  );
};
