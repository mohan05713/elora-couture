import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminCms } from './components/AdminCms';
import { AuthGate } from './components/AuthGate';
import {
  AccessoryInspectModal,
  BagDrawer,
  ComparatorModal,
  DressInspectModal,
  GuidePopupModal,
  ModelCompCardModal,
  RefTrackerModal,
  SearchModal,
  SizeGuideModal,
  WhatsAppConciergeButton,
  WishlistDrawer,
} from './components/ModalsAndDrawers';
import { Navbar } from './components/Navbar';
import { SketchLab } from './components/SketchLab';
import { VirtualAtelier } from './components/VirtualAtelier';
import { DEFAULT_DB } from './data/defaultData';
import {
  AWS_LAMBDA_API_URL,
  STORAGE_KEY,
  pullStateFromCloud,
  pushStateToCloud,
} from './services/cloudSync';
import {
  AccessoryItem,
  AuthSession,
  DressItem,
  EloraDatabase,
  ModelProfile,
  PageView,
  ReferenceBooking,
  TalentApplication,
} from './types';
import { compressImageFile, handleImgError } from './utils/media';

const SESSION_KEY = 'ELORA_REACT_SESSION_V1';

function loadInitialDb(): EloraDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EloraDatabase>;
      return {
        ...DEFAULT_DB,
        ...parsed,
        siteConfig: {
          ...DEFAULT_DB.siteConfig,
          ...(parsed.siteConfig || {}),
          cloudApiUrl: parsed.siteConfig?.cloudApiUrl || AWS_LAMBDA_API_URL,
        },
      };
    }
  } catch {
    // ignore corrupt localStorage
  }
  return DEFAULT_DB;
}

function mergeCloudDb(remote: Partial<EloraDatabase>, current: EloraDatabase): EloraDatabase {
  return {
    ...DEFAULT_DB,
    ...current,
    ...remote,
    siteConfig: {
      ...DEFAULT_DB.siteConfig,
      ...(current.siteConfig || {}),
      ...(remote.siteConfig || {}),
    },
    collections: remote.collections?.length ? remote.collections : current.collections,
    accessories: remote.accessories?.length ? remote.accessories : current.accessories,
    models: remote.models?.length ? remote.models : current.models,
    designers: remote.designers?.length ? remote.designers : current.designers,
    indianShowrooms: remote.indianShowrooms?.length
      ? remote.indianShowrooms
      : current.indianShowrooms,
    topCountries: remote.topCountries?.length ? remote.topCountries : current.topCountries,
    trends: remote.trends?.length ? remote.trends : current.trends,
    lookbookGallery: remote.lookbookGallery?.length
      ? remote.lookbookGallery
      : current.lookbookGallery,
    users: remote.users?.length ? remote.users : current.users,
    references: remote.references || current.references,
    applications: remote.applications || current.applications,
  };
}

export default function App() {
  const [db, setDb] = useState<EloraDatabase>(loadInitialDb);
  const [undoStack, setUndoStack] = useState<EloraDatabase[]>([]);
  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  });
  const [currentView, setCurrentView] = useState<PageView>(() =>
    session ? (session.role === 'admin' ? 'admin' : 'home') : 'auth'
  );
  const [cloudStatus, setCloudStatus] = useState<'live' | 'syncing' | 'error' | 'local'>('local');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Filters & interactive state
  const [dressCategory, setDressCategory] = useState<string>('ALL');
  const [dressOrigin, setDressOrigin] = useState<string>('ALL');
  const [dressSearch, setDressSearch] = useState<string>('');
  const [accCategory, setAccCategory] = useState<string>('ALL');
  const [modelGender, setModelGender] = useState<string>('ALL');
  const [atelierPreselectId, setAtelierPreselectId] = useState<string | undefined>(undefined);

  // Modals / Drawers
  const [inspectDressId, setInspectDressId] = useState<string | null>(null);
  const [inspectAccId, setInspectAccId] = useState<string | null>(null);
  const [inspectModel, setInspectModel] = useState<ModelProfile | null>(null);
  const [comparatorOpen, setComparatorOpen] = useState(false);
  const [refTrackerOpen, setRefTrackerOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [guideMode, setGuideMode] = useState<'atelier' | 'radar' | null>(null);
  const [seenAtelierGuide, setSeenAtelierGuide] = useState(false);
  const [seenRadarGuide, setSeenRadarGuide] = useState(false);

  // Contact / Booking & Talent Application form state
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Bengaluru Flagship',
    interest: '',
    date: '',
    notes: '',
  });
  const [talentForm, setTalentForm] = useState<{
    role: 'Model' | 'Designer';
    name: string;
    ageOrBrand: string;
    location: string;
    email: string;
    phone: string;
    photo: string;
    bio: string;
  }>({
    role: 'Model',
    name: '',
    ageOrBrand: '',
    location: 'Mumbai',
    email: '',
    phone: '',
    photo: '',
    bio: '',
  });

  // Measurements draft in profile
  const [measDraft, setMeasDraft] = useState({
    bust: '',
    waist: '',
    hips: '',
    shoulder: '',
    height: '',
    fitNote: '',
  });

  const lastUpdatedAtRef = useRef<number>(0);
  const isPushingRef = useRef<boolean>(false);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3600);
  }, []);

  // Persist locally & apply dynamic CSS theme tokens
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore quota limits
    }
    const cfg = db.siteConfig;
    const root = document.documentElement;
    root.style.setProperty('--bg-silk', cfg.bgSilk);
    root.style.setProperty('--bg-mist', cfg.bgMist);
    root.style.setProperty('--bg-obsidian', cfg.bgObsidian);
    root.style.setProperty('--accent-gold', cfg.accentGold);
    root.style.setProperty('--accent-gold-dark', cfg.accentGoldDark);
    root.style.setProperty('--glass-tint', cfg.glassTint);
    root.style.setProperty('--font-heading', `'${cfg.headingFont}'`);
    root.style.setProperty('--font-accent', `'${cfg.accentFont}'`);
    root.style.setProperty('--font-body', `'${cfg.bodyFont}'`);
    root.style.setProperty('--base-font-size', `${cfg.baseFontSize}px`);
    root.style.setProperty('--hero-title-scale', `${cfg.heroTitleScale}`);
    root.style.setProperty('--card-radius', `${cfg.cardRadius}px`);
    document.body.classList.toggle('anim-paused', cfg.animationMode === 'paused');
    document.title = `${cfg.brandName} | ${cfg.brandSubline}`;
  }, [db]);

  // Persist session in sessionStorage
  useEffect(() => {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, [session]);

  const syncPull = useCallback(
    async (silent = false) => {
      const apiUrl = db.siteConfig.cloudApiUrl || AWS_LAMBDA_API_URL;
      if (!db.siteConfig.cloudSyncEnabled || !apiUrl) {
        setCloudStatus('local');
        return;
      }
      if (isPushingRef.current) return;
      if (!silent) setCloudStatus('syncing');
      try {
        const res = await pullStateFromCloud(apiUrl);
        if (res && res.db && (!res.updatedAt || res.updatedAt > lastUpdatedAtRef.current)) {
          lastUpdatedAtRef.current = res.updatedAt || Date.now();
          setDb((prev) => mergeCloudDb(res.db!, prev));
          if (!silent) showToast('Synced latest state from AWS DynamoDB.');
        }
        setCloudStatus('live');
      } catch {
        setCloudStatus('error');
        if (!silent) showToast('Could not reach AWS Lambda endpoint; using local cache.', 'error');
      }
    },
    [db.siteConfig.cloudApiUrl, db.siteConfig.cloudSyncEnabled, showToast]
  );

  const syncPush = useCallback(
    async (targetDb: EloraDatabase, silent = false) => {
      const apiUrl = targetDb.siteConfig.cloudApiUrl || AWS_LAMBDA_API_URL;
      if (!targetDb.siteConfig.cloudSyncEnabled || !apiUrl) {
        setCloudStatus('local');
        return;
      }
      isPushingRef.current = true;
      setCloudStatus('syncing');
      try {
        const ts = Date.now();
        lastUpdatedAtRef.current = ts;
        const res = await pushStateToCloud(apiUrl, targetDb, ts);
        setDb((prev) => ({
          ...prev,
          siteConfig: {
            ...prev.siteConfig,
            lastCloudSync: new Date().toLocaleTimeString(),
            lastDynamoRecordCount: res.records ?? prev.siteConfig.lastDynamoRecordCount,
          },
        }));
        setCloudStatus('live');
        if (!silent) showToast('Saved & synced to AWS DynamoDB across all devices.');
      } catch {
        setCloudStatus('error');
        if (!silent) showToast('Saved locally; AWS Lambda push failed.', 'error');
      } finally {
        isPushingRef.current = false;
      }
    },
    [showToast]
  );

  // Initial pull + 5s multi-device polling
  useEffect(() => {
    syncPull(true);
    const id = window.setInterval(() => {
      syncPull(true);
    }, 5000);
    return () => window.clearInterval(id);
  }, [syncPull]);

  // Unified state updater with Undo history + live AWS DynamoDB push
  const updateDb = useCallback(
    (label: string, updater: (prev: EloraDatabase) => EloraDatabase) => {
      setDb((prev) => {
        setUndoStack((stack) => [prev, ...stack].slice(0, 12));
        const next = updater(prev);
        const withLog: EloraDatabase = {
          ...next,
          editHistory: [
            { time: new Date().toLocaleTimeString(), action: label },
            ...(next.editHistory || []),
          ].slice(0, 25),
        };
        void syncPush(withLog, true);
        return withLog;
      });
    },
    [syncPush]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const [previous, ...rest] = undoStack;
    setUndoStack(rest);
    setDb(previous);
    void syncPush(previous, false);
    showToast('Reverted last change.');
  }, [undoStack, syncPush, showToast]);

  const handleFactoryReset = useCallback(() => {
    setUndoStack((s) => [db, ...s].slice(0, 12));
    setDb(DEFAULT_DB);
    void syncPush(DEFAULT_DB, false);
    showToast('Restored factory 2026 ÉLORA database.');
  }, [db, syncPush, showToast]);

  const navigate = useCallback(
    (view: PageView) => {
      if (view === 'admin' && session?.role !== 'admin') {
        showToast('Executive Admin sign-in required.', 'error');
        return;
      }
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (view === 'atelier' && !seenAtelierGuide) {
        setSeenAtelierGuide(true);
        setGuideMode('atelier');
      }
      if (view === 'trends' && !seenRadarGuide) {
        setSeenRadarGuide(true);
        setGuideMode('radar');
      }
    },
    [session, seenAtelierGuide, seenRadarGuide, showToast]
  );

  // Auth handlers
  const handleUserLogin = (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = db.users.find(
      (u) => u.email.trim().toLowerCase() === cleanEmail && u.password === pass
    );
    if (!user) {
      showToast('Invalid member email or password.', 'error');
      return;
    }
    const nextSession: AuthSession = {
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: 'user',
      refNo: user.refNo,
    };
    setSession(nextSession);
    setMeasDraft({
      bust: user.measurements?.bust || '',
      waist: user.measurements?.waist || '',
      hips: user.measurements?.hips || '',
      shoulder: user.measurements?.shoulder || '',
      height: user.measurements?.height || '',
      fitNote: user.measurements?.fitNote || '',
    });
    setCurrentView('home');
    showToast(`Welcome back, ${user.name}.`);
  };

  const handleUserSignup = (name: string, email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || pass.length < 4) {
      showToast('Enter name, valid email, and password (min 4 chars).', 'error');
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      showToast('Email already registered. Please sign in.', 'error');
      return;
    }
    const refNo = `ELR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newUser = {
      name: name.trim(),
      email: cleanEmail,
      phone: '+91 98000 00000',
      city: 'Bengaluru Flagship',
      password: pass,
      refNo,
      role: 'Member',
      avatar: db.models[0]?.photo || db.siteConfig.heroImage,
      measurements: { bust: '34"', waist: '28"', hips: '38"', shoulder: '14.5"', height: '5\'6"', fitNote: 'Standard Tailored' },
      joined: new Date().toISOString().slice(0, 10),
    };
    updateDb(`Member registered: ${newUser.email}`, (prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    setSession({
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: 'user',
      refNo,
    });
    setCurrentView('home');
    showToast(`Sanctuary Pass ${refNo} activated!`);
  };

  const handleAdminLogin = (adminId: string, pass: string) => {
    if (adminId.trim().toLowerCase() === 'admin' && pass === 'admin123') {
      setSession({
        name: 'Executive Admin',
        email: db.siteConfig.email,
        phone: db.siteConfig.phones[0] || '',
        role: 'admin',
        refNo: 'ELR-ADMIN-001',
      });
      setCurrentView('admin');
      showToast('Executive Admin CMS unlocked.');
      return;
    }
    showToast('Invalid Admin ID or password.', 'error');
  };

  const handleLogout = () => {
    setSession(null);
    setCurrentView('auth');
    showToast('Signed out cleanly.');
  };

  // Commerce helpers
  const toggleWishlist = (dressId: string) => {
    updateDb('Updated wishlist', (prev) => ({
      ...prev,
      wishlist: prev.wishlist.includes(dressId)
        ? prev.wishlist.filter((id) => id !== dressId)
        : [...prev.wishlist, dressId],
    }));
  };

  const toggleCompare = (dressId: string) => {
    const exists = db.compareList.includes(dressId);
    if (!exists && db.compareList.length >= 3) {
      showToast('Compare up to 3 dresses side by side.', 'error');
      return;
    }
    updateDb('Updated comparator list', (prev) => ({
      ...prev,
      compareList: exists
        ? prev.compareList.filter((id) => id !== dressId)
        : [...prev.compareList, dressId],
    }));
  };

  const addDressToBag = (dress: DressItem, size: string) => {
    updateDb(`Added ${dress.name} to bag`, (prev) => {
      const idx = prev.bag.findIndex(
        (b) => b.id === dress.id && b.kind === 'dress' && b.size === size
      );
      const nextBag = [...prev.bag];
      if (idx >= 0) {
        nextBag[idx] = { ...nextBag[idx], qty: nextBag[idx].qty + 1 };
      } else {
        nextBag.push({ id: dress.id, kind: 'dress', size, qty: 1 });
      }
      return { ...prev, bag: nextBag };
    });
    showToast(`${dress.name} (${size}) added to Couture Bag.`);
  };

  const addAccessoryToBag = (acc: AccessoryItem) => {
    updateDb(`Added ${acc.name} to bag`, (prev) => {
      const idx = prev.bag.findIndex((b) => b.id === acc.id && b.kind === 'accessory');
      const nextBag = [...prev.bag];
      if (idx >= 0) {
        nextBag[idx] = { ...nextBag[idx], qty: nextBag[idx].qty + 1 };
      } else {
        nextBag.push({ id: acc.id, kind: 'accessory', size: 'Standard', qty: 1 });
      }
      return { ...prev, bag: nextBag };
    });
    showToast(`${acc.name} added to Couture Bag.`);
  };

  const handleBagQty = (index: number, delta: number) => {
    updateDb('Updated couture bag quantity', (prev) => {
      const nextBag = [...prev.bag];
      const item = nextBag[index];
      if (!item) return prev;
      const newQty = item.qty + delta;
      if (newQty <= 0) {
        nextBag.splice(index, 1);
      } else {
        nextBag[index] = { ...item, qty: newQty };
      }
      return { ...prev, bag: nextBag };
    });
  };

  const handleBagCheckout = (city: string, notes: string, total: number, summary: string) => {
    const refNo = `ELR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: ReferenceBooking = {
      refNo,
      category: 'Couture Bag Reservation',
      name: session?.name || 'Private Client',
      email: session?.email || db.siteConfig.email,
      phone: session?.phone || db.siteConfig.phones[0] || '',
      subject: `${city} — ₹${total.toLocaleString('en-IN')}`,
      details: `${summary}${notes ? ` | Notes: ${notes}` : ''}`,
      status: 'Confirmed — Master Tailor Assigned',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateDb(`Bag reservation ${refNo}`, (prev) => ({
      ...prev,
      bag: [],
      references: [record, ...prev.references],
    }));
    setBagOpen(false);
    setRefTrackerOpen(true);
    showToast(`Issued Reference ID ${refNo}`);
  };

  const handleReserveAtelierLook = (
    dress: DressItem,
    accessoriesList: AccessoryItem[],
    lighting: string,
    footwear: string,
    notes: string
  ) => {
    const refNo = `ELR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const total =
      dress.price + accessoriesList.reduce((sum, a) => sum + a.price, 0);
    const accNames = accessoriesList.map((a) => a.name).join(', ') || 'None';
    const record: ReferenceBooking = {
      refNo,
      category: 'Virtual Atelier Styled Look',
      name: session?.name || 'Atelier Guest',
      email: session?.email || db.siteConfig.email,
      phone: session?.phone || '',
      subject: `${dress.name} (${lighting})`,
      details: `Dress: ${dress.name} | Accessories: ${accNames} | Footwear: ${footwear} | Est. ₹${total.toLocaleString('en-IN')} | Notes: ${notes}`,
      status: 'Look Archived — Ready for Trial',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateDb(`Reserved Atelier Look ${refNo}`, (prev) => ({
      ...prev,
      references: [record, ...prev.references],
    }));
    setRefTrackerOpen(true);
    showToast(`Styled look reserved under ${refNo}`);
  };

  // Derived data
  const currentUser = useMemo(
    () =>
      session?.role === 'user'
        ? db.users.find((u) => u.email.toLowerCase() === session.email.toLowerCase()) ||
          db.users[0]
        : db.users[0],
    [db.users, session]
  );

  const dressCategories = useMemo(
    () => ['ALL', ...Array.from(new Set(db.collections.map((d) => d.category)))],
    [db.collections]
  );
  const dressOrigins = useMemo(
    () => ['ALL', ...Array.from(new Set(db.collections.map((d) => d.origin)))],
    [db.collections]
  );
  const filteredDresses = useMemo(() => {
    const q = dressSearch.trim().toLowerCase();
    return db.collections.filter((d) => {
      if (dressCategory !== 'ALL' && d.category !== dressCategory) return false;
      if (dressOrigin !== 'ALL' && d.origin !== dressOrigin) return false;
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.material.toLowerCase().includes(q) &&
        !d.designer.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [db.collections, dressCategory, dressOrigin, dressSearch]);

  const accCategories = useMemo(
    () => ['ALL', ...Array.from(new Set(db.accessories.map((a) => a.category)))],
    [db.accessories]
  );
  const filteredAccessories = useMemo(
    () =>
      accCategory === 'ALL'
        ? db.accessories
        : db.accessories.filter((a) => a.category === accCategory),
    [db.accessories, accCategory]
  );

  const filteredModels = useMemo(
    () =>
      modelGender === 'ALL'
        ? db.models
        : db.models.filter((m) => m.gender === modelGender),
    [db.models, modelGender]
  );

  const inspectDress = useMemo(
    () => db.collections.find((d) => d.id === inspectDressId) || null,
    [db.collections, inspectDressId]
  );
  const inspectAcc = useMemo(
    () => db.accessories.find((a) => a.id === inspectAccId) || null,
    [db.accessories, inspectAccId]
  );
  const compareDresses = useMemo(
    () => db.collections.filter((d) => db.compareList.includes(d.id)),
    [db.collections, db.compareList]
  );
  const wishlistDresses = useMemo(
    () => db.collections.filter((d) => db.wishlist.includes(d.id)),
    [db.collections, db.wishlist]
  );

  const cfg = db.siteConfig;
  const totalBagCount = db.bag.reduce((sum, item) => sum + item.qty, 0);

  if (!session || currentView === 'auth') {
    return (
      <>
        <AuthGate
          db={db}
          onUserLogin={handleUserLogin}
          onUserSignup={handleUserSignup}
          onAdminLogin={handleAdminLogin}
        />
        {toast && (
          <div
            className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-full text-xs font-semibold shadow-2xl ${
              toast.type === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-[#171717] text-[#F8F6F1] border border-[#C6A477]'
            }`}
          >
            {toast.msg}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        cfg={cfg}
        session={session}
        currentView={currentView}
        compareCount={db.compareList.length}
        bagCount={totalBagCount}
        wishlistCount={db.wishlist.length}
        cloudStatus={cloudStatus}
        onNavigate={navigate}
        onSyncPull={() => void syncPull(false)}
        onOpenComparator={() => setComparatorOpen(true)}
        onOpenRefTracker={() => setRefTrackerOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {/* ================= HOME VIEW ================= */}
        {currentView === 'home' && (
          <div>
            {/* Hero */}
            <section className="relative overflow-hidden px-5 md:px-10 pt-10 pb-14 max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <span className="inline-block px-4 py-1.5 rounded-full liquid-pill text-[11px] uppercase tracking-[0.26em] font-bold text-[#9A7343]">
                    {cfg.seasonBadge}
                  </span>
                  <h1
                    className="font-serif leading-[1.03] tracking-tight text-[#171717]"
                    style={{ fontSize: `calc(3.25rem * ${cfg.heroTitleScale})` }}
                  >
                    {cfg.heroTitle}
                  </h1>
                  <p className="text-base text-[#5C564E] max-w-2xl leading-relaxed">
                    {cfg.heroSubtitle}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('collections')}
                      className="px-7 py-3.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C6A477] hover:text-[#171717] transition shadow-lg"
                    >
                      Explore {db.collections.length} Dresses
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('atelier')}
                      className="px-7 py-3.5 rounded-full border border-[#C6A477] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#171717] hover:text-white transition"
                    >
                      Launch Virtual Atelier
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('trends')}
                      className="px-6 py-3.5 rounded-full liquid-pill text-xs font-semibold uppercase tracking-[0.18em]"
                    >
                      2026 Fashion Radar
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative rounded-[var(--card-radius)] overflow-hidden shadow-2xl border border-white/70 aspect-[4/5]">
                    <img
                      src={cfg.heroImage}
                      alt={cfg.brandName}
                      onError={(e) => handleImgError(e, 'saree', cfg.brandName)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-4 left-4 right-4 liquid-glass rounded-2xl p-4 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-[#9A7343]">
                          100% Traceable Zari &amp; Handloom
                        </p>
                        <p className="font-serif text-base text-[#171717]">
                          {cfg.tagline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('about')}
                        className="px-3.5 py-1.5 rounded-full bg-[#171717] text-white text-[10px] uppercase tracking-wider font-semibold"
                      >
                        Showrooms
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Marquee Banner */}
              <div className="mt-10 overflow-hidden rounded-full bg-[#171717] text-[#F8F6F1] py-3 px-6 border border-[#C6A477]/40">
                <div className="flex flex-wrap justify-center md:justify-between gap-4 text-[11px] uppercase tracking-[0.22em] font-semibold">
                  {cfg.marqueeItems.map((item, idx) => (
                    <span key={idx} className="text-[#E5C89B]">
                      ✦ {item}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Featured Dresses Strip */}
            <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                    01 / 2026 Signature Dresses &amp; Sarees
                  </span>
                  <h2 className="font-serif text-3xl md:text-4xl mt-1">
                    Curated Couture Highlights
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('collections')}
                  className="text-xs uppercase tracking-widest font-bold text-[#9A7343] hover:text-[#171717]"
                >
                  View All {db.collections.length} Creations →
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {db.collections.slice(0, 4).map((dress) => (
                  <div
                    key={dress.id}
                    className="bg-white editorial-card border border-[#EAE3D8] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className="relative aspect-[3/4] cursor-pointer overflow-hidden"
                        onClick={() => setInspectDressId(dress.id)}
                      >
                        <img
                          src={dress.image}
                          alt={dress.name}
                          onError={(e) =>
                            handleImgError(e, dress.silhouetteType, dress.name)
                          }
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 text-[#E5C89B] text-[10px] font-bold">
                          ★ {dress.rating}
                        </span>
                      </div>
                      <div className="p-4">
                        <p className="text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                          {dress.category} • {dress.origin}
                        </p>
                        <h3 className="font-serif text-lg mt-1 leading-snug">
                          {dress.name}
                        </h3>
                        <p className="text-xs text-[#6B655D] mt-1 line-clamp-1">
                          {dress.craftedBy}
                        </p>
                        <p className="font-semibold text-base mt-2">
                          ₹{dress.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 pb-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectDressId(dress.id)}
                        className="flex-1 py-2 rounded-full bg-[#171717] text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(dress.id)}
                        className="px-3 py-2 rounded-full border border-[#EAE3D8] text-[11px] hover:border-[#C6A477]"
                      >
                        {db.compareList.includes(dress.id) ? '✓' : '⇄'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Handcrafted Accessories Showcase */}
            <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                    02 / Handcrafted Luxury Vault
                  </span>
                  <h2 className="font-serif text-3xl md:text-4xl mt-1">
                    Heritage Jewellery &amp; Evening Clutches
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('accessories')}
                  className="text-xs uppercase tracking-widest font-bold text-[#9A7343] hover:text-[#171717]"
                >
                  All {db.accessories.length} Accessories →
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {db.accessories.slice(0, 4).map((acc) => (
                  <div
                    key={acc.id}
                    className="bg-white editorial-card border border-[#EAE3D8] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className="h-56 cursor-pointer overflow-hidden"
                        onClick={() => setInspectAccId(acc.id)}
                      >
                        <img
                          src={acc.image}
                          alt={acc.name}
                          onError={(e) =>
                            handleImgError(e, acc.silhouetteType, acc.name)
                          }
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                          {acc.category} • {acc.origin}
                        </p>
                        <h3 className="font-serif text-lg mt-1">{acc.name}</h3>
                        <p className="text-xs text-[#6B655D] mt-1 line-clamp-1">
                          {acc.craftedBy}
                        </p>
                        <p className="font-semibold text-base mt-2">
                          ₹{acc.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 pb-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectAccId(acc.id)}
                        className="flex-1 py-2 rounded-full border border-[#171717] text-[11px] font-semibold uppercase tracking-wider hover:bg-[#171717] hover:text-white transition"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => addAccessoryToBag(acc)}
                        className="px-4 py-2 rounded-full bg-[#C6A477] text-[#171717] text-[11px] font-bold uppercase tracking-wider"
                      >
                        + Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Interactive Charcoal Sketching & Fabric Lab */}
            <SketchLab designers={db.designers} collections={db.collections} />

            {/* Lookbook Preview */}
            <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                    04 / Editorial Lookbook
                  </span>
                  <h2 className="font-serif text-3xl md:text-4xl mt-1">
                    Curated Campaign Gallery
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('gallery')}
                  className="text-xs uppercase tracking-widest font-bold text-[#9A7343]"
                >
                  Open Full Lookbook →
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {db.lookbookGallery.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="relative rounded-3xl overflow-hidden aspect-[4/5] border border-[#EAE3D8] shadow-lg"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => handleImgError(e, 'saree', item.title)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                      <span className="text-[10px] uppercase tracking-widest text-[#E5C89B] font-bold">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-xl mt-0.5">{item.title}</h3>
                      <p className="text-xs text-white/80 mt-1">{item.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= ABOUT, SHOWROOMS & ZARI GUIDE ================= */}
        {currentView === 'about' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto space-y-12">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                  Indian Heritage &amp; Global Couture
                </span>
                <h2 className="font-serif text-4xl md:text-5xl text-[#171717]">
                  The House of {cfg.brandName}
                </h2>
                <p className="text-sm text-[#4B463F] leading-relaxed">
                  Rooted across India’s premier weaving guilds—Kanchipuram, Varanasi, Lucknow, Paithan, and Jaipur—our salons operate exclusively inside India while benchmarking silhouette discipline against the world’s Top 3 Global Fashion Capitals.
                </p>
                <div className="p-6 rounded-3xl bg-white border border-[#C6A477]/50 shadow-sm space-y-2">
                  <h3 className="font-serif text-2xl text-[#9A7343]">
                    {cfg.zariHeading}
                  </h3>
                  <p className="text-sm text-[#4B463F] leading-relaxed">
                    {cfg.zariExplanation}
                  </p>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-3xl overflow-hidden shadow-2xl border border-[#EAE3D8] aspect-[4/3]">
                  <img
                    src={cfg.aboutHeroImage}
                    alt="ÉLORA Heritage"
                    onError={(e) => handleImgError(e, 'saree', 'Heritage')}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Indian Showrooms Only */}
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                100% Indian Flagship Network
              </span>
              <h3 className="font-serif text-3xl mt-1 mb-6">
                Official Indian Showrooms &amp; Salons
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {db.indianShowrooms.map((sh) => (
                  <div
                    key={sh.id}
                    className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-2"
                  >
                    <span className="text-[10px] uppercase tracking-widest text-[#9A7343] font-bold">
                      {sh.state}
                    </span>
                    <h4 className="font-serif text-xl text-[#171717]">{sh.city}</h4>
                    <p className="text-xs font-semibold text-[#171717]">{sh.specialty}</p>
                    <p className="text-xs text-[#6B655D]">{sh.address}</p>
                    <p className="text-[11px] text-[#7A6F64] pt-2 border-t border-[#EAE3D8]">
                      {sh.hours}
                      <br />
                      {sh.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top 3 Global Fashion Capitals (Separate Section) */}
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                Separate Trend &amp; Textile Benchmarks
              </span>
              <h3 className="font-serif text-3xl mt-1 mb-6">
                Top 3 Global Fashion Countries
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                {db.topCountries.map((cnt) => (
                  <div
                    key={cnt.id}
                    className="bg-[#171717] text-[#F8F6F1] rounded-3xl p-6 border border-[#C6A477]/40 space-y-2"
                  >
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#C6A477] font-bold">
                      Rank #{cnt.rank} • {cnt.country}
                    </span>
                    <h4 className="font-serif text-2xl">{cnt.capitalTitle}</h4>
                    <p className="text-xs text-white/80 leading-relaxed">{cnt.influence}</p>
                    <p className="text-[11px] text-[#E5C89B] pt-2 border-t border-white/15">
                      Signature Textiles: {cnt.signatureTextiles}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= 22 DRESSES COLLECTIONS ================= */}
        {currentView === 'collections' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#EAE3D8]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                  Rebuilt 2026 Couture Archive ({filteredDresses.length} of {db.collections.length})
                </span>
                <h2 className="font-serif text-4xl mt-1">
                  Bridal Sarees, Lehengas, Gowns &amp; Sherwanis
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={dressSearch}
                  onChange={(e) => setDressSearch(e.target.value)}
                  placeholder="Filter by fabric, designer, title..."
                  className="px-4 py-2 rounded-full border border-[#EAE3D8] bg-white text-xs w-56"
                />
                <select
                  value={dressOrigin}
                  onChange={(e) => setDressOrigin(e.target.value)}
                  className="px-4 py-2 rounded-full border border-[#EAE3D8] bg-white text-xs"
                >
                  {dressOrigins.map((orig) => (
                    <option key={orig} value={orig}>
                      Origin: {orig}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {dressCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDressCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition ${
                    dressCategory === cat
                      ? 'bg-[#171717] text-white'
                      : 'bg-white border border-[#EAE3D8] text-[#171717] hover:border-[#C6A477]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDresses.map((dress) => {
                const wishlisted = db.wishlist.includes(dress.id);
                const compared = db.compareList.includes(dress.id);
                return (
                  <div
                    key={dress.id}
                    className="bg-white editorial-card border border-[#EAE3D8] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className="relative aspect-[3/4] cursor-pointer overflow-hidden"
                        onClick={() => setInspectDressId(dress.id)}
                      >
                        <img
                          src={dress.image}
                          alt={dress.name}
                          onError={(e) =>
                            handleImgError(e, dress.silhouetteType, dress.name)
                          }
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                        <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
                          <span className="px-2.5 py-1 rounded-full bg-black/75 text-[#E5C89B] text-[10px] font-bold">
                            {dress.sku} • ★ {dress.rating}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(dress.id);
                            }}
                            className="w-8 h-8 rounded-full bg-white/90 text-[#171717] flex items-center justify-center text-sm"
                          >
                            {wishlisted ? '♥' : '♡'}
                          </button>
                        </div>
                      </div>
                      <div className="p-5 space-y-2">
                        <p className="text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                          {dress.category} • {dress.origin}
                        </p>
                        <h3 className="font-serif text-xl leading-snug">{dress.name}</h3>
                        <p className="text-xs text-[#4B463F]">
                          <strong>Crafted By:</strong> {dress.craftedBy}
                        </p>
                        <p className="text-xs text-[#6B655D]">
                          <strong>Material:</strong> {dress.material}
                        </p>
                        <p className="text-xs text-[#6B655D]">
                          <strong>2026 Following:</strong> {dress.trendFollower}
                        </p>
                        <div className="pt-2 flex items-baseline justify-between">
                          <span className="font-serif text-xl font-semibold">
                            ₹{dress.price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[11px] text-[#7A6F64]">
                            {dress.craftHours} craft hrs
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectDressId(dress.id)}
                        className="flex-1 py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
                      >
                        Inspect &amp; Buy
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(dress.id)}
                        className={`px-3.5 py-2.5 rounded-full border text-xs font-semibold ${
                          compared
                            ? 'bg-[#C6A477] text-[#171717] border-[#C6A477]'
                            : 'border-[#EAE3D8] text-[#171717]'
                        }`}
                      >
                        {compared ? '✓ Compared' : '⇄ Compare'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= 10 HANDCRAFTED ACCESSORIES ================= */}
        {currentView === 'accessories' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#EAE3D8]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                  Handcrafted Indian Jewellery &amp; Luxury Clutches ({db.accessories.length})
                </span>
                <h2 className="font-serif text-4xl mt-1">Couture Accessories Vault</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {accCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAccCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      accCategory === cat
                        ? 'bg-[#171717] text-white'
                        : 'bg-white border border-[#EAE3D8]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAccessories.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-white editorial-card border border-[#EAE3D8] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="h-72 cursor-pointer overflow-hidden"
                      onClick={() => setInspectAccId(acc.id)}
                    >
                      <img
                        src={acc.image}
                        alt={acc.name}
                        onError={(e) =>
                          handleImgError(e, acc.silhouetteType, acc.name)
                        }
                        className="w-full h-full object-cover hover:scale-105 transition duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                        {acc.sku} • {acc.category} • {acc.origin}
                      </span>
                      <h3 className="font-serif text-xl">{acc.name}</h3>
                      <p className="text-xs text-[#4B463F]">
                        <strong>Crafted By:</strong> {acc.craftedBy}
                      </p>
                      <p className="text-xs text-[#6B655D]">{acc.material}</p>
                      <p className="font-serif text-xl font-semibold pt-1">
                        ₹{acc.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectAccId(acc.id)}
                      className="flex-1 py-2.5 rounded-full border border-[#171717] text-xs font-semibold uppercase tracking-wider hover:bg-[#171717] hover:text-white transition"
                    >
                      Inspect Piece
                    </button>
                    <button
                      type="button"
                      onClick={() => addAccessoryToBag(acc)}
                      className="px-5 py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
                    >
                      Add to Bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= 8 TOP RUNWAY MODELS ================= */}
        {currentView === 'models' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#EAE3D8]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                  ÉLORA Roster ({db.models.length} Principal Models)
                </span>
                <h2 className="font-serif text-4xl mt-1">Runway &amp; Editorial Models</h2>
              </div>
              <div className="flex gap-2">
                {['ALL', 'Female', 'Male'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setModelGender(g)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      modelGender === g
                        ? 'bg-[#171717] text-white'
                        : 'bg-white border border-[#EAE3D8]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredModels.map((model) => (
                <div
                  key={model.id}
                  onClick={() => setInspectModel(model)}
                  className="bg-white editorial-card border border-[#EAE3D8] overflow-hidden cursor-pointer group"
                >
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <img
                      src={model.photo}
                      alt={model.name}
                      onError={(e) => handleImgError(e, 'gown', model.name)}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/75 text-[#E5C89B] text-[10px] font-bold uppercase">
                      {model.height} • {model.location}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif text-xl">{model.name}</h3>
                    <p className="text-xs text-[#9A7343] font-medium mt-0.5">
                      {model.speciality}
                    </p>
                    <p className="text-xs text-[#6B655D] mt-2 line-clamp-2">{model.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= 6 MASTER DESIGNERS ================= */}
        {currentView === 'designers' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="mb-8 pb-6 border-b border-[#EAE3D8]">
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                Couture Direction ({db.designers.length} Master Houses)
              </span>
              <h2 className="font-serif text-4xl mt-1">Master Indian Designers</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {db.designers.map((des) => (
                <div
                  key={des.id}
                  className="bg-white editorial-card border border-[#EAE3D8] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="grid grid-cols-2 h-60 gap-0.5 bg-[#EAE3D8]">
                      <img
                        src={des.photo}
                        alt={des.name}
                        onError={(e) => handleImgError(e, 'saree', des.name)}
                        className="w-full h-full object-cover"
                      />
                      <img
                        src={des.finishedImage}
                        alt={des.signatureCollection}
                        onError={(e) =>
                          handleImgError(e, 'lehenga', des.signatureCollection)
                        }
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="text-[10px] uppercase tracking-widest text-[#9A7343] font-bold">
                        {des.atelier} • {des.experience}
                      </span>
                      <h3 className="font-serif text-2xl">{des.name}</h3>
                      <p className="text-xs font-semibold text-[#171717]">{des.title}</p>
                      <p className="text-xs text-[#4B463F] leading-relaxed">{des.bio}</p>
                      <p className="text-xs italic text-[#7A6F64] pt-2 border-t border-[#EAE3D8]">
                        &ldquo;{des.vision}&rdquo;
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <span className="inline-block px-3 py-1.5 rounded-full bg-[#FAF8F4] border border-[#EAE3D8] text-[10px] font-bold uppercase tracking-wider text-[#9A7343]">
                      Signature: {des.signatureCollection}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= VIRTUAL ATELIER ================= */}
        {currentView === 'atelier' && (
          <VirtualAtelier
            collections={db.collections}
            accessories={db.accessories}
            initialDressId={atelierPreselectId}
            onOpenGuide={() => setGuideMode('atelier')}
            onReserveLook={handleReserveAtelierLook}
            onInspectDress={(id) => setInspectDressId(id)}
          />
        )}

        {/* ================= 2026 FASHION RADAR ================= */}
        {currentView === 'trends' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#EAE3D8]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                  Runway &amp; Textile Momentum Index
                </span>
                <h2 className="font-serif text-4xl mt-1">2026 Fashion Radar</h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideMode('radar')}
                className="self-start md:self-auto px-5 py-2.5 rounded-full border border-[#C6A477] text-xs uppercase tracking-widest font-semibold hover:bg-[#171717] hover:text-white transition"
              >
                ? What Is 2026 Radar
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-10">
              {db.trends.map((tr) => (
                <div
                  key={tr.id}
                  className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-widest text-[#9A7343] font-bold">
                      {tr.city}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#171717] text-[#E5C89B] text-xs font-bold">
                      {tr.momentum}% Momentum
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#171717]">{tr.title}</h3>
                  <div className="w-full h-2.5 rounded-full bg-[#EAE3D8] overflow-hidden">
                    <div
                      className="h-full bg-[#C6A477] rounded-full"
                      style={{ width: `${tr.momentum}%` }}
                    />
                  </div>
                  <p className="text-xs font-semibold text-[#171717]">
                    Key Textile: {tr.fabric}
                  </p>
                  <p className="text-xs text-[#5C564E] leading-relaxed">{tr.note}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= READ-ONLY LOOKBOOK GALLERY ================= */}
        {currentView === 'gallery' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#EAE3D8]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                  View-Only Editorial Archive ({db.lookbookGallery.length} Plates)
                </span>
                <h2 className="font-serif text-4xl mt-1">
                  2026 Couture Lookbook Gallery
                </h2>
              </div>
              <span className="px-4 py-2 rounded-full liquid-pill text-[11px] uppercase tracking-wider font-semibold text-[#7A6F64]">
                Managed Exclusively by Executive Admin
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {db.lookbookGallery.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#EAE3D8] shadow-md"
                >
                  <div className="aspect-[4/5] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => handleImgError(e, 'saree', item.title)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-[10px] uppercase tracking-widest text-[#9A7343] font-bold">
                      {item.category} • {item.author}
                    </span>
                    <h3 className="font-serif text-2xl mt-1">{item.title}</h3>
                    <p className="text-xs text-[#5C564E] mt-1">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= USER PROFILE SANCTUARY ================= */}
        {currentView === 'profile' && currentUser && (
          <section className="py-12 px-5 md:px-10 max-w-6xl mx-auto">
            <div className="mb-8 pb-6 border-b border-[#EAE3D8]">
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                Sanctuary ID: {currentUser.refNo}
              </span>
              <h2 className="font-serif text-4xl mt-1">{cfg.userPageTitle}</h2>
              <p className="text-sm text-[#5C564E] mt-1">{cfg.userPageWelcome}</p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
              {/* Profile Photo & Identity */}
              <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4">
                <div className="aspect-square rounded-2xl overflow-hidden border border-[#EAE3D8]">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    onError={(e) => handleImgError(e, 'gown', currentUser.name)}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-2xl">{currentUser.name}</h3>
                  <p className="text-xs text-[#7A6F64]">{currentUser.email}</p>
                  <p className="text-xs text-[#9A7343] font-semibold mt-1">
                    Showroom: {currentUser.city}
                  </p>
                </div>
                <label className="block w-full text-center py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-[#C6A477] hover:text-[#171717] transition">
                  Upload New Profile Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const dataUrl = await compressImageFile(file);
                      updateDb(`Updated avatar for ${currentUser.email}`, (prev) => ({
                        ...prev,
                        users: prev.users.map((u) =>
                          u.email.toLowerCase() === currentUser.email.toLowerCase()
                            ? { ...u, avatar: dataUrl }
                            : u
                        ),
                      }));
                      showToast('Profile photo updated & synced across devices.');
                    }}
                  />
                </label>
              </div>

              {/* Measurements & User Bookings */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif text-2xl">Bespoke Tailoring Measurements</h3>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="text-xs underline text-[#9A7343]"
                    >
                      Size Chart
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4 text-xs">
                    {(['bust', 'waist', 'hips', 'shoulder', 'height', 'fitNote'] as const).map(
                      (field) => (
                        <div key={field}>
                          <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
                            {field}
                          </label>
                          <input
                            type="text"
                            value={
                              measDraft[field] ||
                              currentUser.measurements?.[field] ||
                              ''
                            }
                            onChange={(e) =>
                              setMeasDraft((prev) => ({
                                ...prev,
                                [field]: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                          />
                        </div>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateDb(`Saved measurements for ${currentUser.email}`, (prev) => ({
                        ...prev,
                        users: prev.users.map((u) =>
                          u.email.toLowerCase() === currentUser.email.toLowerCase()
                            ? {
                                ...u,
                                measurements: {
                                  bust: measDraft.bust || u.measurements?.bust,
                                  waist: measDraft.waist || u.measurements?.waist,
                                  hips: measDraft.hips || u.measurements?.hips,
                                  shoulder:
                                    measDraft.shoulder || u.measurements?.shoulder,
                                  height: measDraft.height || u.measurements?.height,
                                  fitNote:
                                    measDraft.fitNote || u.measurements?.fitNote,
                                },
                              }
                            : u
                        ),
                      }));
                      showToast('Bespoke tailoring measurements saved.');
                    }}
                    className="mt-4 px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
                  >
                    Save Measurements
                  </button>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm">
                  <h3 className="font-serif text-2xl mb-4">
                    Your Reference IDs &amp; Fittings
                  </h3>
                  <div className="space-y-3">
                    {db.references.map((r) => (
                      <div
                        key={r.refNo}
                        className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#EAE3D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-serif text-base font-semibold">
                            {r.refNo}
                          </span>{' '}
                          <span className="text-[#9A7343] font-bold">
                            • {r.category}
                          </span>
                          <p className="text-[#4B463F] mt-0.5">{r.subject}</p>
                        </div>
                        <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#171717] text-[#E5C89B] text-[10px] font-bold uppercase">
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= CONTACT, BOOKING & TALENT CASTING ================= */}
        {currentView === 'contact' && (
          <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
            <div className="mb-8 pb-6 border-b border-[#EAE3D8]">
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
                Private Salons • {cfg.address}
              </span>
              <h2 className="font-serif text-4xl mt-1">
                Book Fitting Consultation &amp; Talent Casting
              </h2>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Salon Consultation Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const refNo = `ELR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
                  const rec: ReferenceBooking = {
                    refNo,
                    category: 'Bridal Trial & Fitting',
                    name: bookingForm.name || session.name,
                    email: bookingForm.email || session.email,
                    phone: bookingForm.phone || session.phone,
                    subject: `${bookingForm.city} — ${
                      bookingForm.interest || 'Private Couture Appointment'
                    }`,
                    details: `Preferred Date: ${bookingForm.date || 'Flexible'} | Notes: ${
                      bookingForm.notes
                    }`,
                    status: 'Appointment Confirmed',
                    createdAt: new Date().toISOString().slice(0, 10),
                  };
                  updateDb(`Booked salon trial ${refNo}`, (prev) => ({
                    ...prev,
                    references: [rec, ...prev.references],
                  }));
                  setRefTrackerOpen(true);
                  showToast(`Appointment locked with Reference ID ${refNo}`);
                }}
                className="bg-white rounded-3xl p-6 md:p-8 border border-[#EAE3D8] shadow-sm space-y-4"
              >
                <h3 className="font-serif text-2xl">
                  1. Reserve Indian Salon Consultation
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    required
                    value={bookingForm.name || session.name}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Client Full Name"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <input
                    type="email"
                    required
                    value={bookingForm.email || session.email}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="Client Email"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <input
                    type="tel"
                    value={bookingForm.phone}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="Phone (+91 ...)"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <select
                    value={bookingForm.city}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, city: e.target.value }))
                    }
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  >
                    {db.indianShowrooms.map((s) => (
                      <option key={s.id} value={s.city}>
                        {s.city}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={bookingForm.interest}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, interest: e.target.value }))
                    }
                    placeholder="Dress SKU or Collection Interest"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <input
                    type="date"
                    value={bookingForm.date}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, date: e.target.value }))
                    }
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Preferred drape, jewellery matching, ceremony timeline..."
                  className="w-full px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4] text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#C6A477] hover:text-[#171717] transition"
                >
                  Confirm Consultation &amp; Generate ELR-2026 ID
                </button>
              </form>

              {/* Talent / Designer Application */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const refNo = `ELR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
                  const app: TalentApplication = {
                    id: `APP-${Date.now()}`,
                    refNo,
                    role: talentForm.role,
                    name: talentForm.name,
                    ageOrBrand: talentForm.ageOrBrand,
                    location: talentForm.location,
                    email: talentForm.email,
                    phone: talentForm.phone,
                    photo: talentForm.photo || db.models[0]?.photo || '',
                    bio: talentForm.bio,
                    status: 'Shortlisted — Casting Board',
                    submittedAt: new Date().toISOString().slice(0, 10),
                  };
                  updateDb(`Talent submission ${refNo}`, (prev) => ({
                    ...prev,
                    applications: [app, ...prev.applications],
                  }));
                  showToast(`Portfolio submitted to Admin board (${refNo}).`);
                }}
                className="bg-white rounded-3xl p-6 md:p-8 border border-[#EAE3D8] shadow-sm space-y-4"
              >
                <h3 className="font-serif text-2xl">
                  2. Runway Model &amp; Artisan Designer Casting
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <select
                    value={talentForm.role}
                    onChange={(e) =>
                      setTalentForm((p) => ({
                        ...p,
                        role: e.target.value as 'Model' | 'Designer',
                      }))
                    }
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  >
                    <option value="Model">Runway Model</option>
                    <option value="Designer">Couture Designer / Textile Guild</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={talentForm.name}
                    onChange={(e) =>
                      setTalentForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Applicant Full Name"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <input
                    type="text"
                    required
                    value={talentForm.ageOrBrand}
                    onChange={(e) =>
                      setTalentForm((p) => ({ ...p, ageOrBrand: e.target.value }))
                    }
                    placeholder="Age / Height or Label Name"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <input
                    type="text"
                    value={talentForm.location}
                    onChange={(e) =>
                      setTalentForm((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="City (Mumbai, Bengaluru, Chennai...)"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <input
                    type="email"
                    required
                    value={talentForm.email}
                    onChange={(e) =>
                      setTalentForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="Portfolio Email"
                    className="px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                  <label className="px-4 py-3 rounded-xl border border-dashed border-[#C6A477] bg-[#FAF8F4] cursor-pointer text-center font-semibold text-[#9A7343]">
                    {talentForm.photo ? '✓ Portrait Attached' : 'Upload Comp Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const dataUrl = await compressImageFile(f);
                        setTalentForm((p) => ({ ...p, photo: dataUrl }));
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  required
                  value={talentForm.bio}
                  onChange={(e) =>
                    setTalentForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  placeholder="Experience, craft lineage, runway credits..."
                  className="w-full px-4 py-3 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4] text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full border border-[#171717] text-[#171717] text-xs font-bold uppercase tracking-widest hover:bg-[#171717] hover:text-white transition"
                >
                  Submit Portfolio to Executive Admin
                </button>
              </form>
            </div>
          </section>
        )}

        {/* ================= EXECUTIVE ADMIN CMS ================= */}
        {currentView === 'admin' && session.role === 'admin' && (
          <AdminCms
            db={db}
            undoCount={undoStack.length}
            cloudStatus={cloudStatus}
            onUpdateDb={updateDb}
            onUndo={handleUndo}
            onFactoryReset={handleFactoryReset}
            onSyncPull={() => void syncPull(false)}
            onSyncPush={() => void syncPush(db, false)}
            onNavigate={navigate}
            onLogout={handleLogout}
            onToast={showToast}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#171717] text-[#F8F6F1] py-10 px-5 md:px-10 border-t border-[#C6A477]/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-serif text-xl tracking-[0.25em] text-[#C6A477]">
              {cfg.brandName}
            </p>
            <p className="text-white/60 mt-1">
              {cfg.domain} • {cfg.address}
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-white/75">
            <button type="button" onClick={() => navigate('collections')} className="hover:text-[#C6A477]">
              Collections ({db.collections.length})
            </button>
            <button type="button" onClick={() => navigate('accessories')} className="hover:text-[#C6A477]">
              Accessories ({db.accessories.length})
            </button>
            <button type="button" onClick={() => navigate('about')} className="hover:text-[#C6A477]">
              Indian Showrooms
            </button>
            <button type="button" onClick={() => setRefTrackerOpen(true)} className="hover:text-[#C6A477]">
              Track ELR-2026 ID
            </button>
          </div>
        </div>
      </footer>

      {/* Global Overlays, Modals & Drawers */}
      <DressInspectModal
        dress={inspectDress}
        isWishlisted={inspectDress ? db.wishlist.includes(inspectDress.id) : false}
        isCompared={inspectDress ? db.compareList.includes(inspectDress.id) : false}
        onClose={() => setInspectDressId(null)}
        onAddToBag={addDressToBag}
        onToggleWishlist={toggleWishlist}
        onToggleCompare={toggleCompare}
        onStyleInAtelier={(id) => {
          setInspectDressId(null);
          setAtelierPreselectId(id);
          navigate('atelier');
        }}
        onBookFitting={(d) => {
          setInspectDressId(null);
          setBookingForm((p) => ({
            ...p,
            interest: `${d.sku} — ${d.name}`,
          }));
          navigate('contact');
        }}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      <AccessoryInspectModal
        accessory={inspectAcc}
        onClose={() => setInspectAccId(null)}
        onAddAccessoryToBag={addAccessoryToBag}
      />

      <ModelCompCardModal
        model={inspectModel}
        onClose={() => setInspectModel(null)}
      />

      <ComparatorModal
        open={comparatorOpen}
        dresses={compareDresses}
        onClose={() => setComparatorOpen(false)}
        onRemoveDress={toggleCompare}
        onInspectDress={(id) => setInspectDressId(id)}
      />

      <GuidePopupModal
        mode={guideMode}
        cfg={cfg}
        onClose={() => setGuideMode(null)}
      />

      <RefTrackerModal
        open={refTrackerOpen}
        references={db.references}
        onClose={() => setRefTrackerOpen(false)}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <SearchModal
        open={searchOpen}
        collections={db.collections}
        accessories={db.accessories}
        onClose={() => setSearchOpen(false)}
        onInspectDress={(id) => setInspectDressId(id)}
        onInspectAccessory={(id) => setInspectAccId(id)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        items={wishlistDresses}
        onClose={() => setWishlistOpen(false)}
        onRemove={toggleWishlist}
        onInspect={(id) => setInspectDressId(id)}
      />

      <BagDrawer
        open={bagOpen}
        bag={db.bag}
        collections={db.collections}
        accessories={db.accessories}
        defaultCity={currentUser?.city || 'Bengaluru Flagship'}
        cities={db.indianShowrooms.map((s) => s.city)}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleBagQty}
        onCheckout={handleBagCheckout}
      />

      <WhatsAppConciergeButton brandName={cfg.brandName} />

      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-full text-xs font-semibold shadow-2xl ${
            toast.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-[#171717] text-[#F8F6F1] border border-[#C6A477]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
