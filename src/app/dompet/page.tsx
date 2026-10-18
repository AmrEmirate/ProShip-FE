'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { proshipApi } from '@/lib/api';

export default function DompetNasabahPage() {
  const [walletData, setWalletData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    proshipApi
      .getWallet('CUS-00125')
      .then((res) => {
        if (res.wallet) setWalletData(res.wallet);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full pt-20 pb-28 px-4 sm:px-6">
        <div className="flex flex-col space-y-4">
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
                    {walletData?.customerName || 'Bpk. Haryanto'} • {walletData?.customerId || 'CUS-00125'}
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

              <Link
                href="/"
                className="bg-[#ad3300] hover:bg-[#842500] text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                <span>Gunakan Saldo untuk Kirim Paket</span>
              </Link>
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
        </div>
      </main>
    </div>
  );
}
