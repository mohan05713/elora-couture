import React, { useState } from 'react';
import { LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import type { EloraDatabase } from '../types';
import { getLiveWaterfallPhotos, handleImgError } from '../utils/media';

interface AuthGateProps {
  db: EloraDatabase;
  onUserLogin: (email: string, pass: string) => void;
  onUserSignup: (name: string, email: string, pass: string) => void;
  onAdminLogin: (adminId: string, pass: string) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  db,
  onUserLogin,
  onUserSignup,
  onAdminLogin
}) => {
  const [tab, setTab] = useState<'user' | 'signup' | 'admin'>('user');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [adminId, setAdminId] = useState('');
  const [adminPass, setAdminPass] = useState('');

  const cfg = db.siteConfig;
  const imgs = getLiveWaterfallPhotos(db);
  const col1 = [...imgs.slice(0, 4), ...imgs.slice(0, 4)];
  const col2 = [...imgs.slice(4, 8), ...imgs.slice(4, 8)];
  const col3 = [...imgs.slice(8, 12), ...imgs.slice(8, 12)];
  const col4 = [...imgs.slice(12, 16), ...imgs.slice(12, 16)];
  const col5 = [...imgs.slice(16, 20), ...imgs.slice(16, 20)];

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-6 overflow-hidden bg-obsidian">
      <div
        style={{ opacity: (cfg.waterfallOpacity ?? 95) / 100 }}
        className="absolute inset-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5 p-2.5 sm:p-3.5 pointer-events-none select-none overflow-hidden"
      >
        <div className="flex flex-col gap-3.5 animate-waterfall-up-1">
          {col1.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <img src={src} onError={(e) => handleImgError(e, 'saree', cfg.brandName)} alt="" className="w-full h-full object-cover object-top" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3.5 animate-waterfall-down-1">
          {col2.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <img src={src} onError={(e) => handleImgError(e, 'gown', cfg.brandName)} alt="" className="w-full h-full object-cover object-top" />
            </div>
          ))}
        </div>
        <div className="hidden sm:flex flex-col gap-3.5 animate-waterfall-up-2">
          {col3.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <img src={src} onError={(e) => handleImgError(e, 'suit', cfg.brandName)} alt="" className="w-full h-full object-cover object-top" />
            </div>
          ))}
        </div>
        <div className="hidden lg:flex flex-col gap-3.5 animate-waterfall-down-2">
          {col4.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <img src={src} onError={(e) => handleImgError(e, 'lehenga', cfg.brandName)} alt="" className="w-full h-full object-cover object-top" />
            </div>
          ))}
        </div>
        <div className="hidden lg:flex flex-col gap-3.5 animate-waterfall-up-3">
          {col5.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <img src={src} onError={(e) => handleImgError(e, 'jewellery', cfg.brandName)} alt="" className="w-full h-full object-cover object-top" />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,15,20,0.42)_0%,rgba(15,15,20,0.16)_60%,rgba(15,15,20,0.36)_100%)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-[368px] rounded-[26px] frozen-glass-card p-5 sm:p-6 text-white">
        <div className="text-center mb-4">
          <h1 className="font-poppins text-2xl tracking-[0.28em] font-light text-white uppercase pl-[0.28em]">
            {cfg.brandName}
          </h1>
          <p className="font-poppins text-[9px] tracking-[0.26em] uppercase text-white/75 mt-1 pl-[0.26em]">
            {cfg.brandSubline}
          </p>
          <p className="font-cormorant italic text-base text-white/90 mt-2">
            {tab === 'admin' ? cfg.authAdminSubtitle : tab === 'signup' ? cfg.authSignupSubtitle : cfg.authLoginSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/10 border border-white/20 text-[11px] mb-4">
          <button
            type="button"
            onClick={() => setTab('user')}
            className={`py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition ${
              tab === 'user' ? 'bg-white/25 text-white font-semibold border border-white/60' : 'text-white/75 hover:bg-white/10'
            }`}
          >
            <LogIn className="w-3 h-3" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('signup')}
            className={`py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition ${
              tab === 'signup' ? 'bg-white/25 text-white font-semibold border border-white/60' : 'text-white/75 hover:bg-white/10'
            }`}
          >
            <UserPlus className="w-3 h-3" />
            <span>Sign Up</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('admin')}
            className={`py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition ${
              tab === 'admin' ? 'bg-white/25 text-white font-semibold border border-white/60' : 'text-white/75 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Admin</span>
          </button>
        </div>

        {tab === 'admin' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAdminLogin(adminId, adminPass);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-white/80 mb-1">Administrator ID</label>
              <input
                type="text"
                required
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder="Enter administrator ID"
                className="w-full frozen-input rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-white/80 mb-1">Security Password</label>
              <input
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Enter security password"
                className="w-full frozen-input rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-white/65">Only Admin can edit dresses, accessories, models, designers & lookbook photos.</p>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-white/90 text-obsidian hover:bg-champagne font-medium text-[11px] tracking-[0.18em] uppercase transition shadow-md"
            >
              Access Executive CMS →
            </button>
          </form>
        )}

        {tab === 'signup' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (signupPass !== signupConfirm) return;
              onUserSignup(signupName, signupEmail, signupPass);
            }}
            className="space-y-2.5"
          >
            <div>
              <label className="block text-[10px] tracking-[0.16em] uppercase text-white/80 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full frozen-input rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.16em] uppercase text-white/80 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full frozen-input rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] tracking-[0.16em] uppercase text-white/80 mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={signupPass}
                  onChange={(e) => setSignupPass(e.target.value)}
                  placeholder="Create"
                  className="w-full frozen-input rounded-xl px-3 py-2 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.16em] uppercase text-white/80 mb-1">Confirm</label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={signupConfirm}
                  onChange={(e) => setSignupConfirm(e.target.value)}
                  placeholder="Repeat"
                  className="w-full frozen-input rounded-xl px-3 py-2 text-xs focus:outline-none"
                />
              </div>
            </div>
            {signupConfirm && (
              <p className={`text-[10px] ${signupPass === signupConfirm ? 'text-emerald-300' : 'text-red-300'}`}>
                {signupPass === signupConfirm ? '✓ Passwords match.' : '✕ Passwords do not match.'}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-white/90 text-obsidian hover:bg-champagne font-medium text-[11px] tracking-[0.18em] uppercase transition shadow-md"
            >
              {cfg.authSignUpBtnText}
            </button>
          </form>
        )}

        {tab === 'user' && (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUserLogin(loginEmail, loginPass);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-[10px] tracking-[0.18em] uppercase text-white/80 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full frozen-input rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.18em] uppercase text-white/80 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full frozen-input rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-white/90 text-obsidian hover:bg-champagne font-medium text-[11px] tracking-[0.18em] uppercase transition shadow-md"
              >
                {cfg.authSignInBtnText}
              </button>
            </form>
            <div className="mt-3.5 pt-3 border-t border-white/20 flex items-center justify-between text-[11px]">
              <span className="text-white/75">New to {cfg.brandName}?</span>
              <button type="button" onClick={() => setTab('signup')} className="text-champagne hover:text-white font-medium transition">
                Create Account →
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
