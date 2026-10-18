'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function LoginModal() {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth();
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setError('Masukkan nomor WhatsApp yang valid (minimal 9 digit)');
      return;
    }

    setSubmitting(true);
    try {
      await login(cleanPhone, fullName.trim() || undefined);
    } catch (err: any) {
      setError(err.message || 'Gagal masuk akun. Pastikan server aktif.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#dce9ff] relative overflow-hidden">
        {/* Accent glow background */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#ff642d]/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00183b] text-white flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-[22px]">phonelink_ring</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-lg text-[#00183b]">
                Masuk ke Proship
              </h3>
              <p className="text-xs text-[#64748b]">
                Login praktis via WhatsApp tanpa password
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Benefit bullet points */}
        <div className="bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl p-3 mb-5 space-y-1.5 text-xs text-[#334155]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#10b981] text-[16px]">check_circle</span>
            <span>Akses Saldo Dompet E-Wallet &amp; Otomatis Cashback Refund</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#10b981] text-[16px]">check_circle</span>
            <span>Simpan Buku Alamat Pengirim (tidak perlu ketik ulang)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#10b981] text-[16px]">check_circle</span>
            <span>Pelacakan Paket Mandiri &amp; Komplain AI Tanpa Antre CS</span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <span className="material-symbols-outlined text-red-500 text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#00183b] uppercase mb-1">
              Nomor WhatsApp Pengirim <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#94a3b8] text-[20px]">
                call
              </span>
              <input
                type="tel"
                placeholder="081234567890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-2 text-sm border border-[#cbd5e1] rounded-xl focus:ring-2 focus:ring-[#00183b] focus:border-transparent outline-none font-mono-code font-bold text-[#0f172a]"
              />
            </div>
            <p className="text-[11px] text-[#64748b] mt-1">
              Nomor ini digunakan untuk verifikasi resi &amp; notifikasi status pengiriman.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#00183b] uppercase mb-1">
              Nama Lengkap Pengirim (Opsional)
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#94a3b8] text-[20px]">
                person
              </span>
              <input
                type="text"
                placeholder="Contoh: Rian Pratama"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm border border-[#cbd5e1] rounded-xl focus:ring-2 focus:ring-[#00183b] focus:border-transparent outline-none text-[#0f172a]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={closeAuthModal}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-[#475569] hover:bg-[#f1f5f9] transition-colors border border-[#cbd5e1]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-[#00183b] hover:bg-[#0f2d59] text-white shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[16px]">login</span>
                  <span>Masuk Sekarang</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
