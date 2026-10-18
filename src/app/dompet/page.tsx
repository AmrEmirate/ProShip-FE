'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { proshipApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function DompetNasabahPage() {
  const { customer, openAuthModal, refreshCustomer } = useAuth();
  const [walletData, setWalletData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [topupModal, setTopupModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState(50000);
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupSuccess, setTopupSuccess] = useState<string | null>(null);

  const fetchWallet = () => {
    if (!customer?.customerId && !customer?.phone) {
      setLoading(false);
      setWalletData(null);
      return;
    }
    setLoading(true);
    proshipApi
      .getWallet(customer.customerId || customer.phone)
      .then((res) => {
        if (res.wallet) setWalletData(res.wallet);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWallet();
  }, [customer]);

  const handleExecuteTopup = async () => {
    if (!customer) {
      openAuthModal();
      return;
    }
    setTopupLoading(true);
    try {
      const res = await proshipApi.topupWallet(customer.customerId, topupAmount);
      if (res.success) {
        setTopupSuccess(res.message);
        fetchWallet();
        refreshCustomer();
        setTimeout(() => {
          setTopupModal(false);
          setTopupSuccess(null);
        }, 1500);
      }
    } catch (err: any) {
      alert(err.message || 'Gagal melakukan top up');
    } finally {
      setTopupLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full pt-20 pb-28 px-4 sm:px-6">
        <div className="flex flex-col space-y-4">
          {!customer && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-amber-600 text-[22px]">info</span>
                <div>
                  <span className="text-xs font-bold block">Anda belum masuk ke akun Proship</span>
                  <span className="text-[11px] text-amber-700">Masuk dengan nomor WhatsApp Anda untuk melihat riwayat saldo dan cashback pengembalian dana.</span>
                </div>
              </div>
              <button
                type="button"
                onClick={openAuthModal}
                className="bg-[#00183b] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shrink-0 hover:bg-[#0f2d59] transition-colors"
              >
                Masuk via WhatsApp
              </button>
            </div>
          )}

          {/* PRIMARY E-WALLET ACTIVE CARD */}
          <div className="bg-[#0f2d59] text-white rounded-2xl p-5 sm:p-7 shadow-lg relative overflow-hidden space-y-4">
            <div className="absolute -right-8 -top-8 w-40 h-40 bg-[#ff642d]/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff642d] text-[24px]">
                  account_balance_wallet
                </span>
                <div>
                  <span className="font-headline font-bold text-sm tracking-tight text-white block">
                    Dompet Saldo Nasabah (E-Wallet Proship)
                  </span>
                  <span className="text-[11px] text-[#7c95c8]">
                    {walletData?.customerName || customer?.fullName || 'Tamu Proship'} • {walletData?.customerId || customer?.customerId || 'Belum Masuk'}
                  </span>
                </div>
              </div>

              <span className="font-mono-code text-[10px] bg-[#ad3300] text-white font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                NON-WITHDRAWABLE
              </span>
            </div>

            {/* Big Numeric Balance */}
            <div className="relative z-10 py-2">
              <span className="text-xs text-[#7c95c8] uppercase font-mono-code tracking-widest block">
                Saldo Aktif Siap Pakai
              </span>
              <div className="font-mono-code text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
                Rp {walletData ? walletData.activeBalance.toLocaleString('id-ID') : '45.000'}
              </div>
              <span className="text-[11px] text-[#ffdbd0] mt-1 block">
                Khusus digunakan sebagai potongan ongkos kirim repeat order berikutnya
              </span>
            </div>

            {/* Quick Action Button */}
            <div className="relative z-10 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#7c95c8]">
                Didukung fitur Split Payment (Kombinasi Saldo + QRIS / VA)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTopupModal(true)}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                  <span>Top Up Saldo</span>
                </button>

                <Link
                  href="/"
                  className="bg-[#ad3300] hover:bg-[#842500] text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                  <span>Gunakan Saldo untuk Kirim Paket</span>
                </Link>
              </div>
            </div>
          </div>

          {/* OFFICIAL DISCLAIMER CARD (FROM BLUEPRINT) */}
          <div className="bg-[#fffbeb] border border-[#f59e0b] rounded-xl p-4 sm:p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-[#b45309]">
              <span className="material-symbols-outlined text-[20px]">policy</span>
              <span className="text-xs font-bold uppercase tracking-wider">
                Klausul &amp; Ketentuan Resmi Saldo E-Wallet Proship
              </span>
            </div>

            <p className="text-xs text-[#92400e] leading-relaxed">
              {walletData?.disclaimerClause ||
                'Seluruh dana kelebihan bayar (overpayment) yang timbul akibat selisih antara estimasi awal konsumen dengan hasil penimbangan resmi di HUB kurir akan disimpan ke dalam akun E-Wallet / Saldo Nasabah Proship. Dana saldo ini bersifat non-withdrawable (tidak dapat ditarik tunai atau ditransfer ke rekening bank pribadi) dan HANYA DAPAT DIGUNAKAN KEMBALI untuk pembayaran transaksi pengiriman berikutnya (repeat order) di platform Proship. Jika saldo tidak mencukupi untuk ongkir order berikutnya, sistem mendukung fitur Split Payment (Kombinasi Saldo E-Wallet + QRIS / Virtual Account).'}
            </p>
          </div>

          {/* Three Metric Breakdown Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-4 rounded-xl border border-[#cbd5e1] shadow-xs">
              <span className="text-[10px] font-mono-code text-[#64748b] uppercase block">
                Refund Selisih Timbangan HUB
              </span>
              <span className="font-mono-code text-lg font-bold text-[#10b981] mt-1 block">
                + Rp {walletData?.statistics?.totalOverpaymentCredited.toLocaleString('id-ID') || '14.000'}
              </span>
              <span className="text-[10px] text-[#94a3b8] mt-0.5 block">
                Audit otomatis conveyor HUB
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#cbd5e1] shadow-xs">
              <span className="text-[10px] font-mono-code text-[#64748b] uppercase block">
                Kompensasi Klaim AI
              </span>
              <span className="font-mono-code text-lg font-bold text-[#0284c7] mt-1 block">
                + Rp {walletData?.statistics?.totalClaimsRefunded.toLocaleString('id-ID') || '31.000'}
              </span>
              <span className="text-[10px] text-[#94a3b8] mt-0.5 block">
                Penyelesaian tiket autonomous
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#cbd5e1] shadow-xs">
              <span className="text-[10px] font-mono-code text-[#64748b] uppercase block">
                Digunakan untuk Ongkir
              </span>
              <span className="font-mono-code text-lg font-bold text-[#ad3300] mt-1 block">
                - Rp {walletData?.statistics?.totalUsedForOrders.toLocaleString('id-ID') || '0'}
              </span>
              <span className="text-[10px] text-[#94a3b8] mt-0.5 block">
                Potongan order repeat
              </span>
            </div>
          </div>

          {/* Mutation Ledger Timeline */}
          <div className="bg-white rounded-xl border border-[#cbd5e1] p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-[#f1f5f9]">
              <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#ad3300] text-[18px]">
                  receipt_long
                </span>
                Mutasi Buku Besar Saldo Nasabah (Ledger)
              </span>
              <span className="font-mono-code text-[11px] text-[#64748b]">
                Real-Time Synced
              </span>
            </div>

            <div className="space-y-2">
              {walletData?.transactions && walletData.transactions.length > 0 ? (
                walletData.transactions.map((trx: any, idx: number) => {
                  const isCredit = trx.type.startsWith('CREDIT');
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            isCredit ? 'bg-[#ecfdf5] text-[#10b981]' : 'bg-[#fff5f2] text-[#ad3300]'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {isCredit ? 'arrow_downward' : 'arrow_upward'}
                          </span>
                        </div>
                        <div>
                          <span className="font-bold text-[#0f172a] block">
                            {trx.description}
                          </span>
                          <span className="font-mono-code text-[10px] text-[#94a3b8]">
                            {new Date(trx.createdAt).toLocaleString('id-ID')} • {trx.type}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono-code font-bold text-sm block ${
                            isCredit ? 'text-[#10b981]' : 'text-[#ad3300]'
                          }`}
                        >
                          {isCredit ? '+' : '-'} Rp {trx.amount.toLocaleString('id-ID')}
                        </span>
                        <span className="font-mono-code text-[10px] text-[#64748b]">
                          Saldo: Rp {trx.balanceAfter.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-[#94a3b8]">
                  Belum ada mutasi saldo tercatat
                </div>
              )}
            </div>
          </div>

          {/* Top Up Simulation Modal */}
          {topupModal && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#cbd5e1] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#f1f5f9]">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#ff642d] text-[24px]">
                      account_balance_wallet
                    </span>
                    <h3 className="font-headline font-bold text-base text-[#00183b]">
                      Top Up Saldo E-Wallet Proship
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTopupModal(false)}
                    className="text-[#94a3b8] hover:text-[#00183b]"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="bg-[#fffbeb] p-3 rounded-xl border border-[#f59e0b]/30 text-xs text-[#92400e]">
                  Saldo top-up bersifat non-withdrawable dan otomatis menjadi pengurang ongkir pengiriman berikutnya.
                </div>

                <div>
                  <label className="text-xs font-bold text-[#64748b] block mb-2">
                    Pilih Nominal Top Up:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[20000, 50000, 100000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTopupAmount(amt)}
                        className={`py-2 rounded-lg font-mono-code text-xs font-bold border transition-all ${
                          topupAmount === amt
                            ? 'bg-[#00183b] text-white border-[#00183b]'
                            : 'bg-[#f8f9ff] text-[#00183b] border-[#cbd5e1] hover:bg-[#eff4ff]'
                        }`}
                      >
                        Rp {amt.toLocaleString('id-ID')}
                      </button>
                    ))}
                  </div>
                </div>

                {topupSuccess && (
                  <div className="p-3 bg-[#10b981]/10 text-[#047857] text-xs font-bold rounded-xl border border-[#10b981]/20 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span>{topupSuccess}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTopupModal(false)}
                    className="flex-1 py-2.5 border border-[#cbd5e1] rounded-xl text-xs font-bold text-[#64748b] hover:bg-[#f8f9ff]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={topupLoading}
                    onClick={handleExecuteTopup}
                    className="flex-1 py-2.5 bg-[#ad3300] hover:bg-[#842500] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
                  >
                    {topupLoading ? (
                      <span className="animate-spin material-symbols-outlined text-[16px]">
                        progress_activity
                      </span>
                    ) : (
                      <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                    )}
                    <span>Bayar via QRIS</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
