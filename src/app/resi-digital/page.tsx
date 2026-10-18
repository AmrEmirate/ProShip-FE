'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { proshipApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function ResiDigitalContent() {
  const { customer } = useAuth();
  const searchParams = useSearchParams();
  const resiParam = searchParams.get('resi') || '';

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (resiParam) {
      proshipApi
        .getOrderDetail(resiParam)
        .then((res) => {
          if (res.order) setOrder(res.order);
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => setLoading(false));
    } else if (customer?.customerId) {
      proshipApi
        .getOrders({ customerId: customer.customerId })
        .then((res) => {
          if (res.orders && res.orders.length > 0) {
            setOrder(res.orders[0]);
          }
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [resiParam, customer]);

  const handleCopyResi = () => {
    if (order?.proshipResi) {
      navigator.clipboard.writeText(order.proshipResi);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-[#64748b]">
        <span className="material-symbols-outlined text-[32px] animate-spin text-[#ad3300] block mb-2">
          progress_activity
        </span>
        Memuat resi digital...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-xl border border-[#cbd5e1] p-10 text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-[#eff4ff] text-[#00183b] flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-[28px]">qr_code_scanner</span>
        </div>
        <h3 className="font-headline font-bold text-base text-[#00183b]">
          Belum Ada Resi Pengiriman Terpilih
        </h3>
        <p className="text-xs text-[#64748b] max-w-sm mx-auto">
          Silakan buat order pengiriman baru untuk mendapatkan resi digital, kode pickup spidol kardus, dan pelacakan audit HUB.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 bg-[#00183b] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:bg-[#0f2d59] transition-all"
        >
          <span className="material-symbols-outlined text-[16px]">add_box</span>
          <span>Buat Pengiriman Baru</span>
        </Link>
      </div>
    );
  }

  const pickupCode = order.pickupCode;
  const proshipResi = order.proshipResi;
  const partnerAwb = order.partnerAwb || 'Dalam Proses Penjemputan';
  const courierName = order.courierName;

  return (
    <div className="flex flex-col space-y-4">
      {/* Status Alert Banner */}
      <div className="bg-[#10b981]/10 border border-[#10b981]/20 rounded-xl p-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#10b981] text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">check</span>
          </div>
          <div>
            <span className="text-xs font-bold text-[#0f172a] block">
              Pickup Siap Dijemput
            </span>
            <span className="text-[11px] text-[#475569]">
              Kurir sedang ditugaskan menuju alamat pengirim
            </span>
          </div>
        </div>
        <span className="font-mono-code text-[10px] bg-[#10b981] text-white font-bold px-2 py-0.5 rounded uppercase">
          {order?.status || 'READY_FOR_PICKUP'}
        </span>
      </div>

      {/* Quick Marking Card for Box without Printer */}
      <div className="bg-[#fffbeb] border-2 border-dashed border-[#f59e0b] rounded-xl p-4 sm:p-5 relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5 text-[#ad3300]">
            <span className="material-symbols-outlined text-[20px]">draw</span>
            <span className="text-xs font-bold uppercase tracking-wider">
              Kode Penandaan Cepat (Tanpa Printer)
            </span>
          </div>
          <span className="text-[10px] bg-[#ffdbd0] text-[#3a0b00] font-bold px-2 py-0.5 rounded">
            Gunakan Spidol
          </span>
        </div>

        <div className="my-4 py-3 bg-white/80 rounded-xl border border-[#f59e0b]/30 flex flex-col items-center justify-center">
          <span className="text-[10px] font-mono-code text-[#94a3b8] uppercase tracking-widest">
            Tulis kode ini di kardus paket
          </span>
          <span className="font-mono-code text-4xl sm:text-5xl font-black text-[#ad3300] tracking-widest select-all my-1">
            {pickupCode}
          </span>
          <span className="text-[10px] text-[#64748b]">
            Kurir penjemput mencocokkan kode ini saat serah terima
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#92400e]">
          <span className="material-symbols-outlined text-[16px] shrink-0">info</span>
          <span>
            Anda tidak perlu repot mencetak resi. Kurir penjemput akan menempelkan barcode resmi.
          </span>
        </div>
      </div>

      {/* Official Digital Resi Card */}
      <div className="bg-white rounded-xl border border-[#cbd5e1] p-5 shadow-xs space-y-4">
        {/* Primary Track Resi Row */}
        <div className="flex items-center justify-between pb-3 border-b border-[#f1f5f9]">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono-code text-[#64748b] uppercase tracking-wider">
              Nomor Pelacakan Konsumen (Proship Resi)
            </span>
            <span className="font-mono-code text-xl font-bold text-[#00183b] tracking-tight">
              {proshipResi}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyResi}
            className="flex items-center gap-1.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#00183b] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[16px]">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Tersalin' : 'Salin Resi'}</span>
          </button>
        </div>

        {/* Carrier Metadata */}
        <div className="bg-[#f8fafc] rounded-lg p-3 border border-[#e2e8f0] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-white border border-[#cbd5e1] flex items-center justify-center text-[#ad3300] font-bold shadow-xs">
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#0f172a]">{courierName}</span>
                <span className="text-[9px] bg-[#dce9ff] text-[#00183b] px-1.5 py-0.5 rounded font-bold">
                  Biteship API
                </span>
              </div>
              <span className="font-mono-code text-[11px] text-[#475569]">AWB: {partnerAwb}</span>
            </div>
          </div>
          <span className="text-[10px] text-[#10b981] font-bold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#10b981]"></span> Terverifikasi
          </span>
        </div>

        {/* Code 128 Simulation Barcode */}
        <div className="bg-[#f8fafc] rounded-xl p-4 border border-[#e2e8f0] flex flex-col items-center justify-center space-y-2">
          <span className="text-[10px] font-mono-code text-[#64748b] uppercase tracking-wider">
            Barcode 1D (Code 128) &amp; QR Code Serah Terima
          </span>

          <div className="w-full max-w-[280px] bg-white p-3 rounded-lg border border-[#cbd5e1] flex flex-col items-center">
            <svg className="w-full h-12" fill="#0A2540" viewBox="0 0 240 45">
              <rect x="0" y="0" width="3" height="45" />
              <rect x="5" y="0" width="2" height="45" />
              <rect x="9" y="0" width="4" height="45" />
              <rect x="15" y="0" width="2" height="45" />
              <rect x="19" y="0" width="3" height="45" />
              <rect x="25" y="0" width="5" height="45" />
              <rect x="32" y="0" width="2" height="45" />
              <rect x="36" y="0" width="3" height="45" />
              <rect x="42" y="0" width="4" height="45" />
              <rect x="48" y="0" width="2" height="45" />
              <rect x="52" y="0" width="6" height="45" />
              <rect x="60" y="0" width="2" height="45" />
              <rect x="65" y="0" width="3" height="45" />
              <rect x="70" y="0" width="5" height="45" />
              <rect x="77" y="0" width="2" height="45" />
              <rect x="82" y="0" width="4" height="45" />
              <rect x="88" y="0" width="3" height="45" />
              <rect x="93" y="0" width="2" height="45" />
              <rect x="98" y="0" width="5" height="45" />
              <rect x="105" y="0" width="3" height="45" />
              <rect x="110" y="0" width="2" height="45" />
              <rect x="114" y="0" width="4" height="45" />
              <rect x="120" y="0" width="2" height="45" />
              <rect x="124" y="0" width="5" height="45" />
              <rect x="131" y="0" width="3" height="45" />
              <rect x="136" y="0" width="2" height="45" />
              <rect x="140" y="0" width="4" height="45" />
              <rect x="146" y="0" width="3" height="45" />
              <rect x="152" y="0" width="2" height="45" />
              <rect x="156" y="0" width="5" height="45" />
              <rect x="163" y="0" width="3" height="45" />
              <rect x="168" y="0" width="2" height="45" />
              <rect x="172" y="0" width="4" height="45" />
              <rect x="178" y="0" width="3" height="45" />
              <rect x="184" y="0" width="2" height="45" />
              <rect x="188" y="0" width="5" height="45" />
              <rect x="195" y="0" width="3" height="45" />
              <rect x="200" y="0" width="2" height="45" />
              <rect x="205" y="0" width="4" height="45" />
              <rect x="212" y="0" width="3" height="45" />
              <rect x="218" y="0" width="4" height="45" />
              <rect x="225" y="0" width="2" height="45" />
              <rect x="230" y="0" width="5" height="45" />
              <rect x="237" y="0" width="3" height="45" />
            </svg>
            <span className="font-mono-code text-[11px] text-[#00183b] font-bold mt-1 tracking-widest">
              *{proshipResi}*
            </span>
          </div>
        </div>

        {/* Multi-Piece Koli Breakdown */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#0f172a] block">
            Rincian Koli Fisik ({order?.parcels?.length || 1} Paket):
          </span>
          <div className="space-y-1.5">
            {(order?.parcels || [
              { parcelId: 'PCL-0088-01', boxType: 'Kardus Indomie (Sedang)', estWeight: 1.2 },
              { parcelId: 'PCL-0088-02', boxType: 'Kardus Sepatu (Kecil)', estWeight: 1.3 },
              { parcelId: 'PCL-0088-03', boxType: 'Pouch Dokumen', estWeight: 1.0 },
            ]).map((parcel: any, idx: number) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono-code font-bold text-[#00183b] bg-white px-2 py-0.5 rounded border border-[#cbd5e1]">
                    {parcel.parcelId}
                  </span>
                  <span className="text-[#475569]">{parcel.boxType || 'Koli Paket'}</span>
                </div>
                <span className="font-mono-code font-semibold text-[#0f172a]">
                  Est. {parcel.estWeight} kg
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* E-Wallet Disclaimer Note */}
        <div className="bg-[#eff4ff] p-3 rounded-lg border border-[#dce9ff] text-[11px] text-[#00183b] space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#00183b]">
            <span className="material-symbols-outlined text-[16px] text-[#ff642d]">
              verified_user
            </span>
            <span>Jaminan Verifikasi HUB &amp; Saldo E-Wallet:</span>
          </div>
          <p className="text-[10px] text-[#475569] leading-relaxed">
            Seluruh dana kelebihan bayar akibat selisih timbangan di HUB sortir akan otomatis dikreditkan kembali ke Saldo E-Wallet Proship Anda dan dapat digunakan untuk order berikutnya (Non-Withdrawable).
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
          <Link
            href={`/pelacakan?resi=${proshipResi}`}
            className="flex items-center justify-center gap-2 bg-[#00183b] hover:bg-[#0f2d59] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">scale</span>
            <span>Lacak &amp; Cek Audit Timbangan HUB</span>
          </Link>

          <Link
            href={`/ai-dispute?resi=${proshipResi}`}
            className="flex items-center justify-center gap-2 bg-[#fff5f2] hover:bg-[#ffdbd0] text-[#ad3300] border border-[#ad3300] py-2.5 px-4 rounded-xl text-xs font-bold transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">smart_toy</span>
            <span>Bantuan Autonomous AI Chat</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResiDigitalPage() {
  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full pt-20 pb-28 px-4 sm:px-6">
        <Suspense fallback={<div className="py-20 text-center text-xs text-[#64748b]">Memuat resi digital...</div>}>
          <ResiDigitalContent />
        </Suspense>
      </main>
    </div>
  );
}
