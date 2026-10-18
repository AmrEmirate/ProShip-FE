'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { proshipApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function OrderBaruPage() {
  const router = useRouter();
  const { customer, refreshCustomer, openAuthModal } = useAuth();
  const [loading, setLoading] = useState(false);
  const [pieces, setPieces] = useState(1);
  const [weightCategory, setWeightCategory] = useState<string>('BOX_INDOMIE');
  const [useWallet, setUseWallet] = useState(true);

  // Form State (Clean production inputs)
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderAddress, setSenderAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientCity, setRecipientCity] = useState('Kota Bandung');

  // Quotes & Estimation State
  const [estimation, setEstimation] = useState<any>({
    chargeableWeight: 3.5,
    categoryName: 'Kardus Mie Instan (2 - 5 kg)',
    dimensions: { length: 34, width: 20, height: 24 },
  });
  const [quotes, setQuotes] = useState<any[]>([]);
  const [selectedCourier, setSelectedCourier] = useState<any>(null);
  const [aiCameraActive, setAiCameraActive] = useState(false);

  // Autofill sender details when customer logs in
  useEffect(() => {
    if (customer) {
      if (!senderName && customer.fullName) setSenderName(customer.fullName);
      if (!senderPhone && customer.phone) setSenderPhone(customer.phone);
      if (!senderAddress && customer.addresses && customer.addresses.length > 0) {
        const def = customer.addresses.find((a: any) => a.isDefault) || customer.addresses[0];
        setSenderAddress(def.fullAddress);
      }
    }
  }, [customer]);

  // Fetch initial quotes
  useEffect(() => {
    fetchQuotes(weightCategory, pieces);
  }, []);

  const fetchQuotes = async (cat: string, pCount: number) => {
    try {
      const res = await proshipApi.calculateEstimation({
        weightCategory: cat,
        pieces: pCount,
        destinationCity: recipientCity,
      });
      if (res.success) {
        setEstimation(res.estimation);
        setQuotes(res.quotes);
        const recommended = res.quotes.find((q: any) => q.isRecommended) || res.quotes[0];
        setSelectedCourier(recommended);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCategorySelect = (catKey: string) => {
    setWeightCategory(catKey);
    if (catKey === 'AI_CAMERA') {
      setAiCameraActive(true);
      setTimeout(() => {
        setAiCameraActive(false);
        fetchQuotes(catKey, pieces);
      }, 1200);
    } else {
      fetchQuotes(catKey, pieces);
    }
  };

  const handlePiecesChange = (delta: number) => {
    const newVal = Math.max(1, Math.min(10, pieces + delta));
    setPieces(newVal);
    fetchQuotes(weightCategory, newVal);
  };

  // Pricing calculations
  const walletBalance = customer?.walletBalance || 0;
  const basePrice = selectedCourier ? selectedCourier.price : 42000;
  const walletDeduction = useWallet ? Math.min(walletBalance, basePrice) : 0;
  const finalPayable = Math.max(0, basePrice - walletDeduction);

  const handleSubmitOrder = async () => {
    if (!senderName.trim() || !senderPhone.trim() || !senderAddress.trim()) {
      alert('Mohon lengkapi data pengirim (Nama, No. WhatsApp, dan Alamat Penjemputan)');
      return;
    }
    if (!recipientName.trim() || !recipientPhone.trim() || !recipientAddress.trim()) {
      alert('Mohon lengkapi data penerima (Nama, No. WhatsApp, dan Alamat Tujuan)');
      return;
    }

    setLoading(true);
    try {
      const orderPayload = {
        customerId: customer?.customerId || undefined,
        senderName: senderName.trim(),
        senderPhone: senderPhone.trim(),
        senderAddress: senderAddress.trim(),
        recipientName: recipientName.trim(),
        recipientPhone: recipientPhone.trim(),
        recipientAddress: recipientAddress.trim(),
        recipientCity: recipientCity.trim() || 'Kota Bandung',
        totalPieces: pieces,
        estimatedWeight: estimation.chargeableWeight,
        weightCategory,
        courierName: selectedCourier?.courierName || 'J&T Express',
        courierService: selectedCourier?.courierService || 'EZ (Regular)',
        basePrice,
        useWallet,
      };

      const res = await proshipApi.createOrder(orderPayload);
      if (res.success) {
        if (customer) refreshCustomer();
        router.push(`/resi-digital?resi=${res.order.proshipResi}`);
      }
    } catch (err: any) {
      alert(err.message || 'Gagal memproses order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full pt-20 pb-36 px-4 sm:px-6">
        <div className="flex flex-col space-y-4">
          {/* Operational Context Banner */}
          <div className="bg-[#0f2d59] text-white p-3.5 rounded-xl shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-[#ff642d] text-[22px] shrink-0 animate-pulse">
                sync_alt
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-headline font-semibold text-sm tracking-tight">
                    Order Baru: Estimasi Cerdas Tanpa Timbangan
                  </span>
                  <span className="font-mono-code text-[10px] bg-[#00183b] text-[#ffdbd0] px-1.5 py-0.5 rounded">
                    Biteship Direct Node
                  </span>
                </div>
                <p className="text-[11px] text-[#7c95c8] truncate">
                  Kurir penjemput hanya ambil paket. Penimbangan presisi otomatis di HUB sortir.
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono-code text-[10px] text-[#7c95c8] uppercase block">
                Saldo E-Wallet
              </span>
              <span className="font-mono-code text-xs text-[#ff642d] font-bold">
                Auto-Deduction Ready
              </span>
            </div>
          </div>

          {/* Stepper Route Card: Sender -> Recipient */}
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-[#f1f5f9]">
              <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#ad3300] text-[18px]">
                  alt_route
                </span>
                Rute Pengiriman
              </span>
              <span className="font-mono-code text-[11px] text-[#0284c7] font-semibold">
                Address Book Synced
              </span>
            </div>

            <div className="relative pl-6 space-y-4">
              <div className="absolute left-[7px] top-3 bottom-3 w-[2px] bg-[#e2e8f0]"></div>

              {/* Sender Node */}
              <div className="relative">
                <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-[#00183b] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                </div>
                <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
                      <span>Titik Penjemputan (Pengirim)</span>
                      {customer && (
                        <span className="text-[10px] font-mono-code bg-[#dce9ff] text-[#00183b] px-1.5 py-0.5 rounded font-bold">
                          {customer.customerId}
                        </span>
                      )}
                    </span>
                    {!customer ? (
                      <button
                        type="button"
                        onClick={openAuthModal}
                        className="text-[11px] text-[#ff642d] hover:text-[#ad3300] font-bold flex items-center gap-0.5"
                      >
                        <span className="material-symbols-outlined text-[14px]">login</span>
                        <span>Masuk via WA</span>
                      </button>
                    ) : customer.addresses && customer.addresses.length > 0 ? (
                      <div className="relative">
                        <select
                          className="text-[11px] font-medium bg-white border border-[#cbd5e1] rounded px-1.5 py-0.5 text-[#00183b] outline-none"
                          onChange={(e) => {
                            const addr = customer.addresses?.find((a: any) => a.id === e.target.value);
                            if (addr) setSenderAddress(addr.fullAddress);
                          }}
                          defaultValue=""
                        >
                          <option value="" disabled>Pilih Alamat Tersimpan...</option>
                          {customer.addresses.map((a: any) => (
                            <option key={a.id} value={a.id}>
                              {a.label} ({a.recipientName})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      className="border border-[#cbd5e1] bg-white rounded-lg px-2.5 py-1.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#0f2d59] outline-none"
                      placeholder="Nama Lengkap Pengirim *"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                    />
                    <input
                      type="tel"
                      className="border border-[#cbd5e1] bg-white rounded-lg px-2.5 py-1.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#0f2d59] outline-none font-mono-code"
                      placeholder="No. WhatsApp Pengirim (08xx) *"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    className="w-full border border-[#cbd5e1] bg-white rounded-lg px-2.5 py-1.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#0f2d59] outline-none"
                    placeholder="Alamat Lengkap Penjemputan Paket (Jalan, RT/RW, Patokan) *"
                    value={senderAddress}
                    onChange={(e) => setSenderAddress(e.target.value)}
                  />
                </div>
              </div>

              {/* Recipient Node */}
              <div className="relative">
                <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-[#ff642d] flex items-center justify-center ring-4 ring-[#ffdbd0]/50">
                  <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-[#cbd5e1] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0f172a]">Tujuan Penerima</span>
                    <span className="text-[10px] font-mono-code text-[#ad3300] font-semibold">
                      Tujuan Luar Kota
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      className="border border-[#cbd5e1] rounded-lg px-2.5 py-1.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#0f2d59] outline-none"
                      placeholder="Nama Penerima"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                    />
                    <input
                      type="text"
                      className="border border-[#cbd5e1] rounded-lg px-2.5 py-1.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#0f2d59] outline-none"
                      placeholder="No. WhatsApp Penerima"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    className="w-full border border-[#cbd5e1] rounded-lg px-2.5 py-1.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#0f2d59] outline-none"
                    placeholder="Alamat Lengkap Penerima (Jalan, No, RT/RW, Patokan)"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Smart Weight Estimation & Multi-Piece (Koli) */}
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-[#f1f5f9]">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#ad3300] text-[18px]">
                  view_in_ar
                </span>
                <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">
                  Estimasi Barang (Tanpa Timbangan)
                </span>
              </div>

              {/* Multi-Piece Koli Counter */}
              <div className="flex items-center gap-2 bg-[#eff4ff] px-2.5 py-1 rounded-lg border border-[#dce9ff]">
                <span className="text-xs font-semibold text-[#00183b]">Jumlah Koli:</span>
                <button
                  type="button"
                  onClick={() => handlePiecesChange(-1)}
                  className="w-6 h-6 rounded bg-white text-[#00183b] font-bold text-xs flex items-center justify-center hover:bg-[#dce9ff]"
                >
                  -
                </button>
                <span className="font-mono-code font-bold text-xs text-[#00183b] w-4 text-center">
                  {pieces}
                </span>
                <button
                  type="button"
                  onClick={() => handlePiecesChange(1)}
                  className="w-6 h-6 rounded bg-white text-[#00183b] font-bold text-xs flex items-center justify-center hover:bg-[#dce9ff]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Visual Box Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: 'LESS_1KG',
                  title: '≤ 1 kg',
                  sub: 'Dokumen / Baju / Kosmetik',
                  icon: 'mail',
                },
                {
                  id: 'BOX_SEPATU',
                  title: 'Kardus Sepatu',
                  sub: '1 - 2 kg (± 30x18x12 cm)',
                  icon: 'inventory_2',
                },
                {
                  id: 'BOX_INDOMIE',
                  title: 'Kardus Indomie',
                  sub: '2 - 5 kg (± 34x20x24 cm)',
                  icon: 'package_2',
                },
                {
                  id: 'BOX_JUMBO',
                  title: 'Kardus Jumbo',
                  sub: '5 - 10 kg (Pindahan/Grosir)',
                  icon: 'all_inbox',
                },
                {
                  id: 'AI_CAMERA',
                  title: 'AI Camera Optical',
                  sub: 'Foto paket via kamera HP',
                  icon: 'photo_camera',
                  highlight: true,
                },
                {
                  id: 'CUSTOM',
                  title: 'Manual Custom',
                  sub: 'Ketik berat & dimensi sendiri',
                  icon: 'edit_note',
                },
              ].map((box) => {
                const isSelected = weightCategory === box.id;
                return (
                  <button
                    key={box.id}
                    type="button"
                    onClick={() => handleCategorySelect(box.id)}
                    className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#00183b] bg-[#eff4ff] ring-2 ring-[#00183b]/20 shadow-xs'
                        : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1] hover:bg-[#f8fafc]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          box.highlight ? 'text-[#ad3300]' : 'text-[#00183b]'
                        }`}
                      >
                        {box.icon}
                      </span>
                      {isSelected && (
                        <span className="material-symbols-outlined text-[#10b981] text-[18px]">
                          check_circle
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#0f172a]">{box.title}</div>
                      <div className="text-[10px] text-[#64748b] leading-tight mt-0.5">
                        {box.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* AI Camera Loading Simulation */}
            {aiCameraActive && (
              <div className="p-3 bg-[#fffbeb] border border-[#f59e0b] rounded-xl flex items-center gap-3 animate-pulse">
                <span className="material-symbols-outlined text-[#f59e0b] text-[24px]">
                  document_scanner
                </span>
                <div className="text-xs text-[#92400e]">
                  <strong className="block font-bold">AI Computer Vision menganalisis dimensi paket...</strong>
                  Mengekstrak rasio volumetrik dan menghitung estimasi berat tanpa timbangan fisik.
                </div>
              </div>
            )}

            {/* Estimation Summary Tag */}
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#475569]">Hasil Perkiraan Awal:</span>
                <span className="font-mono-code font-bold text-[#00183b]">
                  {estimation.chargeableWeight} kg ({pieces} Koli)
                </span>
              </div>
              <span className="text-[11px] text-[#64748b] italic">
                *Selisih berat HUB kurir otomatis direkonsiliasi ke dompet
              </span>
            </div>
          </div>

          {/* Multi-Carrier Recommendation Engine (Biteship Integration) */}
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#e2e8f0] shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-[#f1f5f9]">
              <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#ad3300] text-[18px]">
                  local_shipping
                </span>
                Pilihan Kurir Penjemput (Biteship API)
              </span>
              <span className="font-mono-code text-[10px] text-[#10b981] font-bold">
                Direct Courier Sync
              </span>
            </div>

            <div className="space-y-2">
              {quotes.map((quote, idx) => {
                const isSelected = selectedCourier?.courierName === quote.courierName && selectedCourier?.courierService === quote.courierService;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedCourier(quote)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-[#ad3300] bg-[#fff5f2] ring-1 ring-[#ad3300]'
                        : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs ${
                          isSelected ? 'bg-[#ad3300] text-white' : 'bg-[#eff4ff] text-[#00183b]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">package</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#0f172a]">
                            {quote.courierName}
                          </span>
                          <span className="text-[10px] bg-[#f1f5f9] text-[#475569] px-1.5 py-0.2 rounded font-medium">
                            {quote.courierService}
                          </span>
                          {quote.isRecommended && (
                            <span className="text-[9px] bg-[#10b981] text-white font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                              {quote.recommendationBadge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748b]">{quote.estimatedDays} • {quote.badgeReason}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono-code text-sm font-bold text-[#00183b] block">
                        Rp {quote.price.toLocaleString('id-ID')}
                      </span>
                      <span className="text-[10px] text-[#94a3b8]">Perkiraan Ongkir</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* E-Wallet Saldo Nasabah & Split Payment Section */}
          <div className="bg-[#00183b] text-white p-4 sm:p-5 rounded-xl shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff642d] text-[20px]">
                  wallet
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Potongan Saldo Dompet Proship (E-Wallet)
                </span>
              </div>
              <span className="font-mono-code text-xs font-bold text-[#ffdbd0]">
                Tersedia: Rp {walletBalance.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="flex items-start gap-3 bg-white/5 p-3 rounded-lg border border-white/10">
              <input
                type="checkbox"
                id="useWalletCheck"
                checked={useWallet}
                onChange={(e) => setUseWallet(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#ad3300] focus:ring-0 cursor-pointer accent-[#ff642d]"
              />
              <label htmlFor="useWalletCheck" className="text-xs text-white/90 cursor-pointer">
                <strong className="block font-bold text-[#ffdbd0]">
                  Gunakan Saldo E-Wallet (Auto-Potong Rp {walletDeduction.toLocaleString('id-ID')})
                </strong>
                Saldo hasil selisih timbangan HUB sebelumnya langsung memotong tagihan order ini (Fitur Split Payment).
              </label>
            </div>

            {/* Official Disclaimer Clause from Blueprint */}
            <p className="text-[10px] text-white/60 leading-relaxed italic border-t border-white/10 pt-2">
              <strong>Klausul Khusus E-Wallet:</strong> Seluruh saldo berasal dari kelebihan bayar timbangan resmi di HUB ekspedisi mitra. Saldo bersifat non-withdrawable (tidak dapat dicairkan tunai) dan khusus digunakan kembali untuk transaksi repeat order di platform Proship.
            </p>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Order Execution Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#cbd5e1] p-3 sm:px-6 shadow-xl pb-safe">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-[#64748b]">Total Bayar:</span>
              {walletDeduction > 0 && (
                <span className="text-[10px] bg-[#10b981]/10 text-[#10b981] font-bold px-1.5 py-0.5 rounded">
                  Hemat Rp {walletDeduction.toLocaleString('id-ID')} (Wallet)
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-code text-lg sm:text-xl font-bold text-[#00183b]">
                Rp {finalPayable.toLocaleString('id-ID')}
              </span>
              {walletDeduction > 0 && finalPayable > 0 && (
                <span className="text-[11px] font-mono-code text-[#94a3b8] line-through">
                  Rp {basePrice.toLocaleString('id-ID')}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleSubmitOrder}
            className="flex items-center gap-2 bg-[#ad3300] hover:bg-[#842500] active:scale-98 text-white px-5 sm:px-8 py-3 rounded-xl font-bold text-sm tracking-tight shadow-md transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="animate-spin material-symbols-outlined text-[18px]">
                progress_activity
              </span>
            ) : (
              <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
            )}
            <span>Pesan &amp; Terbitkan Resi Digital</span>
          </button>
        </div>
      </div>
    </div>
  );
}
