import React, { useState } from 'react';
import { Undo2 } from 'lucide-react';
import { checkBackendHealth, resolveBackendTarget } from '../services/cloudSync';
import type {
  AccessoryItem,
  DesignerProfile,
  DressItem,
  EloraDatabase,
  LookbookItem,
  ModelProfile,
  PageView,
  SilhouetteType
} from '../types';
import { compressImageFile, FALLBACK_WATERFALL, generateCroquisSketchSvg, handleImgError } from '../utils/media';

interface AdminCmsProps {
  db: EloraDatabase;
  undoCount: number;
  cloudStatus: 'live' | 'syncing' | 'error' | 'local';
  onUpdateDb: (label: string, updater: (prev: EloraDatabase) => EloraDatabase) => void;
  onUndo: () => void;
  onFactoryReset: () => void;
  onSyncPull: () => void;
  onSyncPush: () => void;
  onNavigate: (view: PageView) => void;
  onLogout: () => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

type AdminTab =
  | 'brand'
  | 'pages'
  | 'maison'
  | 'collections'
  | 'accessories'
  | 'models'
  | 'designers'
  | 'gallery'
  | 'users'
  | 'references'
  | 'cloud';

export const AdminCms: React.FC<AdminCmsProps> = ({
  db,
  undoCount,
  cloudStatus,
  onUpdateDb,
  onUndo,
  onFactoryReset,
  onSyncPull,
  onSyncPush,
  onNavigate,
  onLogout,
  onToast
}) => {
  const [tab, setTab] = useState<AdminTab>('brand');
  const [editingOutfitId, setEditingOutfitId] = useState<string | null>(null);
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [editingModelId, setEditingModelId] = useState<string | null>(null);
  const [editingDesignerId, setEditingDesignerId] = useState<string | null>(null);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);

  // Add Dress state
  const [newDressName, setNewDressName] = useState('');
  const [newDressSil, setNewDressSil] = useState<SilhouetteType>('saree');
  const [newDressCat, setNewDressCat] = useState('Bridal Sarees');
  const [newDressOrigin, setNewDressOrigin] = useState('Bengaluru, India');
  const [newDressCrafted, setNewDressCrafted] = useState('');
  const [newDressMat, setNewDressMat] = useState('');
  const [newDressDes, setNewDressDes] = useState('Devika Menon');
  const [newDressPrice, setNewDressPrice] = useState('75000');
  const [newDressImg, setNewDressImg] = useState('');
  const [newDressDesc, setNewDressDesc] = useState('');

  // Add Accessory state
  const [newAccName, setNewAccName] = useState('');
  const [newAccCat, setNewAccCat] = useState('Handcrafted Jewellery');
  const [newAccCrafted, setNewAccCrafted] = useState('');
  const [newAccMat, setNewAccMat] = useState('');
  const [newAccPrice, setNewAccPrice] = useState('24000');
  const [newAccImg, setNewAccImg] = useState('');

  // Add Model state
  const [newModName, setNewModName] = useState('');
  const [newModGender, setNewModGender] = useState<'Female' | 'Male'>('Female');
  const [newModHeight, setNewModHeight] = useState("5'9\"");
  const [newModLoc, setNewModLoc] = useState('Bengaluru, India');
  const [newModSpec, setNewModSpec] = useState('Bridal & Couture');
  const [newModPhoto, setNewModPhoto] = useState('');

  // Add Designer state
  const [newDesName, setNewDesName] = useState('');
  const [newDesTitle, setNewDesTitle] = useState('');
  const [newDesAtelier, setNewDesAtelier] = useState('');
  const [newDesPhoto, setNewDesPhoto] = useState('');

  // Add Gallery state
  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalCat, setNewGalCat] = useState('Editorial');
  const [newGalCap, setNewGalCap] = useState('');
  const [newGalImg, setNewGalImg] = useState('');

  const cfg = db.siteConfig;
  const totalVal =
    db.collections.reduce((s, c) => s + Number(c.price || 0), 0) +
    db.accessories.reduce((s, a) => s + Number(a.price || 0), 0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file);
    setter(dataUrl);
    onToast('Photo uploaded & optimized for DynamoDB!');
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('JSON backup downloaded.');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-12 py-8 space-y-8">
      <div className="aurora-bg text-white rounded-[2.2rem] p-6 sm:p-9 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-5 shadow-2xl border border-champagne/40">
        <div>
          <span className="text-[10px] tracking-[0.28em] uppercase text-champagne">
            {cfg.brandName} ({cfg.domain}) · ADMIN-ONLY CMS
          </span>
          <h1 className="font-playfair text-3xl sm:text-4xl mt-1">{cfg.adminPageTitle}</h1>
          <p className="text-xs text-white/80 mt-1">{cfg.adminPageSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onUndo}
            className="px-4 py-2.5 rounded-full bg-amber-400 text-obsidian font-bold text-xs uppercase flex items-center gap-1.5"
          >
            <Undo2 className="w-4 h-4" />
            <span>Undo ({undoCount})</span>
          </button>
          <button
            type="button"
            onClick={exportBackup}
            className="px-4 py-2.5 rounded-full liquid-glass-dark text-xs uppercase"
          >
            Export Backup
          </button>
          <button
            type="button"
            onClick={onFactoryReset}
            className="px-4 py-2.5 rounded-full bg-red-500/25 border border-red-400/50 text-red-200 text-xs uppercase"
          >
            Factory Reset
          </button>
          <button type="button" onClick={() => onNavigate('home')} className="px-4 py-2.5 rounded-full liquid-glass-dark text-xs uppercase">
            View Store
          </button>
          <button type="button" onClick={onLogout} className="px-4 py-2.5 rounded-full bg-champagne text-obsidian font-bold text-xs uppercase">
            Lock & Exit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        <div className="liquid-glass p-4 rounded-2xl">
          <p className="text-[10px] uppercase text-champagneDark">Dresses</p>
          <p className="font-playfair text-2xl">{db.collections.length}</p>
        </div>
        <div className="liquid-glass p-4 rounded-2xl">
          <p className="text-[10px] uppercase text-champagneDark">Accessories</p>
          <p className="font-playfair text-2xl">{db.accessories.length}</p>
        </div>
        <div className="liquid-glass p-4 rounded-2xl">
          <p className="text-[10px] uppercase text-champagneDark">Models</p>
          <p className="font-playfair text-2xl">{db.models.length}</p>
        </div>
        <div className="liquid-glass p-4 rounded-2xl">
          <p className="text-[10px] uppercase text-champagneDark">Designers</p>
          <p className="font-playfair text-2xl">{db.designers.length}</p>
        </div>
        <div className="liquid-glass p-4 rounded-2xl">
          <p className="text-[10px] uppercase text-champagneDark">Lookbook</p>
          <p className="font-playfair text-2xl">{db.lookbookGallery.length}</p>
        </div>
        <div className="liquid-glass p-4 rounded-2xl">
          <p className="text-[10px] uppercase text-champagneDark">Archive Value</p>
          <p className="font-playfair text-xl">₹{(totalVal / 100000).toFixed(1)}L</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['brand', '1. Brand, Colors, Fonts & Animations'],
            ['pages', '2. Login, User, Atelier & Radar Text'],
            ['maison', '3. Indian Showrooms & 2026 Radar'],
            ['collections', `4. Dresses (${db.collections.length})`],
            ['accessories', `5. Accessories (${db.accessories.length})`],
            ['models', `6. Models (${db.models.length})`],
            ['designers', `7. Designers (${db.designers.length})`],
            ['gallery', `8. Lookbook (${db.lookbookGallery.length})`],
            ['users', `9. Users & Apps (${db.users.length})`],
            ['references', `10. Ref IDs & History (${db.references.length})`],
            ['cloud', '11. AWS DynamoDB Sync']
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 rounded-full text-[11px] uppercase transition ${
              tab === id ? 'bg-obsidian text-champagne font-bold shadow-lg' : 'liquid-pill hover:bg-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'brand' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            onUpdateDb('Updated Brand, Colors, Fonts & Animations', (prev) => ({
              ...prev,
              siteConfig: {
                ...prev.siteConfig,
                brandName: String(fd.get('brandName') || prev.siteConfig.brandName),
                domain: String(fd.get('domain') || prev.siteConfig.domain),
                brandSubline: String(fd.get('brandSubline') || prev.siteConfig.brandSubline),
                heroTitle: String(fd.get('heroTitle') || prev.siteConfig.heroTitle),
                tagline: String(fd.get('tagline') || prev.siteConfig.tagline),
                heroSubtitle: String(fd.get('heroSubtitle') || prev.siteConfig.heroSubtitle),
                headingFont: String(fd.get('headingFont') || prev.siteConfig.headingFont),
                bodyFont: String(fd.get('bodyFont') || prev.siteConfig.bodyFont),
                baseFontSize: Number(fd.get('baseFontSize') || 14),
                animationMode: String(fd.get('animationMode') || 'standard') as 'standard' | 'slow' | 'fast' | 'paused',
                waterfallOpacity: Number(fd.get('waterfallOpacity') || 95),
                accentGold: String(fd.get('accentGold') || prev.siteConfig.accentGold),
                bgSilk: String(fd.get('bgSilk') || prev.siteConfig.bgSilk),
                bgMist: String(fd.get('bgMist') || prev.siteConfig.bgMist),
                bgObsidian: String(fd.get('bgObsidian') || prev.siteConfig.bgObsidian),
                heroImage: String(fd.get('heroImage') || prev.siteConfig.heroImage)
              }
            }));
            onToast('Brand, typography, colors & animations saved!');
          }}
          className="liquid-glass p-6 sm:p-10 rounded-[2.2rem] grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs"
        >
          <div className="space-y-3 bg-white/85 p-6 rounded-3xl">
            <h4 className="font-playfair text-2xl">Brand Identity & Hero</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block uppercase mb-1">Website Name</label>
                <input name="brandName" defaultValue={cfg.brandName} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border font-bold" />
              </div>
              <div>
                <label className="block uppercase mb-1">Domain</label>
                <input name="domain" defaultValue={cfg.domain} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
              </div>
            </div>
            <div>
              <label className="block uppercase mb-1">Subline</label>
              <input name="brandSubline" defaultValue={cfg.brandSubline} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            </div>
            <div>
              <label className="block uppercase mb-1">Hero Title</label>
              <input name="heroTitle" defaultValue={cfg.heroTitle} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            </div>
            <div>
              <label className="block uppercase mb-1">Tagline</label>
              <input name="tagline" defaultValue={cfg.tagline} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            </div>
            <div>
              <label className="block uppercase mb-1">Hero Subtitle</label>
              <textarea name="heroSubtitle" rows={3} defaultValue={cfg.heroSubtitle} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            </div>
          </div>

          <div className="space-y-4 bg-white/85 p-6 rounded-3xl">
            <h4 className="font-playfair text-2xl">Colors, Fonts & Animations</h4>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block uppercase mb-1">Heading Font</label>
                <select name="headingFont" defaultValue={cfg.headingFont} className="w-full px-3 py-2 rounded-xl bg-silk border">
                  <option>Playfair Display</option>
                  <option>Cormorant Garamond</option>
                  <option>Bodoni Moda</option>
                  <option>Cinzel</option>
                </select>
              </div>
              <div>
                <label className="block uppercase mb-1">Body Font</label>
                <select name="bodyFont" defaultValue={cfg.bodyFont} className="w-full px-3 py-2 rounded-xl bg-silk border">
                  <option>Poppins</option>
                  <option>Plus Jakarta Sans</option>
                  <option>Montserrat</option>
                </select>
              </div>
              <div>
                <label className="block uppercase mb-1">Text Size (px)</label>
                <input name="baseFontSize" type="number" min={12} max={18} defaultValue={cfg.baseFontSize} className="w-full px-3 py-2 rounded-xl bg-silk border" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block uppercase mb-1">Animation Mode</label>
                <select name="animationMode" defaultValue={cfg.animationMode} className="w-full px-3 py-2 rounded-xl bg-silk border">
                  <option value="standard">Standard Couture</option>
                  <option value="slow">Slow Luxury</option>
                  <option value="fast">Dynamic Runway</option>
                  <option value="paused">Reduced Motion</option>
                </select>
              </div>
              <div>
                <label className="block uppercase mb-1">Login Waterfall %</label>
                <input name="waterfallOpacity" type="number" min={25} max={100} defaultValue={cfg.waterfallOpacity} className="w-full px-3 py-2 rounded-xl bg-silk border" />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="block uppercase mb-1">Gold</label>
                <input name="accentGold" type="color" defaultValue={cfg.accentGold} className="w-full h-10 rounded-xl" />
              </div>
              <div>
                <label className="block uppercase mb-1">Silk Bg</label>
                <input name="bgSilk" type="color" defaultValue={cfg.bgSilk} className="w-full h-10 rounded-xl" />
              </div>
              <div>
                <label className="block uppercase mb-1">Mist</label>
                <input name="bgMist" type="color" defaultValue={cfg.bgMist} className="w-full h-10 rounded-xl" />
              </div>
              <div>
                <label className="block uppercase mb-1">Obsidian</label>
                <input name="bgObsidian" type="color" defaultValue={cfg.bgObsidian} className="w-full h-10 rounded-xl" />
              </div>
            </div>
            <div>
              <label className="block uppercase mb-1">Hero Banner URL</label>
              <input name="heroImage" defaultValue={cfg.heroImage} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            </div>
            <button type="submit" className="w-full py-3.5 rounded-full bg-obsidian text-champagne font-bold uppercase tracking-widest">
              Save & Publish Changes
            </button>
          </div>
        </form>
      )}

      {tab === 'pages' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            onUpdateDb('Edited Login, User, Atelier, Radar & Zari Copy', (prev) => ({
              ...prev,
              siteConfig: {
                ...prev.siteConfig,
                authLoginSubtitle: String(fd.get('authLoginSubtitle') || ''),
                userPageTitle: String(fd.get('userPageTitle') || ''),
                userPageWelcome: String(fd.get('userPageWelcome') || ''),
                atelierGuideTitle: String(fd.get('atelierGuideTitle') || ''),
                atelierGuideIntro: String(fd.get('atelierGuideIntro') || ''),
                radarGuideTitle: String(fd.get('radarGuideTitle') || ''),
                radarGuideIntro: String(fd.get('radarGuideIntro') || ''),
                zariHeading: String(fd.get('zariHeading') || ''),
                zariExplanation: String(fd.get('zariExplanation') || ''),
                email: String(fd.get('email') || ''),
                address: String(fd.get('address') || '')
              }
            }));
            onToast('All page texts updated!');
          }}
          className="liquid-glass p-6 sm:p-10 rounded-[2.2rem] grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs"
        >
          <div className="space-y-3 bg-white/85 p-6 rounded-3xl">
            <h4 className="font-playfair text-2xl">Login, User & Guide Popups</h4>
            <input name="authLoginSubtitle" defaultValue={cfg.authLoginSubtitle} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" placeholder="Login Subtitle" />
            <input name="userPageTitle" defaultValue={cfg.userPageTitle} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" placeholder="User Page Title" />
            <textarea name="userPageWelcome" rows={2} defaultValue={cfg.userPageWelcome} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <input name="atelierGuideTitle" defaultValue={cfg.atelierGuideTitle} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <textarea name="atelierGuideIntro" rows={2} defaultValue={cfg.atelierGuideIntro} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <input name="radarGuideTitle" defaultValue={cfg.radarGuideTitle} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <textarea name="radarGuideIntro" rows={2} defaultValue={cfg.radarGuideIntro} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
          </div>
          <div className="space-y-3 bg-white/85 p-6 rounded-3xl">
            <h4 className="font-playfair text-2xl">Zari Guide & Concierge</h4>
            <input name="zariHeading" defaultValue={cfg.zariHeading} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <textarea name="zariExplanation" rows={4} defaultValue={cfg.zariExplanation} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <input name="email" defaultValue={cfg.email} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <input name="address" defaultValue={cfg.address} className="w-full px-3.5 py-2.5 rounded-xl bg-silk border" />
            <button type="submit" className="w-full py-3.5 rounded-full bg-obsidian text-champagne font-bold uppercase tracking-widest">
              Save All Texts
            </button>
          </div>
        </form>
      )}

      {tab === 'maison' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="liquid-glass p-6 rounded-3xl space-y-3">
            <h3 className="font-playfair text-2xl">Indian Showrooms ({db.indianShowrooms.length})</h3>
            {db.indianShowrooms.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-white/90 space-y-1">
                <p className="font-playfair text-lg">{s.city} ({s.state})</p>
                <p className="text-obsidian/70">{s.address}</p>
                <p className="text-champagneDark font-semibold">{s.phone}</p>
              </div>
            ))}
          </div>
          <div className="liquid-glass p-6 rounded-3xl space-y-3">
            <h3 className="font-playfair text-2xl">2026 Radar Cards ({db.trends.length})</h3>
            {db.trends.map((t) => (
              <div key={t.id} className="p-4 rounded-2xl bg-white/90 space-y-1">
                <span className="text-[10px] font-bold uppercase text-champagneDark">{t.city} · {t.momentum}%</span>
                <p className="font-playfair text-base">{t.title}</p>
                <p className="text-obsidian/70">{t.fabric}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'collections' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const item: DressItem = {
                id: `DRS-${Date.now()}`,
                sku: `ELR-26-${Math.floor(100 + Math.random() * 899)}`,
                silhouetteType: newDressSil,
                name: newDressName,
                collection: 'DECEMBER 2026 · EXCLUSIVE',
                category: newDressCat,
                origin: newDressOrigin,
                craftedBy: newDressCrafted || newDressDes,
                trendFollower: 'Luxury Couture Patrons',
                material: newDressMat || 'Pure Silk & 24K Zari',
                fabric: newDressMat || 'Pure Silk',
                designer: newDressDes,
                color: 'Champagne & Gold',
                sizes: ['XS', 'S', 'M', 'L', 'Custom'],
                rating: 4.98,
                reviews: 210,
                craftHours: 180,
                careSpec: 'Specialist Couture Dry Clean',
                price: Number(newDressPrice) || 55000,
                featured: true,
                image: newDressImg || FALLBACK_WATERFALL[0],
                sketch: generateCroquisSketchSvg(newDressSil, newDressName, newDressDes),
                description: newDressDesc || 'Bespoke couture creation crafted for ÉLORA 2026.'
              };
              onUpdateDb(`Added Dress: ${newDressName}`, (prev) => ({
                ...prev,
                collections: [item, ...prev.collections]
              }));
              setNewDressName('');
              setNewDressImg('');
              setNewDressDesc('');
              onToast(`"${item.name}" published & synced!`);
            }}
            className="lg:col-span-4 liquid-glass p-6 rounded-3xl space-y-2.5 h-fit"
          >
            <h3 className="font-playfair text-2xl">+ Add New Dress</h3>
            <input required value={newDressName} onChange={(e) => setNewDressName(e.target.value)} placeholder="Dress / Saree Name" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newDressSil} onChange={(e) => setNewDressSil(e.target.value as SilhouetteType)} className="px-3 py-2.5 rounded-xl bg-white/90 border">
                <option value="saree">Saree</option>
                <option value="lehenga">Lehenga</option>
                <option value="gown">Evening Gown</option>
                <option value="suit">Tailored Suit</option>
                <option value="sherwani">Sherwani</option>
                <option value="trench">Trench / Coat</option>
              </select>
              <select value={newDressCat} onChange={(e) => setNewDressCat(e.target.value)} className="px-3 py-2.5 rounded-xl bg-white/90 border">
                <option>Bridal Sarees</option>
                <option>Bridal Lehengas</option>
                <option>Evening Gowns</option>
                <option>Power Tailoring</option>
                <option>Ethnic Couture</option>
                <option>Menswear Couture</option>
              </select>
            </div>
            <input required value={newDressOrigin} onChange={(e) => setNewDressOrigin(e.target.value)} placeholder="Origin City" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required value={newDressCrafted} onChange={(e) => setNewDressCrafted(e.target.value)} placeholder="Crafted By" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required value={newDressMat} onChange={(e) => setNewDressMat(e.target.value)} placeholder="Material Used" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required value={newDressDes} onChange={(e) => setNewDressDes(e.target.value)} placeholder="Designer" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required type="number" value={newDressPrice} onChange={(e) => setNewDressPrice(e.target.value)} placeholder="Price in ₹" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="flex gap-2">
              <input value={newDressImg} onChange={(e) => setNewDressImg(e.target.value)} placeholder="Photo URL or Upload →" className="w-full px-3 py-2.5 rounded-xl bg-white/90 border" />
              <label className="px-3 py-2.5 rounded-xl bg-obsidian text-champagne cursor-pointer shrink-0">
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, setNewDressImg)} />
              </label>
            </div>
            <textarea rows={2} value={newDressDesc} onChange={(e) => setNewDressDesc(e.target.value)} placeholder="Description" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <button type="submit" className="w-full py-3 rounded-full bg-obsidian text-champagne font-bold uppercase">
              Publish Dress
            </button>
          </form>

          <div className="lg:col-span-8 liquid-glass p-6 rounded-3xl space-y-4">
            <h3 className="font-playfair text-2xl">Edit Dresses ({db.collections.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.collections.map((c) =>
                editingOutfitId === c.id ? (
                  <form
                    key={c.id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      onUpdateDb(`Edited Dress: ${c.name}`, (prev) => ({
                        ...prev,
                        collections: prev.collections.map((item) =>
                          item.id === c.id
                            ? {
                                ...item,
                                name: String(fd.get('name') || item.name),
                                price: Number(fd.get('price') || item.price),
                                craftedBy: String(fd.get('craftedBy') || item.craftedBy),
                                material: String(fd.get('material') || item.material),
                                image: String(fd.get('image') || item.image)
                              }
                            : item
                        )
                      }));
                      setEditingOutfitId(null);
                      onToast('Dress updated!');
                    }}
                    className="p-4 rounded-3xl bg-white border-2 border-champagne space-y-2"
                  >
                    <input name="name" defaultValue={c.name} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="price" type="number" defaultValue={c.price} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="craftedBy" defaultValue={c.craftedBy} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="material" defaultValue={c.material} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="image" defaultValue={c.image} className="w-full px-3 py-2 rounded-xl border" />
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 py-2 rounded-full bg-obsidian text-champagne font-bold uppercase">Save</button>
                      <button type="button" onClick={() => setEditingOutfitId(null)} className="px-4 py-2 rounded-full bg-mist uppercase">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <div key={c.id} className="p-3.5 rounded-3xl bg-white/90 flex gap-3.5 items-center">
                    <img src={c.image} onError={(e) => handleImgError(e, c.silhouetteType, c.name)} alt={c.name} className="w-16 h-20 object-cover rounded-2xl shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-playfair text-base truncate">{c.name}</h4>
                      <p className="text-[11px] text-obsidian/65">₹{Number(c.price).toLocaleString()} · {c.origin}</p>
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={() => setEditingOutfitId(c.id)} className="px-3 py-1 rounded-full bg-obsidian text-white text-[10px] uppercase">Edit</button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDb(`Removed Dress: ${c.name}`, (prev) => ({
                              ...prev,
                              collections: prev.collections.filter((x) => x.id !== c.id)
                            }))
                          }
                          className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] uppercase"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'accessories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const sil: SilhouetteType = newAccCat.includes('Bag') ? 'bag' : newAccCat.includes('Footwear') ? 'footwear' : 'jewellery';
              const acc: AccessoryItem = {
                id: `ACC-${Date.now()}`,
                sku: `ELR-ACC-${Math.floor(10 + Math.random() * 89)}`,
                silhouetteType: sil,
                name: newAccName,
                category: newAccCat,
                origin: 'India',
                craftedBy: newAccCrafted || 'ÉLORA Artisan Guild',
                material: newAccMat || '24K Gold & Silver',
                designer: 'Devika Menon',
                color: 'Antique Gold',
                price: Number(newAccPrice) || 20000,
                rating: 4.98,
                reviews: 150,
                image: newAccImg || FALLBACK_WATERFALL[14],
                description: 'Handcrafted luxury accessory.'
              };
              onUpdateDb(`Added Accessory: ${acc.name}`, (prev) => ({
                ...prev,
                accessories: [acc, ...prev.accessories]
              }));
              setNewAccName('');
              setNewAccImg('');
              onToast('Accessory added!');
            }}
            className="lg:col-span-4 liquid-glass p-6 rounded-3xl space-y-2.5 h-fit"
          >
            <h3 className="font-playfair text-2xl">+ Add Accessory</h3>
            <input required value={newAccName} onChange={(e) => setNewAccName(e.target.value)} placeholder="Accessory Name" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <select value={newAccCat} onChange={(e) => setNewAccCat(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border">
              <option>Handcrafted Jewellery</option>
              <option>Fine Jewellery</option>
              <option>Handcrafted Bags</option>
              <option>Couture Footwear</option>
              <option>Heritage Wraps</option>
            </select>
            <input required value={newAccCrafted} onChange={(e) => setNewAccCrafted(e.target.value)} placeholder="Crafted By" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required value={newAccMat} onChange={(e) => setNewAccMat(e.target.value)} placeholder="Material Used" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required type="number" value={newAccPrice} onChange={(e) => setNewAccPrice(e.target.value)} placeholder="Price in ₹" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="flex gap-2">
              <input value={newAccImg} onChange={(e) => setNewAccImg(e.target.value)} placeholder="Photo URL or Upload →" className="w-full px-3 py-2.5 rounded-xl bg-white/90 border" />
              <label className="px-3 py-2.5 rounded-xl bg-obsidian text-champagne cursor-pointer shrink-0">
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, setNewAccImg)} />
              </label>
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-obsidian text-champagne font-bold uppercase">Add Accessory</button>
          </form>

          <div className="lg:col-span-8 liquid-glass p-6 rounded-3xl space-y-4">
            <h3 className="font-playfair text-2xl">Edit Accessories ({db.accessories.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.accessories.map((a) =>
                editingAccId === a.id ? (
                  <form
                    key={a.id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      onUpdateDb(`Edited Accessory: ${a.name}`, (prev) => ({
                        ...prev,
                        accessories: prev.accessories.map((x) =>
                          x.id === a.id
                            ? {
                                ...x,
                                name: String(fd.get('name') || x.name),
                                price: Number(fd.get('price') || x.price),
                                image: String(fd.get('image') || x.image)
                              }
                            : x
                        )
                      }));
                      setEditingAccId(null);
                    }}
                    className="p-4 rounded-3xl bg-white border-2 border-champagne space-y-2"
                  >
                    <input name="name" defaultValue={a.name} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="price" type="number" defaultValue={a.price} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="image" defaultValue={a.image} className="w-full px-3 py-2 rounded-xl border" />
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 py-2 rounded-full bg-obsidian text-champagne font-bold uppercase">Save</button>
                      <button type="button" onClick={() => setEditingAccId(null)} className="px-4 py-2 rounded-full bg-mist uppercase">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <div key={a.id} className="p-3.5 rounded-3xl bg-white/90 flex gap-3.5 items-center">
                    <img src={a.image} onError={(e) => handleImgError(e, a.silhouetteType, a.name)} alt={a.name} className="w-16 h-20 object-cover rounded-2xl shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-playfair text-base truncate">{a.name}</h4>
                      <p className="text-[11px] text-obsidian/65">₹{Number(a.price).toLocaleString()} · {a.category}</p>
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={() => setEditingAccId(a.id)} className="px-3 py-1 rounded-full bg-obsidian text-white text-[10px] uppercase">Edit</button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDb(`Removed Accessory: ${a.name}`, (prev) => ({
                              ...prev,
                              accessories: prev.accessories.filter((x) => x.id !== a.id)
                            }))
                          }
                          className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] uppercase"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'models' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const model: ModelProfile = {
                id: `MOD-${String(Date.now()).slice(-4)}`,
                name: newModName,
                age: 22,
                height: newModHeight,
                measurements: '33" - 24" - 35"',
                shoeSize: 'UK 6',
                location: newModLoc,
                gender: newModGender,
                eyeColor: 'Dark Brown',
                hairColor: 'Black',
                languages: 'English, Hindi',
                availability: 'Available',
                experience: '3 years',
                speciality: newModSpec,
                instagram: '@elora.model',
                photo: newModPhoto || FALLBACK_WATERFALL[10],
                bio: 'Top runway and bridal editorial talent represented by ÉLORA.',
                achievements: ['ÉLORA 2026 Roster']
              };
              onUpdateDb(`Added Model: ${model.name}`, (prev) => ({ ...prev, models: [model, ...prev.models] }));
              setNewModName('');
              setNewModPhoto('');
              onToast('Model added!');
            }}
            className="lg:col-span-4 liquid-glass p-6 rounded-3xl space-y-2.5 h-fit"
          >
            <h3 className="font-playfair text-2xl">+ Add Model</h3>
            <input required value={newModName} onChange={(e) => setNewModName(e.target.value)} placeholder="Model Name" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newModGender} onChange={(e) => setNewModGender(e.target.value as 'Female' | 'Male')} className="px-3 py-2.5 rounded-xl bg-white/90 border">
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
              <input value={newModHeight} onChange={(e) => setNewModHeight(e.target.value)} placeholder="Height" className="px-3 py-2.5 rounded-xl bg-white/90 border" />
            </div>
            <input value={newModLoc} onChange={(e) => setNewModLoc(e.target.value)} placeholder="Location" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input value={newModSpec} onChange={(e) => setNewModSpec(e.target.value)} placeholder="Speciality" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="flex gap-2">
              <input value={newModPhoto} onChange={(e) => setNewModPhoto(e.target.value)} placeholder="Photo URL or Upload →" className="w-full px-3 py-2.5 rounded-xl bg-white/90 border" />
              <label className="px-3 py-2.5 rounded-xl bg-obsidian text-champagne cursor-pointer shrink-0">
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, setNewModPhoto)} />
              </label>
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-obsidian text-champagne font-bold uppercase">Add Model</button>
          </form>

          <div className="lg:col-span-8 liquid-glass p-6 rounded-3xl space-y-4">
            <h3 className="font-playfair text-2xl">Edit Models ({db.models.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.models.map((m) =>
                editingModelId === m.id ? (
                  <form
                    key={m.id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      onUpdateDb(`Edited Model: ${m.name}`, (prev) => ({
                        ...prev,
                        models: prev.models.map((x) =>
                          x.id === m.id
                            ? {
                                ...x,
                                name: String(fd.get('name') || x.name),
                                location: String(fd.get('location') || x.location),
                                photo: String(fd.get('photo') || x.photo)
                              }
                            : x
                        )
                      }));
                      setEditingModelId(null);
                    }}
                    className="p-4 rounded-3xl bg-white border-2 border-champagne space-y-2"
                  >
                    <input name="name" defaultValue={m.name} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="location" defaultValue={m.location} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="photo" defaultValue={m.photo} className="w-full px-3 py-2 rounded-xl border" />
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 py-2 rounded-full bg-obsidian text-champagne font-bold uppercase">Save</button>
                      <button type="button" onClick={() => setEditingModelId(null)} className="px-4 py-2 rounded-full bg-mist uppercase">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <div key={m.id} className="p-3.5 rounded-3xl bg-white/90 flex gap-3.5 items-center">
                    <img src={m.photo} onError={(e) => handleImgError(e, 'suit', m.name)} alt={m.name} className="w-16 h-20 object-cover object-top rounded-2xl shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-playfair text-base truncate">{m.name}</h4>
                      <p className="text-[11px] text-obsidian/65">{m.height} · {m.location}</p>
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={() => setEditingModelId(m.id)} className="px-3 py-1 rounded-full bg-obsidian text-white text-[10px] uppercase">Edit</button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDb(`Removed Model: ${m.name}`, (prev) => ({
                              ...prev,
                              models: prev.models.filter((x) => x.id !== m.id)
                            }))
                          }
                          className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] uppercase"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'designers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const des: DesignerProfile = {
                id: `DES-${Date.now()}`,
                name: newDesName,
                title: newDesTitle || 'Couture Director',
                atelier: newDesAtelier || 'Bengaluru & Mumbai',
                experience: '8 Years',
                photo: newDesPhoto || FALLBACK_WATERFALL[11],
                signatureCollection: 'December 2026 Couture',
                bio: 'Master couturier crafting bespoke Indian & global collections.',
                vision: '“Where heritage craft meets modern couture.”',
                finishedImage: FALLBACK_WATERFALL[0]
              };
              onUpdateDb(`Added Designer: ${des.name}`, (prev) => ({ ...prev, designers: [des, ...prev.designers] }));
              setNewDesName('');
              setNewDesTitle('');
              setNewDesAtelier('');
              setNewDesPhoto('');
            }}
            className="lg:col-span-4 liquid-glass p-6 rounded-3xl space-y-2.5 h-fit"
          >
            <h3 className="font-playfair text-2xl">+ Add Designer</h3>
            <input required value={newDesName} onChange={(e) => setNewDesName(e.target.value)} placeholder="Designer Name" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required value={newDesTitle} onChange={(e) => setNewDesTitle(e.target.value)} placeholder="Title" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <input required value={newDesAtelier} onChange={(e) => setNewDesAtelier(e.target.value)} placeholder="Atelier Location" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="flex gap-2">
              <input value={newDesPhoto} onChange={(e) => setNewDesPhoto(e.target.value)} placeholder="Photo URL or Upload →" className="w-full px-3 py-2.5 rounded-xl bg-white/90 border" />
              <label className="px-3 py-2.5 rounded-xl bg-obsidian text-champagne cursor-pointer shrink-0">
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, setNewDesPhoto)} />
              </label>
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-obsidian text-champagne font-bold uppercase">Add Designer</button>
          </form>

          <div className="lg:col-span-8 liquid-glass p-6 rounded-3xl space-y-3">
            <h3 className="font-playfair text-2xl">Edit Designers ({db.designers.length})</h3>
            {db.designers.map((d) =>
              editingDesignerId === d.id ? (
                <form
                  key={d.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    onUpdateDb(`Edited Designer: ${d.name}`, (prev) => ({
                      ...prev,
                      designers: prev.designers.map((x) =>
                        x.id === d.id
                          ? {
                              ...x,
                              name: String(fd.get('name') || x.name),
                              title: String(fd.get('title') || x.title),
                              atelier: String(fd.get('atelier') || x.atelier),
                              photo: String(fd.get('photo') || x.photo)
                            }
                          : x
                      )
                    }));
                    setEditingDesignerId(null);
                  }}
                  className="p-4 rounded-3xl bg-white border-2 border-champagne space-y-2"
                >
                  <input name="name" defaultValue={d.name} className="w-full px-3 py-2 rounded-xl border" />
                  <input name="title" defaultValue={d.title} className="w-full px-3 py-2 rounded-xl border" />
                  <input name="atelier" defaultValue={d.atelier} className="w-full px-3 py-2 rounded-xl border" />
                  <input name="photo" defaultValue={d.photo} className="w-full px-3 py-2 rounded-xl border" />
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-2 rounded-full bg-obsidian text-champagne font-bold uppercase">Save</button>
                    <button type="button" onClick={() => setEditingDesignerId(null)} className="px-4 py-2 rounded-full bg-mist uppercase">Cancel</button>
                  </div>
                </form>
              ) : (
                <div key={d.id} className="p-4 rounded-3xl bg-white/90 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={d.photo} onError={(e) => handleImgError(e, 'suit', d.name)} alt={d.name} className="w-14 h-14 rounded-full object-cover object-top" />
                    <div>
                      <h4 className="font-playfair text-lg">{d.name}</h4>
                      <p className="text-obsidian/65">{d.title} · {d.atelier}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditingDesignerId(d.id)} className="px-3.5 py-1.5 rounded-full bg-obsidian text-white uppercase text-[10px]">Edit</button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDb(`Removed Designer: ${d.name}`, (prev) => ({
                          ...prev,
                          designers: prev.designers.filter((x) => x.id !== d.id)
                        }))
                      }
                      className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 uppercase text-[10px]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {tab === 'gallery' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const gal: LookbookItem = {
                id: `GAL-${Date.now()}`,
                category: newGalCat,
                title: newGalTitle,
                caption: newGalCap || 'ÉLORA Flagship Salon · 2026',
                author: 'ÉLORA Admin',
                image: newGalImg || FALLBACK_WATERFALL[0]
              };
              onUpdateDb(`Admin Added Lookbook: ${gal.title}`, (prev) => ({
                ...prev,
                lookbookGallery: [gal, ...prev.lookbookGallery]
              }));
              setNewGalTitle('');
              setNewGalCap('');
              setNewGalImg('');
              onToast('Published to Lookbook & Login Waterfall!');
            }}
            className="lg:col-span-4 liquid-glass p-6 rounded-3xl space-y-2.5 h-fit"
          >
            <h3 className="font-playfair text-2xl">+ Add Lookbook Photo (Admin Only)</h3>
            <input required value={newGalTitle} onChange={(e) => setNewGalTitle(e.target.value)} placeholder="Title" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <select value={newGalCat} onChange={(e) => setNewGalCat(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border">
              <option>Editorial</option>
              <option>Bridal Sarees</option>
              <option>Bridal Lehengas</option>
              <option>Evening Gowns</option>
              <option>Accessories</option>
            </select>
            <input required value={newGalCap} onChange={(e) => setNewGalCap(e.target.value)} placeholder="Caption / Location" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 border" />
            <div className="flex gap-2">
              <input value={newGalImg} onChange={(e) => setNewGalImg(e.target.value)} placeholder="Photo URL or Upload →" className="w-full px-3 py-2.5 rounded-xl bg-white/90 border" />
              <label className="px-3 py-2.5 rounded-xl bg-obsidian text-champagne cursor-pointer shrink-0">
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, setNewGalImg)} />
              </label>
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-obsidian text-champagne font-bold uppercase">Publish Photo</button>
          </form>

          <div className="lg:col-span-8 liquid-glass p-6 rounded-3xl space-y-4">
            <h3 className="font-playfair text-2xl">Edit Lookbook Gallery ({db.lookbookGallery.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {db.lookbookGallery.map((g) =>
                editingGalleryId === g.id ? (
                  <form
                    key={g.id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      onUpdateDb(`Edited Lookbook: ${g.title}`, (prev) => ({
                        ...prev,
                        lookbookGallery: prev.lookbookGallery.map((x) =>
                          x.id === g.id
                            ? {
                                ...x,
                                title: String(fd.get('title') || x.title),
                                caption: String(fd.get('caption') || x.caption),
                                image: String(fd.get('image') || x.image)
                              }
                            : x
                        )
                      }));
                      setEditingGalleryId(null);
                    }}
                    className="p-4 rounded-3xl bg-white border-2 border-champagne space-y-2"
                  >
                    <input name="title" defaultValue={g.title} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="caption" defaultValue={g.caption} className="w-full px-3 py-2 rounded-xl border" />
                    <input name="image" defaultValue={g.image} className="w-full px-3 py-2 rounded-xl border" />
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 py-2 rounded-full bg-obsidian text-champagne font-bold uppercase">Save</button>
                      <button type="button" onClick={() => setEditingGalleryId(null)} className="px-4 py-2 rounded-full bg-mist uppercase">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <div key={g.id} className="p-3.5 rounded-3xl bg-white/90 space-y-2">
                    <img src={g.image} onError={(e) => handleImgError(e, 'gown', g.title)} alt={g.title} className="w-full h-44 object-cover rounded-2xl" />
                    <p className="font-playfair text-base truncate">{g.title}</p>
                    <p className="text-obsidian/65 truncate">{g.caption}</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingGalleryId(g.id)} className="flex-1 py-1.5 rounded-full bg-obsidian text-white uppercase text-[10px]">Edit</button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDb(`Deleted Lookbook: ${g.title}`, (prev) => ({
                            ...prev,
                            lookbookGallery: prev.lookbookGallery.filter((x) => x.id !== g.id)
                          }))
                        }
                        className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 uppercase text-[10px]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="liquid-glass p-6 rounded-3xl space-y-3">
            <h3 className="font-playfair text-2xl">Registered Users ({db.users.length})</h3>
            {db.users.map((u) => (
              <div key={u.email} className="p-4 rounded-2xl bg-white/90 flex items-center gap-3">
                <img src={u.avatar || FALLBACK_WATERFALL[10]} onError={(e) => handleImgError(e, 'suit', u.name)} alt={u.name} className="w-12 h-12 rounded-full object-cover object-top" />
                <div>
                  <p className="font-playfair text-base">
                    {u.name} <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-obsidian text-champagne">{u.refNo}</span>
                  </p>
                  <p className="text-obsidian/65">{u.email} · {u.phone || 'No phone'}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="liquid-glass p-6 rounded-3xl space-y-3">
            <h3 className="font-playfair text-2xl">Talent Applications ({db.applications.length})</h3>
            {db.applications.map((a) => (
              <div key={a.id} className="p-4 rounded-2xl bg-white/90 flex items-center justify-between gap-3">
                <div>
                  <p className="font-playfair text-base">{a.name} ({a.role})</p>
                  <p className="text-obsidian/65">{a.ageOrBrand} · {a.location} · {a.status}</p>
                </div>
                {a.status !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDb(`Approved Talent: ${a.name}`, (prev) => ({
                        ...prev,
                        applications: prev.applications.map((x) => (x.id === a.id ? { ...x, status: 'Approved' } : x))
                      }))
                    }
                    className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] uppercase font-bold"
                  >
                    Approve
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'references' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-8 space-y-6">
            <div className="liquid-glass p-6 rounded-3xl space-y-3">
              <h3 className="font-playfair text-2xl">
                Dynamic Customer Bookings — Orders ({(db.orders || []).length}), Appointments ({(db.appointments || []).length}), Models ({(db.modelBookings || []).length})
              </h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-white/90">
                  <span className="text-[10px] uppercase tracking-wider text-champagneDark font-bold">Dress &amp; Atelier Orders</span>
                  <p className="font-playfair text-2xl mt-1">{(db.orders || []).length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/90">
                  <span className="text-[10px] uppercase tracking-wider text-champagneDark font-bold">Showroom Appointments</span>
                  <p className="font-playfair text-2xl mt-1">{(db.appointments || []).length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/90">
                  <span className="text-[10px] uppercase tracking-wider text-champagneDark font-bold">Booked Models</span>
                  <p className="font-playfair text-2xl mt-1">{(db.modelBookings || []).length}</p>
                </div>
              </div>
            </div>

            <div className="liquid-glass p-6 rounded-3xl space-y-3">
              <h3 className="font-playfair text-2xl">All Bookings &amp; Reference IDs ({db.references.length})</h3>
              {db.references.map((r) => (
                <div key={r.refNo} className="p-4 rounded-2xl bg-white/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="font-mono font-bold px-2.5 py-0.5 rounded-full bg-obsidian text-champagne">{r.refNo}</span>
                    <span className="ml-2 uppercase text-champagneDark font-bold">{r.category}</span>
                    <h4 className="font-playfair text-base mt-1">{r.subject}</h4>
                    <p className="text-obsidian/65">{r.name} · {r.email}</p>
                  </div>
                  <select
                    value={r.status}
                    onChange={(e) =>
                      onUpdateDb(`Updated ${r.refNo}`, (prev) => ({
                        ...prev,
                        orders: (prev.orders || []).map((x) => (x.refNo === r.refNo ? { ...x, status: e.target.value } : x)),
                        appointments: (prev.appointments || []).map((x) => (x.refNo === r.refNo ? { ...x, status: e.target.value } : x)),
                        modelBookings: (prev.modelBookings || []).map((x) => (x.refNo === r.refNo ? { ...x, status: e.target.value } : x)),
                        references: prev.references.map((x) => (x.refNo === r.refNo ? { ...x, status: e.target.value } : x))
                      }))
                    }
                    className="px-3 py-2 rounded-full bg-silk border font-semibold"
                  >
                    {[
                      'Pending Review',
                      'Confirmed',
                      'Confirmed — Master Tailor Assigned',
                      'Confirmed — Stylist Suite Reserved',
                      'Model Hold Confirmed — Agency Board',
                      'In Tailoring',
                      'Completed',
                      'Active Member',
                      'Cancelled by Client'
                    ].map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 liquid-glass p-6 rounded-3xl space-y-2 h-fit">
            <h3 className="font-playfair text-2xl">Edit History</h3>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {db.editHistory.map((h, i) => (
                <div key={i} className="p-3 rounded-2xl bg-white/85">
                  <p className="text-[10px] font-mono text-champagneDark">{h.time}</p>
                  <p className="font-medium">{h.action}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'cloud' && (
        <div className="liquid-glass p-6 sm:p-10 rounded-[2.2rem] text-xs space-y-5">
          <div>
            <span className="text-[10px] tracking-[0.25em] uppercase text-champagneDark font-bold">
              Amazon EC2 Dynamic Server + AWS S3 + DynamoDB Sync
            </span>
            <h3 className="font-playfair text-3xl mt-1">
              Multi-Device EC2 &amp; Cloud Database Configuration
            </h3>
            <p className="text-obsidian/70 mt-1">
              Active Route: <strong>{resolveBackendTarget(cfg).label}</strong> →{' '}
              <code className="px-1.5 py-0.5 rounded bg-white">{resolveBackendTarget(cfg).stateEndpoint}</code>
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              onUpdateDb('Updated EC2 & Cloud Backend Config', (prev) => ({
                ...prev,
                siteConfig: {
                  ...prev.siteConfig,
                  backendMode: (String(fd.get('backendMode') || 'auto') as 'auto' | 'ec2' | 'lambda'),
                  ec2ApiUrl: String(fd.get('ec2ApiUrl') || '/api').trim().replace(/\/+$/, ''),
                  cloudApiUrl: String(fd.get('cloudApiUrl') || '').trim().replace(/\/+$/, ''),
                  cloudSyncEnabled: fd.get('cloudSyncEnabled') === 'on'
                }
              }));
              onSyncPush();
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-white/85 p-6 rounded-3xl"
          >
            <div className="md:col-span-3">
              <label className="block uppercase mb-1 font-bold">Backend Mode</label>
              <select
                name="backendMode"
                defaultValue={cfg.backendMode || 'auto'}
                className="w-full px-4 py-3 rounded-xl bg-silk border font-semibold"
              >
                <option value="auto">Auto (EC2 on EC2 host, Lambda on S3)</option>
                <option value="ec2">Amazon EC2 Node.js Backend (/api)</option>
                <option value="lambda">AWS Lambda + DynamoDB URL</option>
              </select>
            </div>
            <div className="md:col-span-4">
              <label className="block uppercase mb-1 font-bold">EC2 Backend Base URL</label>
              <input
                name="ec2ApiUrl"
                defaultValue={cfg.ec2ApiUrl || '/api'}
                placeholder="/api or http://YOUR_EC2_IP/api"
                className="w-full px-4 py-3 rounded-xl bg-silk border font-mono"
              />
            </div>
            <div className="md:col-span-5">
              <label className="block uppercase mb-1 font-bold">AWS Lambda Fallback URL</label>
              <input name="cloudApiUrl" defaultValue={cfg.cloudApiUrl} className="w-full px-4 py-3 rounded-xl bg-silk border font-mono" />
            </div>
            <div className="md:col-span-3 flex items-center gap-2 py-3">
              <input id="cloud-on" name="cloudSyncEnabled" type="checkbox" defaultChecked={cfg.cloudSyncEnabled} className="w-4 h-4" />
              <label htmlFor="cloud-on" className="font-semibold uppercase">Live Sync Enabled</label>
            </div>
            <div className="md:col-span-9 flex flex-wrap gap-2">
              <button type="submit" className="py-3 px-5 rounded-full bg-obsidian text-champagne font-bold uppercase">
                Save &amp; Push
              </button>
              <button type="button" onClick={onSyncPull} className="py-3 px-5 rounded-full bg-champagne text-obsidian font-bold uppercase">
                Pull Latest State
              </button>
              <button
                type="button"
                onClick={async () => {
                  const health = await checkBackendHealth(cfg);
                  if (health && health.ok) {
                    onToast(
                      `EC2 Backend Online (${health.nodeVersion}, Uptime ${health.uptimeSeconds}s, Orders: ${health.summary?.orders ?? 0})`
                    );
                  } else {
                    onToast('EC2 /api/health not reachable from this origin (expected when previewing locally or on S3 without EC2 URL).', 'error');
                  }
                }}
                className="py-3 px-5 rounded-full border border-obsidian font-bold uppercase"
              >
                Check EC2 /api/health
              </button>
            </div>
          </form>
          <div className="p-4 rounded-2xl bg-obsidian text-white/80 font-mono text-[11px] flex flex-wrap justify-between gap-2">
            <span>Status: <strong className="text-champagne">{cloudStatus.toUpperCase()}</strong> ({resolveBackendTarget(cfg).kind.toUpperCase()})</span>
            <span>Records: <strong className="text-champagne">{cfg.lastDynamoRecordCount || 'Auto'}</strong> · Last Sync: {cfg.lastCloudSync || 'Ready'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
