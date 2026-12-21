import React, { useState } from 'react';
import { Columns2, Hash, Heart, LogOut, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { resolveBackendTarget } from '../services/cloudSync';
import type { AuthSession, PageView, SiteConfig } from '../types';

interface NavbarProps {
  cfg: SiteConfig;
  session: AuthSession;
  currentView: PageView;
  compareCount: number;
  bagCount: number;
  wishlistCount: number;
  cloudStatus: 'live' | 'syncing' | 'error' | 'local';
  onNavigate: (view: PageView) => void;
  onSyncPull: () => void;
  onOpenComparator: () => void;
  onOpenRefTracker: () => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onOpenWishlist: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { view: PageView; label: string }[] = [
  { view: 'home', label: 'Home' },
  { view: 'about', label: 'Maison' },
  { view: 'collections', label: 'Dresses' },
  { view: 'accessories', label: 'Accessories' },
  { view: 'models', label: 'Models' },
  { view: 'designers', label: 'Designers' },
  { view: 'atelier', label: 'Virtual Atelier' },
  { view: 'trends', label: '2026 Radar' },
  { view: 'gallery', label: 'Lookbook' },
  { view: 'contact', label: 'Contact' }
];

export const Navbar: React.FC<NavbarProps> = ({
  cfg,
  session,
  currentView,
  compareCount,
  bagCount,
  wishlistCount,
  cloudStatus,
  onNavigate,
  onSyncPull,
  onOpenComparator,
  onOpenRefTracker,
  onOpenSearch,
  onOpenBag,
  onOpenWishlist,
  onLogout
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const backendTarget = resolveBackendTarget(cfg);
  const dotClass =
    cloudStatus === 'live'
      ? 'bg-emerald-500 animate-pulse'
      : cloudStatus === 'syncing'
        ? 'bg-amber-400 animate-ping'
        : cloudStatus === 'error'
          ? 'bg-red-500'
          : 'bg-emerald-500';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none px-2.5 sm:px-6 pt-3">
      <div className="max-w-[1440px] mx-auto liquid-glass rounded-[2rem] px-3.5 sm:px-7 h-16 sm:h-20 flex items-center justify-between gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-left shrink-0"
        >
          <span className="font-playfair text-xl sm:text-[26px] tracking-[0.24em] sm:tracking-[0.32em] font-normal text-obsidian block leading-none uppercase">
            {cfg.brandName}
          </span>
          <span className="hidden sm:block text-[8px] sm:text-[9px] tracking-[0.2em] uppercase text-obsidian/70 mt-1.5">
            {cfg.brandSubline}
          </span>
        </button>

        <nav className="hidden xl:flex items-center gap-1 text-[11px] tracking-[0.12em] uppercase font-medium">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`px-3 py-1.5 rounded-full transition ${
                currentView === item.view ? 'bg-obsidian text-champagne' : 'hover:bg-white/75'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onSyncPull}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-full liquid-pill text-[9px] tracking-[0.12em] uppercase font-semibold hover:bg-obsidian hover:text-champagne transition"
            title={`Sync with ${backendTarget.label}`}
          >
            <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            <span>
              {cloudStatus === 'live'
                ? backendTarget.kind === 'ec2'
                  ? 'EC2 Live'
                  : 'AWS Live'
                : cloudStatus === 'syncing'
                  ? 'Syncing'
                  : 'Local'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenComparator}
            className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-full liquid-pill text-[10px] tracking-[0.12em] uppercase font-semibold hover:bg-obsidian hover:text-champagne transition"
          >
            <Columns2 className="w-3.5 h-3.5 text-champagneDark" />
            <span>Compare ({compareCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenRefTracker}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full liquid-pill text-[10px] tracking-[0.12em] uppercase font-semibold hover:bg-obsidian hover:text-champagne transition"
          >
            <Hash className="w-3.5 h-3.5 text-champagneDark" />
            <span>Ref ID</span>
          </button>

          <button type="button" onClick={onOpenSearch} className="p-2 sm:p-2.5 rounded-full liquid-pill hover:scale-105 transition">
            <Search className="w-4 h-4" />
          </button>

          <button type="button" onClick={onOpenBag} className="relative p-2 sm:p-2.5 rounded-full liquid-pill hover:scale-105 transition">
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-champagne text-obsidian text-[10px] font-bold flex items-center justify-center">
              {bagCount}
            </span>
          </button>

          <button type="button" onClick={onOpenWishlist} className="relative p-2 sm:p-2.5 rounded-full liquid-pill hover:scale-105 transition">
            <Heart className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-obsidian text-champagne text-[10px] font-bold flex items-center justify-center">
              {wishlistCount}
            </span>
          </button>

          {session.role === 'admin' ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="px-3 py-2 rounded-full bg-obsidian text-champagne text-[10px] sm:text-[11px] font-bold uppercase tracking-wider hover:bg-champagne hover:text-obsidian transition"
              >
                Admin CMS
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-full liquid-pill text-[10px] font-semibold uppercase tracking-wider hover:bg-obsidian hover:text-champagne transition"
              >
                Account
              </button>
              <button type="button" onClick={onLogout} className="p-2 rounded-full liquid-pill hover:text-red-600">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-semibold transition ${
                  currentView === 'profile'
                    ? 'bg-obsidian text-champagne'
                    : 'liquid-pill hover:bg-obsidian hover:text-champagne'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                <span className="max-w-[95px] truncate">My Account</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-2.5 py-2 rounded-full bg-obsidian text-champagne hover:bg-red-600 hover:text-white text-[10px] uppercase font-semibold flex items-center gap-1 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Exit</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-full liquid-pill"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden max-w-[1440px] mx-auto mt-2 liquid-glass rounded-3xl p-4 shadow-2xl pointer-events-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tracking-[0.12em] uppercase font-medium">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => {
                  onNavigate(item.view);
                  setMobileOpen(false);
                }}
                className="text-left py-3 px-4 rounded-2xl bg-white/75 hover:bg-white"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onNavigate('profile');
                setMobileOpen(false);
              }}
              className="text-left py-3 px-4 rounded-2xl bg-white/75 hover:bg-white font-bold"
            >
              My Account &amp; Orders
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenComparator();
                setMobileOpen(false);
              }}
              className="text-left py-3 px-4 rounded-2xl bg-mist text-obsidian"
            >
              Compare Dresses
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenRefTracker();
                setMobileOpen(false);
              }}
              className="text-left py-3 px-4 rounded-2xl bg-mist text-obsidian"
            >
              Track Ref ID
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
