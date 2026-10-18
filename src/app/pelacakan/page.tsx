'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { proshipApi } from '@/lib/api';

function PelacakanContent() {
  const searchParams = useSearchParams();
  const initialResi = searchParams.get('resi') || '';

  const [searchQuery, setSearchQuery] = useState(initialResi);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(Boolean(initialResi));
  const [showDevSimulator, setShowDevSimulator] = useState(false);
  const [simWeight, setSimWeight] = useState<number>(2.5);
  const [webhookFeedback, setWebhookFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (initialResi) {
      fetchOrder(initialResi);
    }
  }, [initialResi]);

  const fetchOrder = async (resi: string) => {
    if (!resi.trim()) return;
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await proshipApi.getOrderDetail(resi.trim());
      if (res.order) {
        setOrder(res.order);
        if (res.order.actualHubWeight) setSimWeight(res.order.actualHubWeight);
      } else {
        setOrder(null);
      }
    } catch (err) {
      console.error(err);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateHubWebhook = async () => {
    if (!order) return;
    try {
      const res = await proshipApi.triggerHubAudit({
        proshipResi: order.proshipResi,
        actualWeightKg: Number(simWeight),
        hubLocation: 'HUB Sortir Utama J&T Cakung DC',
      });
      if (res.success) {
        setWebhookFeedback(res.audit.whatsAppNotification);
        fetchOrder(order.proshipResi);
      }
    } catch (err: any) {
      alert(err.message || 'Gagal trigger webhook HUB');
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Universal Track Header */}
      <div className="bg-white p-4 rounded-xl border border-[#cbd5e1] shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#94a3b8] text-[20px]">
              search
            </span>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2 border border-[#cbd5e1] rounded-lg text-xs font-mono-code text-[#00183b] focus:ring-2 focus:ring-[#00183b] outline-none"
              placeholder="Ketik Proship Resi (cth: PS-882731) / Partner AWB..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchOrder(searchQuery)}
            />
          </div>
          <button
            type="button"
            onClick={() => fetchOrder(searchQuery)}
            className="bg-[#00183b] hover:bg-[#0f2d59] text-white px-5 py-2 rounded-lg text-xs font-bold transition-all shrink-0"
          >
            Lacak Paket
          </button>
        </div>
      </div>

      {!hasSearched ? (
        <div className="bg-white p-10 rounded-xl border border-[#cbd5e1] text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-[#eff4ff] text-[#00183b] flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[28px]">search_check</span>
          </div>
          <h4 className="font-headline font-bold text-sm text-[#00183b]">
            Lacak Paket &amp; Verifikasi Timbangan HUB
          </h4>
          <p className="text-xs text-[#64748b] max-w-md mx-auto">
            Masukkan nomor Proship Resi (contoh: PS-XXXXXX) atau nomor resi mitra kurir Anda pada kolom pencarian di atas untuk memantau status pengiriman dan pengembalian dana timbangan.
          </p>
        </div>
      ) : loading ? (
        <div className="py-20 text-center text-xs text-[#64748b]">
          <span className="material-symbols-outlined text-[32px] animate-spin text-[#ad3300] block mb-2">
            progress_activity
          </span>
          Memuat data audit timbangan dan pelacakan rute...
        </div>
      ) : !order ? (
        <div className="bg-white p-8 rounded-xl border border-[#cbd5e1] text-center text-xs text-[#64748b]">
          Order [{searchQuery}] tidak ditemukan. Pastikan nomor resi ditulis dengan benar.
        </div>
      ) : (
        <>
          {/* PRIMARY HUB AUDIT CARD */}
          <div className="bg-white rounded-xl border-2 border-[#00183b] p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#f1f5f9]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ad3300] text-[22px]">
                  scale
                </span>
                <div>
                  <span className="text-xs font-bold text-[#00183b] uppercase tracking-wider block">
                    Hasil Audit Timbangan Resmi HUB Ekspedisi
                  </span>
                  <span className="text-[10px] text-[#64748b]">
                    Mesin Timbang Otomatis: HUB Sortir Cakung DC (Autoscale Sorter)
                  </span>
                </div>
              </div>

              <span
                className={`font-mono-code text-[11px] font-bold px-2.5 py-1 rounded-full uppercase ${
                  order.hubAuditStatus === 'OVERPAYMENT_REFUNDED'
                    ? 'bg-[#10b981] text-white'
                    : order.hubAuditStatus === 'UNDERPAYMENT_PENDING'
                    ? 'bg-[#f59e0b] text-white'
                    : 'bg-[#0284c7] text-white'
                }`}
              >
                {order.hubAuditStatus}
              </span>
            </div>

            {/* Comparative Weight Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0]">
                <span className="text-[10px] font-mono-code text-[#64748b] uppercase block">
                  1. Estimasi Awal Konsumen
                </span>
                <span className="font-mono-code text-xl font-bold text-[#475569]">
                  {order.estimatedWeight} kg
                </span>
                <span className="text-[10px] text-[#94a3b8] block mt-0.5">
                  Tanpa Timbangan ({order.weightCategory})
                </span>
              </div>

              <div className="bg-[#eff4ff] p-3 rounded-lg border border-[#dce9ff]">
                <span className="text-[10px] font-mono-code text-[#00183b] uppercase block">
                  2. Verifikasi Aktual HUB
                </span>
                <span className="font-mono-code text-xl font-bold text-[#00183b]">
                  {order.actualHubWeight ? `${order.actualHubWeight} kg` : 'Sedang Diaudit'}
                </span>
                <span className="text-[10px] text-[#10b981] font-semibold block mt-0.5">
                  {order.actualHubWeight ? '✓ Sensor Presisi Resmi' : 'Menunggu kedatangan di HUB'}
                </span>
              </div>

              <div
                className={`p-3 rounded-lg border ${
                  order.overpaymentAmount > 0
                    ? 'bg-[#ecfdf5] border-[#10b981]/30 text-[#065f46]'
                    : order.underpaymentAmount > 0
                    ? 'bg-[#fffbeb] border-[#f59e0b]/30 text-[#92400e]'
                    : 'bg-[#f8fafc] border-[#e2e8f0] text-[#00183b]'
                }`}
              >
                <span className="text-[10px] font-mono-code uppercase block">
                  3. Selisih Rekonsiliasi Saldo
                </span>
                <span className="font-mono-code text-xl font-bold">
                  {order.overpaymentAmount > 0
                    ? `+ Rp ${order.overpaymentAmount.toLocaleString('id-ID')}`
                    : order.underpaymentAmount > 0
                    ? `- Rp ${order.underpaymentAmount.toLocaleString('id-ID')}`
                    : 'Rp 0 (Akurat)'}
                </span>
                <span className="text-[10px] block mt-0.5">
                  {order.overpaymentAmount > 0
                    ? '✓ Otomatis masuk E-Wallet Saldo'
                    : order.underpaymentAmount > 0
                    ? 'Perlu pelunasan kekurangan'
                    : 'Sesuai tarif'}
                </span>
              </div>
            </div>

            {/* Automated WhatsApp Message Simulation */}
            <div className="bg-[#f0fdf4] border border-[#86efac] p-3 rounded-xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#10b981] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">chat</span>
              </div>
              <div className="text-xs text-[#166534]">
                <strong className="block font-bold">Notifikasi Transparan Terkirim ke WhatsApp:</strong>
                <p className="mt-1 leading-relaxed">
                  &quot;Halo {order.customer?.fullName || order.senderName}, paket Anda [{order.proshipResi}] telah diverifikasi di HUB ekspedisi mitra. {order.overpaymentAmount > 0 ? `Berat aktual lebih ringan dari estimasi awal, selisih sebesar Rp ${order.overpaymentAmount.toLocaleString('id-ID')} telah otomatis ditambahkan ke E-Wallet Saldo Nasabah Proship Anda dan siap digunakan kembali.` : 'Seluruh status paket terpantau aman.'}&quot;
                </p>
              </div>
            </div>

            {/* HUB Webhook Simulation (Hidden by default in production) */}
            <div className="pt-2 border-t border-[#f1f5f9]">
              <button
                type="button"
                onClick={() => setShowDevSimulator(!showDevSimulator)}
                className="text-[11px] text-[#64748b] hover:text-[#00183b] flex items-center gap-1 font-medium"
              >
                <span className="material-symbols-outlined text-[14px]">tune</span>
                <span>{showDevSimulator ? 'Sembunyikan Panel Uji Coba HUB' : 'Opsi Pengujian Audit HUB Ekspedisi'}</span>
              </button>

              {showDevSimulator && (
                <div className="mt-2 bg-[#eff4ff] p-3 rounded-xl border border-[#dce9ff] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#00183b] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px] text-[#ff642d]">developer_mode</span>
                      Uji Verifikasi Selisih Berat Timbangan HUB
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs text-[#475569]">Berat Aktual HUB (kg):</label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-20 px-2 py-1 border border-[#cbd5e1] rounded bg-white font-mono-code text-xs font-bold text-[#00183b]"
                      value={simWeight}
                      onChange={(e) => setSimWeight(parseFloat(e.target.value))}
                    />
                    <button
                      type="button"
                      onClick={handleSimulateHubWebhook}
                      className="bg-[#00183b] hover:bg-[#0f2d59] text-white px-3 py-1 rounded text-xs font-bold transition-all"
                    >
                      Kirim Trigger Audit
                    </button>
                  </div>
                  {webhookFeedback && (
                    <div className="p-2 bg-white rounded border border-[#10b981] text-[11px] text-[#065f46]">
                      {webhookFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ROUTE JOURNEY STEPPER */}
          <div className="bg-white rounded-xl border border-[#cbd5e1] p-5 shadow-xs space-y-4">
            <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider block">
              Perjalanan Logistik (Live Stepper)
            </span>

            <div className="relative pl-6 space-y-4">
              <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-[#e2e8f0]"></div>

              {[
                {
                  title: 'Order Berhasil Dibuat',
                  time: new Date(order.createdAt).toLocaleString('id-ID'),
                  desc: `Estimasi awal dibuat oleh konsumen (${order.estimatedWeight} kg) tanpa timbangan.`,
                  done: true,
                },
                {
                  title: 'Penjemputan oleh Kurir',
                  time: 'Kurir Pickup Selesai',
                  desc: `Kurir ${order.courierName} mengambil paket fisik dengan kode pickup [${order.pickupCode}]. Kurir tidak menimbang di lokasi.`,
                  done: true,
                },
                {
                  title: 'Tiba di Sorting HUB & Verifikasi Berat Presisi',
                  time: order.hubAuditStatus !== 'PENDING_AUDIT' ? 'Selesai Diaudit' : 'Menunggu',
                  desc: `Paket masuk conveyor timbangan resmi. Hasil aktual: ${order.actualHubWeight || 'Audit berlangsung'} kg. Rekonsiliasi E-Wallet dieksekusi.`,
                  done: order.hubAuditStatus !== 'PENDING_AUDIT',
                  highlight: true,
                },
                {
                  title: 'Sedang Transit Antar Kota (In Transit)',
                  time: order.status === 'IN_TRANSIT' || order.status === 'DELIVERED' ? 'Sedang Bergerak' : 'Antre',
                  desc: `Menuju Gateway Kota Tujuan (${order.recipientCity}). SLA Deadline terpantau Autonomous AI.`,
                  done: order.status === 'IN_TRANSIT' || order.status === 'DELIVERED',
                },
                {
                  title: 'Paket Diterima (Delivered)',
                  time: order.status === 'DELIVERED' ? 'Selesai' : 'Estimasi Besok',
                  desc: `Diserahkan kepada ${order.recipientName}.`,
                  done: order.status === 'DELIVERED',
                },
              ].map((step, idx) => (
                <div key={idx} className="relative">
                  <div
                    className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                      step.done ? 'bg-[#10b981]' : 'bg-[#cbd5e1]'
                    } ${step.highlight ? 'ring-4 ring-[#10b981]/30' : ''}`}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0f172a]">{step.title}</span>
                      <span className="text-[10px] font-mono-code text-[#64748b]">{step.time}</span>
                    </div>
                    <p className="text-[11px] text-[#475569] mt-1">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function PelacakanHubAuditPage() {
  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full pt-20 pb-28 px-4 sm:px-6">
        <Suspense fallback={<div className="py-20 text-center text-xs text-[#64748b]">Memuat modul pelacakan...</div>}>
          <PelacakanContent />
        </Suspense>
      </main>
    </div>
  );
}
