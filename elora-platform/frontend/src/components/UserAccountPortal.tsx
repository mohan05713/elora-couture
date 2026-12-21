import React, { useMemo, useState } from 'react';
import { resolveBackendTarget } from '../services/cloudSync';
import {
  AppointmentRecord,
  AuthSession,
  DressItem,
  EloraDatabase,
  ModelBookingRecord,
  OrderRecord,
  PageView,
  ReferenceBooking,
  Showroom,
  SiteConfig,
  TalentApplication,
  UserAccount,
} from '../types';
import { compressImageFile, handleImgError } from '../utils/media';

type AccountTab = 'overview' | 'orders' | 'appointments' | 'models' | 'references';

interface UserAccountPortalProps {
  db: EloraDatabase;
  cfg: SiteConfig;
  session: AuthSession;
  currentUser: UserAccount;
  cloudStatus: 'live' | 'syncing' | 'error' | 'local';
  onUpdateDb: (label: string, updater: (prev: EloraDatabase) => EloraDatabase) => void;
  onNavigate: (view: PageView) => void;
  onOpenSizeGuide: () => void;
  onOpenModelBooker: () => void;
  onInspectDress: (id: string) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export const UserAccountPortal: React.FC<UserAccountPortalProps> = ({
  db,
  cfg,
  session,
  currentUser,
  cloudStatus,
  onUpdateDb,
  onNavigate,
  onOpenSizeGuide,
  onOpenModelBooker,
  onInspectDress,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<AccountTab>('overview');
  const [receiptRefNo, setReceiptRefNo] = useState<string | null>(null);
  const [rescheduleRef, setRescheduleRef] = useState<string | null>(null);
  const [newApptDate, setNewApptDate] = useState<string>('');
  const [newApptSlot, setNewApptSlot] = useState<string>('02:30 PM IST');

  // Editable Profile + Measurements state
  const [profileForm, setProfileForm] = useState({
    name: currentUser.name,
    phone: currentUser.phone,
    city: currentUser.city,
    bust: currentUser.measurements?.bust || '',
    waist: currentUser.measurements?.waist || '',
    hips: currentUser.measurements?.hips || '',
    shoulder: currentUser.measurements?.shoulder || '',
    height: currentUser.measurements?.height || '',
    fitNote: currentUser.measurements?.fitNote || '',
  });

  const userEmail = (session.email || currentUser.email || '').trim().toLowerCase();
  const isAdmin = session.role === 'admin';

  const myOrders: OrderRecord[] = useMemo(() => {
    const all = db.orders || [];
    if (isAdmin) return all;
    return all.filter((o) => o.userEmail.trim().toLowerCase() === userEmail);
  }, [db.orders, userEmail, isAdmin]);

  const myAppointments: AppointmentRecord[] = useMemo(() => {
    const all = db.appointments || [];
    if (isAdmin) return all;
    return all.filter((a) => a.userEmail.trim().toLowerCase() === userEmail);
  }, [db.appointments, userEmail, isAdmin]);

  const myModelBookings: ModelBookingRecord[] = useMemo(() => {
    const all = db.modelBookings || [];
    if (isAdmin) return all;
    return all.filter((m) => m.userEmail.trim().toLowerCase() === userEmail);
  }, [db.modelBookings, userEmail, isAdmin]);

  const myReferences: ReferenceBooking[] = useMemo(() => {
    const all = db.references || [];
    if (isAdmin) return all;
    return all.filter((r) => r.email.trim().toLowerCase() === userEmail);
  }, [db.references, userEmail, isAdmin]);

  const myApplications: TalentApplication[] = useMemo(() => {
    const all = db.applications || [];
    if (isAdmin) return all;
    return all.filter((ap) => ap.email.trim().toLowerCase() === userEmail);
  }, [db.applications, userEmail, isAdmin]);

  const wishlistDresses: DressItem[] = useMemo(
    () => db.collections.filter((d) => db.wishlist.includes(d.id)),
    [db.collections, db.wishlist]
  );

  const backendInfo = useMemo(() => resolveBackendTarget(cfg), [cfg]);

  const totalSpent = useMemo(
    () =>
      myOrders.reduce((s, o) => s + o.total, 0) +
      myModelBookings.reduce((s, m) => s + m.fee, 0),
    [myOrders, myModelBookings]
  );

  const updateBookingStatus = (refNo: string, newStatus: string, label: string) => {
    onUpdateDb(`${label}: ${refNo}`, (prev) => ({
      ...prev,
      orders: (prev.orders || []).map((o) =>
        o.refNo === refNo
          ? { ...o, status: newStatus, timeline: [...o.timeline, newStatus] }
          : o
      ),
      appointments: (prev.appointments || []).map((a) =>
        a.refNo === refNo ? { ...a, status: newStatus } : a
      ),
      modelBookings: (prev.modelBookings || []).map((m) =>
        m.refNo === refNo ? { ...m, status: newStatus } : m
      ),
      references: prev.references.map((r) =>
        r.refNo === refNo ? { ...r, status: newStatus } : r
      ),
    }));
    onToast(`${refNo} updated to "${newStatus}" and synced to backend.`);
  };

  const handleSaveProfileAndMeasurements = () => {
    onUpdateDb(`Updated account profile & measurements for ${currentUser.email}`, (prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.email.toLowerCase() === currentUser.email.toLowerCase()
          ? {
              ...u,
              name: profileForm.name || u.name,
              phone: profileForm.phone || u.phone,
              city: profileForm.city || u.city,
              measurements: {
                bust: profileForm.bust,
                waist: profileForm.waist,
                hips: profileForm.hips,
                shoulder: profileForm.shoulder,
                height: profileForm.height,
                fitNote: profileForm.fitNote,
              },
            }
          : u
      ),
    }));
    onToast('Account profile & bespoke tailoring profile saved & synced.');
  };

  const handleExportAccountJson = () => {
    const bundle = {
      account: {
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        city: currentUser.city,
        refNo: currentUser.refNo,
        measurements: currentUser.measurements,
      },
      orders: myOrders,
      appointments: myAppointments,
      modelBookings: myModelBookings,
      references: myReferences,
      applications: myApplications,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elora-account-${currentUser.refNo}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Account bookings & profile exported as JSON.');
  };

  return (
    <section className="py-12 px-5 md:px-10 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="mb-8 pb-6 border-b border-[#EAE3D8] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#9A7343] font-bold">
              Sanctuary ID: {currentUser.refNo}
            </span>
            <span
              className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                cloudStatus === 'live'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              ● {backendInfo.label} ({cloudStatus})
            </span>
          </div>
          <h2 className="font-serif text-4xl mt-2">{cfg.userPageTitle}</h2>
          <p className="text-sm text-[#5C564E] mt-1 max-w-2xl">{cfg.userPageWelcome}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="px-4 py-2 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
          >
            + Order Dress
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-4 py-2 rounded-full border border-[#C6A477] text-xs font-semibold uppercase tracking-wider hover:bg-[#C6A477]/20 transition"
          >
            + Book Appointment
          </button>
          <button
            type="button"
            onClick={onOpenModelBooker}
            className="px-4 py-2 rounded-full border border-[#171717] text-xs font-semibold uppercase tracking-wider hover:bg-[#171717] hover:text-white transition"
          >
            + Book Runway Model
          </button>
          <button
            type="button"
            onClick={handleExportAccountJson}
            className="px-4 py-2 rounded-full bg-white border border-[#EAE3D8] text-xs font-semibold uppercase tracking-wider hover:border-[#C6A477]"
          >
            Export JSON
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className="bg-white p-4 rounded-2xl border border-[#EAE3D8] text-left hover:border-[#C6A477] transition"
        >
          <span className="text-[10px] uppercase tracking-widest text-[#7A6F64] font-bold">
            Dress &amp; Look Orders
          </span>
          <p className="font-serif text-3xl text-[#171717] mt-1">{myOrders.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('appointments')}
          className="bg-white p-4 rounded-2xl border border-[#EAE3D8] text-left hover:border-[#C6A477] transition"
        >
          <span className="text-[10px] uppercase tracking-widest text-[#7A6F64] font-bold">
            Salon Appointments
          </span>
          <p className="font-serif text-3xl text-[#171717] mt-1">{myAppointments.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('models')}
          className="bg-white p-4 rounded-2xl border border-[#EAE3D8] text-left hover:border-[#C6A477] transition"
        >
          <span className="text-[10px] uppercase tracking-widest text-[#7A6F64] font-bold">
            Booked Models
          </span>
          <p className="font-serif text-3xl text-[#171717] mt-1">{myModelBookings.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('references')}
          className="bg-white p-4 rounded-2xl border border-[#EAE3D8] text-left hover:border-[#C6A477] transition"
        >
          <span className="text-[10px] uppercase tracking-widest text-[#7A6F64] font-bold">
            Total Bookings / Refs
          </span>
          <p className="font-serif text-3xl text-[#171717] mt-1">{myReferences.length}</p>
        </button>
        <div className="bg-[#171717] text-[#F8F6F1] p-4 rounded-2xl border border-[#C6A477]/40 col-span-2 sm:col-span-1">
          <span className="text-[10px] uppercase tracking-widest text-[#C6A477] font-bold">
            Couture Portfolio Value
          </span>
          <p className="font-serif text-2xl mt-1">₹{totalSpent.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 pb-3 border-b border-[#EAE3D8]">
        {(
          [
            ['overview', '1. Profile & Measurements'],
            ['orders', `2. Orders (${myOrders.length})`],
            ['appointments', `3. Appointments (${myAppointments.length})`],
            ['models', `4. Booked Models & Casting (${myModelBookings.length + myApplications.length})`],
            ['references', `5. All Reference IDs & Wishlist (${myReferences.length})`],
          ] as [AccountTab, string][]
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveTab(tabKey)}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition ${
              activeTab === tabKey
                ? 'bg-[#171717] text-white shadow-sm'
                : 'bg-white border border-[#EAE3D8] text-[#171717] hover:border-[#C6A477]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: PROFILE & MEASUREMENTS ================= */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-8">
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
              <span className="text-[10px] uppercase tracking-widest text-[#9A7343] font-bold">
                {currentUser.role} • Joined {currentUser.joined}
              </span>
              <h3 className="font-serif text-2xl mt-0.5">{currentUser.name}</h3>
              <p className="text-xs text-[#7A6F64]">{currentUser.email}</p>
              <p className="text-xs text-[#171717] font-medium mt-1">
                Showroom: {currentUser.city}
              </p>
            </div>
            <label className="block w-full text-center py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-[#C6A477] hover:text-[#171717] transition">
              Upload Profile Portrait
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const dataUrl = await compressImageFile(file);
                  onUpdateDb(`Updated avatar for ${currentUser.email}`, (prev) => ({
                    ...prev,
                    users: prev.users.map((u) =>
                      u.email.toLowerCase() === currentUser.email.toLowerCase()
                        ? { ...u, avatar: dataUrl }
                        : u
                    ),
                  }));
                  onToast('Profile portrait updated & synced across devices.');
                }}
              />
            </label>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4">
              <h3 className="font-serif text-2xl">Account Identity &amp; Preferred Salon</h3>
              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider font-bold text-[#7A6F64] mb-1">
                    Home Indian Showroom
                  </label>
                  <select
                    value={profileForm.city}
                    onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                  >
                    {db.indianShowrooms.map((s: Showroom) => (
                      <option key={s.id} value={s.city}>
                        {s.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl">Bespoke Tailoring Measurements</h3>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="text-xs underline text-[#9A7343]"
                >
                  Open Measurement Chart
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
                        value={profileForm[field]}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, [field]: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D8] bg-[#FAF8F4]"
                      />
                    </div>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={handleSaveProfileAndMeasurements}
                className="px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
              >
                Save Account &amp; Measurements to Backend
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: ORDERS ================= */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {myOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#EAE3D8] space-y-3">
              <h3 className="font-serif text-2xl">No Dress or Atelier Orders Yet</h3>
              <p className="text-xs text-[#6B655D]">
                Add any bridal saree, lehenga, gown, or accessory to your Couture Bag or Virtual Atelier look to see itemized tracking here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('collections')}
                className="px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider"
              >
                Explore 2026 Collections
              </button>
            </div>
          ) : (
            myOrders.map((order) => (
              <div
                key={order.refNo}
                className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#EAE3D8]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-2xl font-semibold">
                        Order #{order.refNo}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#C6A477]/20 text-[#9A7343] text-[10px] font-bold uppercase">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B655D] mt-1">
                      Placed: {order.createdAt} • Hub: <strong>{order.deliveryCity}</strong> • Mode:{' '}
                      {order.paymentMethod}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="font-serif text-2xl font-semibold text-[#171717] mr-2">
                      ₹{order.total.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setReceiptRefNo(receiptRefNo === order.refNo ? null : order.refNo)
                      }
                      className="px-4 py-2 rounded-full border border-[#EAE3D8] text-xs font-semibold hover:border-[#C6A477]"
                    >
                      {receiptRefNo === order.refNo ? 'Hide Receipt' : 'View Client Receipt'}
                    </button>
                    {!order.status.includes('Cancelled') && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBookingStatus(
                            order.refNo,
                            'Cancellation Requested by Client',
                            'Order cancellation requested'
                          )
                        }
                        className="px-4 py-2 rounded-full border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                      >
                        Request Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Pipeline */}
                <div className="flex flex-wrap gap-2">
                  {order.timeline.map((step, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#EAE3D8] text-[11px] font-medium text-[#171717]"
                    >
                      ✓ {step}
                    </span>
                  ))}
                </div>

                {/* Itemized Line Items */}
                <div className="grid sm:grid-cols-2 gap-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F4] border border-[#EAE3D8]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => handleImgError(e, 'gown', item.name)}
                        className="w-14 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="text-[10px] uppercase tracking-wider text-[#9A7343] font-bold">
                          {item.sku} • {item.kind}
                        </p>
                        <p className="font-semibold truncate">{item.name}</p>
                        <p className="text-[#6B655D]">
                          Size: {item.size} • Qty: {item.qty}
                        </p>
                        <p className="font-bold mt-0.5">
                          ₹{(item.price * item.qty).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {order.notes && (
                  <p className="text-xs text-[#5C564E] bg-[#FAF8F4] p-3 rounded-xl border border-[#EAE3D8]">
                    <strong>Tailoring / Delivery Note:</strong> {order.notes}
                  </p>
                )}

                {receiptRefNo === order.refNo && (
                  <div className="p-5 rounded-2xl bg-[#171717] text-[#F8F6F1] text-xs space-y-2 border border-[#C6A477]/50">
                    <div className="flex justify-between items-center border-b border-white/15 pb-2">
                      <span className="font-serif text-lg text-[#C6A477]">
                        {cfg.brandName} Official Client Invoice
                      </span>
                      <span>Ref: {order.refNo}</span>
                    </div>
                    <p>
                      <strong>Client:</strong> {order.userName} ({order.userEmail} |{' '}
                      {order.userPhone})
                    </p>
                    <p>
                      <strong>Showroom Hub:</strong> {order.deliveryCity}
                    </p>
                    <p>
                      <strong>Subtotal:</strong> ₹{order.subtotal.toLocaleString('en-IN')} |{' '}
                      <strong>Tax / GST:</strong> ₹{order.gst.toLocaleString('en-IN')} |{' '}
                      <strong>Total:</strong> ₹{order.total.toLocaleString('en-IN')}
                    </p>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="mt-2 px-4 py-1.5 rounded-full bg-[#C6A477] text-[#171717] font-bold uppercase text-[10px]"
                    >
                      Print Receipt
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ================= TAB 3: APPOINTMENTS ================= */}
      {activeTab === 'appointments' && (
        <div className="space-y-5">
          {myAppointments.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#EAE3D8] space-y-3">
              <h3 className="font-serif text-2xl">No Salon Appointments Scheduled</h3>
              <p className="text-xs text-[#6B655D]">
                Book a private trial across our Bengaluru, Chennai, Mumbai, or New Delhi showrooms.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider"
              >
                Schedule Showroom Trial
              </button>
            </div>
          ) : (
            myAppointments.map((appt) => (
              <div
                key={appt.refNo}
                className="bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-2xl font-semibold">
                        {appt.showroomCity}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#171717] text-[#E5C89B] text-[10px] font-bold uppercase">
                        {appt.refNo}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#C6A477]/20 text-[#9A7343] text-[10px] font-bold uppercase">
                        {appt.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B655D]">
                      {appt.showroomAddress} • Salon Phone: {appt.showroomPhone}
                    </p>
                    <p className="text-xs text-[#171717] font-semibold pt-1">
                      Scheduled: {appt.date} at {appt.timeSlot}
                    </p>
                    <p className="text-xs text-[#4B463F]">
                      <strong>Garment / Focus:</strong> {appt.dressInterest}
                    </p>
                    {appt.notes && (
                      <p className="text-xs text-[#6B655D]">
                        <strong>Client Notes:</strong> {appt.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleRef(rescheduleRef === appt.refNo ? null : appt.refNo);
                        setNewApptDate(appt.date);
                        setNewApptSlot(appt.timeSlot);
                      }}
                      className="px-4 py-2 rounded-full border border-[#C6A477] text-xs font-semibold hover:bg-[#C6A477]/20"
                    >
                      Reschedule
                    </button>
                    {!appt.status.includes('Cancelled') && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBookingStatus(
                            appt.refNo,
                            'Cancelled by Client',
                            'Appointment cancelled'
                          )
                        }
                        className="px-4 py-2 rounded-full border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {rescheduleRef === appt.refNo && (
                  <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#EAE3D8] flex flex-wrap items-center gap-3 text-xs">
                    <input
                      type="date"
                      value={newApptDate}
                      onChange={(e) => setNewApptDate(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#EAE3D8] bg-white"
                    />
                    <select
                      value={newApptSlot}
                      onChange={(e) => setNewApptSlot(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#EAE3D8] bg-white"
                    >
                      <option value="11:00 AM IST">11:00 AM IST</option>
                      <option value="02:30 PM IST">02:30 PM IST</option>
                      <option value="05:30 PM IST">05:30 PM IST</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDb(`Rescheduled ${appt.refNo}`, (prev) => ({
                          ...prev,
                          appointments: (prev.appointments || []).map((a) =>
                            a.refNo === appt.refNo
                              ? {
                                  ...a,
                                  date: newApptDate || a.date,
                                  timeSlot: newApptSlot || a.timeSlot,
                                  status: 'Rescheduled — Confirmed',
                                }
                              : a
                          ),
                          references: prev.references.map((r) =>
                            r.refNo === appt.refNo
                              ? {
                                  ...r,
                                  subject: `${appt.showroomCity} (${newApptDate} ${newApptSlot})`,
                                  status: 'Rescheduled — Confirmed',
                                }
                              : r
                          ),
                        }));
                        setRescheduleRef(null);
                        onToast(`Appointment ${appt.refNo} rescheduled.`);
                      }}
                      className="px-4 py-2 rounded-full bg-[#171717] text-white font-semibold"
                    >
                      Save New Slot
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ================= TAB 4: BOOKED MODELS & CASTING ================= */}
      {activeTab === 'models' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">Booked Runway &amp; Editorial Models</h3>
              <button
                type="button"
                onClick={onOpenModelBooker}
                className="px-5 py-2 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#C6A477] hover:text-[#171717] transition"
              >
                + Book Another Model
              </button>
            </div>

            {myModelBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-[#EAE3D8] text-xs text-[#6B655D]">
                No runway model bookings recorded yet. Click &ldquo;+ Book Another Model&rdquo; or visit the Models roster.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {myModelBookings.map((mb) => (
                  <div
                    key={mb.refNo}
                    className="bg-white rounded-3xl p-5 border border-[#EAE3D8] shadow-sm flex gap-4"
                  >
                    <img
                      src={mb.modelPhoto}
                      alt={mb.modelName}
                      onError={(e) => handleImgError(e, 'gown', mb.modelName)}
                      className="w-24 h-32 rounded-2xl object-cover shrink-0 border border-[#EAE3D8]"
                    />
                    <div className="flex-1 min-w-0 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-serif text-xl font-semibold text-[#171717]">
                          {mb.modelName}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#171717] text-[#E5C89B] text-[10px] font-bold">
                          {mb.refNo}
                        </span>
                      </div>
                      <p className="font-semibold text-[#9A7343]">{mb.eventTitle}</p>
                      <p className="text-[#4B463F]">
                        Location: {mb.city} • Date: <strong>{mb.eventDate}</strong> ({mb.durationDays}{' '}
                        day{mb.durationDays > 1 ? 's' : ''})
                      </p>
                      <p className="text-[#4B463F]">
                        Garment Pairing: <strong>{mb.dressPaired || 'Custom Couture'}</strong>
                      </p>
                      <p className="font-bold text-[#171717]">
                        Talent Fee: ₹{mb.fee.toLocaleString('en-IN')}
                      </p>
                      {mb.notes && <p className="text-[#6B655D]">Notes: {mb.notes}</p>}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#EAE3D8] text-[10px] font-bold uppercase text-[#9A7343]">
                          {mb.status}
                        </span>
                        {!mb.status.includes('Cancelled') && (
                          <button
                            type="button"
                            onClick={() =>
                              updateBookingStatus(
                                mb.refNo,
                                'Model Hold Released by Client',
                                'Model booking released'
                              )
                            }
                            className="text-[11px] text-red-700 underline"
                          >
                            Release Hold
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {myApplications.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif text-2xl">Talent &amp; Designer Casting Submissions</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {myApplications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-white rounded-2xl p-4 border border-[#EAE3D8] flex items-center gap-4 text-xs"
                  >
                    <img
                      src={app.photo}
                      alt={app.name}
                      onError={(e) => handleImgError(e, 'gown', app.name)}
                      className="w-16 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] uppercase font-bold text-[#9A7343]">
                        {app.role} • {app.refNo}
                      </span>
                      <p className="font-serif text-lg">{app.name}</p>
                      <p className="text-[#6B655D]">
                        {app.location} • {app.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 5: ALL REFERENCE IDs & WISHLIST ================= */}
      {activeTab === 'references' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4">
            <h3 className="font-serif text-2xl">Master Bookings &amp; Reference Activity</h3>
            {myReferences.length === 0 ? (
              <p className="text-xs text-[#6B655D]">No reference IDs logged yet.</p>
            ) : (
              <div className="space-y-3">
                {myReferences.map((r) => (
                  <div
                    key={r.refNo}
                    className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#EAE3D8] space-y-1 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-serif text-lg font-semibold">{r.refNo}</span>
                        <span className="ml-2 text-[#9A7343] font-bold">• {r.category}</span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#171717] text-[#E5C89B] text-[10px] font-bold uppercase">
                        {r.status}
                      </span>
                    </div>
                    <p className="font-medium text-[#171717]">{r.subject}</p>
                    <p className="text-[#6B655D]">{r.details}</p>
                    <p className="text-[10px] text-[#7A6F64]">Logged: {r.createdAt}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#EAE3D8] shadow-sm space-y-4">
            <h3 className="font-serif text-2xl">Saved Wishlist ({wishlistDresses.length})</h3>
            <div className="space-y-3">
              {wishlistDresses.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F4] border border-[#EAE3D8]"
                >
                  <img
                    src={d.image}
                    alt={d.name}
                    onError={(e) => handleImgError(e, d.silhouetteType, d.name)}
                    className="w-12 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold truncate">{d.name}</p>
                    <p className="text-[#9A7343] font-bold">
                      ₹{d.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectDress(d.id)}
                    className="px-3 py-1.5 rounded-full bg-[#171717] text-white text-[10px] font-bold uppercase"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
