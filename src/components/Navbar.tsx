'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { proshipApi } from '@/lib/api';

export default function Navbar() {
  const pathname = usePathname();
  const [walletBalance, setWalletBalance] = useState<number>(45000);
  const [customerName, setCustomerName] = useState<string>('Bpk. Haryanto');

  useEffect(() => {
    proshipApi
      .getWallet('CUS-00125')
      .then((res) => {
        if (res.wallet) {
          setWalletBalance(res.wallet.activeBalance);
          setCustomerName(res.wallet.customerName);
        }
      })
      .catch(() => {
        // Fallback default
      });
  }, []);

  const navItems = [
    { label: 'Order Baru', path: '/', icon: 'local_shipping' },
    { label: 'Resi Digital', path: '/resi-digital', icon: 'qr_code_2' },
    { label: 'Audit HUB & Lacak', path: '/pelacakan', icon: 'scale' },
    { label: 'AI Complaint', path: '/ai-dispute', icon: 'smart_toy' },
    { label: 'Dompet Saldo', path: '/dompet', icon: 'account_balance_wallet' },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#f8f9ff]/90 backdrop-blur-md border-b border-[#e2e8f0] pt-safe shadow-xs">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand & Customer ID */}
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-protek.png"
                alt="Logo Proship"
                className="h-8 w-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="flex flex-col">
                <span className="font-headline font-bold text-lg text-[#00183b] tracking-tight leading-none">
                  PROSHIP
                </span>
                <span className="text-[10px] text-[#475569] font-medium tracking-wide">
                  DIGITAL SHIPPING
                </span>
              </div>
            </Link>

            <span className="hidden sm:inline-flex items-center font-mono-code text-[11px] bg-[#dce9ff] text-[#00183b] px-2 py-0.5 rounded font-bold">
              CUS-00125
            </span>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#eff4ff] p-1 rounded-xl border border-[#dce9ff]">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#00183b] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#00183b] hover:bg-white/60'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities: Wallet Pill & POS Link */}
          <div className="flex items-center gap-2 shrink-0">
            {/* E-Wallet Active Pill */}
            <Link
              href="/dompet"
              className="flex items-center gap-2 bg-[#0f2d59] hover:bg-[#00183b] text-white px-3 py-1.5 rounded-xl shadow-xs transition-all border border-[#0f2d59]"
              title="Saldo E-Wallet Nasabah (Non-Withdrawable)"
            >
              <span className="material-symbols-outlined text-[#ff642d] text-[18px]">
                account_balance_wallet
              </span>
              <div className="flex flex-col text-right">
                <span className="text-[9px] text-[#7c95c8] uppercase font-bold leading-none">
                  Saldo E-Wallet
                </span>
                <span className="font-mono-code text-xs font-bold text-white leading-tight">
                  Rp {walletBalance.toLocaleString('id-ID')}
                </span>
              </div>
            </Link>

            {/* Quick Switcher to Akasia POS */}
            <a
              href="http://localhost:3001"
              target="_blank"
              rel="noreferrer"
              className="hidden md:flex items-center gap-1 bg-[#114b27] hover:bg-[#003316] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold tracking-tight shadow-xs transition-colors"
              title="Buka Terminal POS Kasir Akasia Logistik"
            >
              <span className="material-symbols-outlined text-[16px]">point_of_sale</span>
              <span>Buka Akasia POS</span>
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#e2e8f0] pb-safe shadow-lg">
        <div className="grid grid-cols-5 h-14">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-[#ad3300]' : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span className="truncate max-w-[64px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
