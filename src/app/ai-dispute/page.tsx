'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { proshipApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function AiDisputeContent() {
  const searchParams = useSearchParams();
  const resiParam = searchParams.get('resi') || '';
  const { customer } = useAuth();

  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]);

  const greetingName = customer?.fullName || 'Pelanggan Proship';
  const initialAiGreeting = `Halo ${greetingName}! Saya Autonomous AI Resolution Agent Proship. Saya siap menangani kendala pengiriman Anda tanpa perlu mengantre ke CS manusia. ${
    resiParam ? `Sebutkan kendala Anda terkait nomor resi [${resiParam}].` : 'Sebutkan kendala Anda atau ketik nomor Proship Resi (contoh: PS-XXXXXX).'
  }`;

  const [messages, setMessages] = useState<any[]>([
    {
      sender: 'ai',
      time: 'Baru saja',
      text: initialAiGreeting,
    },
  ]);

  useEffect(() => {
    proshipApi
      .getDisputeTickets()
      .then((res) => {
        if (res.tickets) setTickets(res.tickets);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    const userMsg = {
      sender: 'user',
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await proshipApi.chatAiDispute({
        message: text,
        proshipResi: resiParam || undefined,
        customerPhone: customer?.phone || undefined,
        channel: 'WHATSAPP',
      });

      if (res.success) {
        const aiMsg = {
          sender: 'ai',
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          text: res.aiReply,
          intent: res.intent,
          confidence: res.confidence,
          aiDiagnosis: res.aiDiagnosis,
          biteshipTicketRef: res.biteshipTicketRef,
          claimStatus: res.claimStatus,
          refundAmount: res.refundAmount,
          autoRefundExecuted: res.autoRefundExecuted,
        };
        setMessages((prev) => [...prev, aiMsg]);

        proshipApi.getDisputeTickets().then((r) => {
          if (r.tickets) setTickets(r.tickets);
        });
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          time: 'Gagal',
          text: `Maaf, terjadi kendala koneksi ke AI Engine: ${err.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    'Halo Proship, paket saya atas nama Ibu Siti kenapa belum sampai ya?',
    'Paket saya kardusnya basah dan pecah di jalan, saya minta klaim ganti rugi!',
    'Status di aplikasi sudah delivered tapi saya belum terima paketnya.',
    'Saya kirim 3 koli, baru 2 koli yang datang, koli ke-2 di mana?',
  ];

  return (
    <div className="flex flex-col space-y-4">
      {/* Header Banner: Autonomous AI Engine */}
      <div className="bg-[#0f2d59] text-white p-4 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ad3300] text-white flex items-center justify-center shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-[24px]">smart_toy</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-headline font-bold text-sm tracking-tight">
                Autonomous AI Complaint &amp; Dispute Resolver
              </span>
              <span className="text-[10px] bg-[#10b981] text-white font-bold px-1.5 py-0.5 rounded-full uppercase">
                Active 24/7
              </span>
            </div>
            <p className="text-[11px] text-[#7c95c8]">
              AI Frontline NLU • Terhubung langsung ke API Aggregator Biteship &amp; Kurir Direct
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#00183b] px-3 py-1.5 rounded-lg border border-[#162f4a] shrink-0 text-xs">
          <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping"></span>
          <span className="font-mono-code text-[11px] text-[#d7e2ff]">
            Resi Aktif: {resiParam}
          </span>
        </div>
      </div>

      {/* Quick Problem Pills */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-[#64748b] uppercase tracking-wider block">
          Pilih Cepat Skenario Keluhan / Komplain Konsumen:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {samplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="bg-white hover:bg-[#eff4ff] text-[#00183b] border border-[#cbd5e1] hover:border-[#00183b] px-2.5 py-1.5 rounded-lg text-xs transition-all text-left shadow-2xs"
            >
              &quot;{prompt}&quot;
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Chat Stream Card */}
      <div className="bg-white rounded-xl border border-[#cbd5e1] p-4 sm:p-5 shadow-xs flex flex-col h-[480px]">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-2">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] text-[#94a3b8]">
                <span className="font-bold">
                  {msg.sender === 'user' ? 'Anda (WhatsApp)' : 'Proship AI Engine'}
                </span>
                <span>• {msg.time}</span>
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed space-y-2 ${
                  msg.sender === 'user'
                    ? 'bg-[#00183b] text-white rounded-tr-none'
                    : 'bg-[#f8fafc] text-[#0f172a] border border-[#e2e8f0] rounded-tl-none'
                }`}
              >
                <p>{msg.text}</p>

                {/* AI Autonomous Execution Metadata Card */}
                {msg.sender === 'ai' && msg.intent && (
                  <div className="mt-2 pt-2 border-t border-[#e2e8f0] space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono-code bg-[#eff4ff] text-[#00183b] px-2 py-0.5 rounded font-bold">
                        Intent: {msg.intent} ({Math.round(msg.confidence * 100)}%)
                      </span>
                      {msg.biteshipTicketRef && (
                        <span className="text-[10px] font-mono-code bg-[#dce9ff] text-[#00183b] px-2 py-0.5 rounded">
                          Ticket: {msg.biteshipTicketRef}
                        </span>
                      )}
                    </div>

                    {msg.aiDiagnosis && (
                      <div className="bg-white p-2 rounded border border-[#cbd5e1] text-[#475569] text-[10px] leading-tight">
                        <strong className="block text-[#00183b]">Diagnosis AI:</strong>
                        {msg.aiDiagnosis}
                      </div>
                    )}

                    {/* Instant Wallet Refund Notification if Approved */}
                    {msg.autoRefundExecuted && (
                      <div className="bg-[#ecfdf5] border border-[#10b981] p-2.5 rounded-lg flex items-center justify-between text-[#065f46]">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[20px] text-[#10b981]">
                            check_circle
                          </span>
                          <div>
                            <span className="font-bold block">Autonomous Claim Approved</span>
                            <span className="text-[10px]">
                              Ganti rugi langsung ditransfer ke E-Wallet Saldo
                            </span>
                          </div>
                        </div>
                        <span className="font-mono-code font-bold text-sm text-[#10b981]">
                          + Rp {msg.refundAmount.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#64748b] bg-[#f8fafc] p-3 rounded-xl border border-[#e2e8f0] w-fit">
              <span className="animate-spin material-symbols-outlined text-[16px] text-[#ad3300]">
                progress_activity
              </span>
              <span>AI sedang menembak Helpdesk API Biteship dan mengevaluasi status rute...</span>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="pt-3 border-t border-[#f1f5f9] flex items-center gap-2">
          <input
            type="text"
            className="flex-1 border border-[#cbd5e1] rounded-xl px-3.5 py-2.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#00183b] outline-none"
            placeholder="Ketik pertanyaan keluhan atau chat WhatsApp ke AI..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button
            type="button"
            disabled={loading || !inputMessage.trim()}
            onClick={() => handleSendMessage()}
            className="bg-[#ad3300] hover:bg-[#842500] text-white p-2.5 rounded-xl transition-all disabled:opacity-50 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
          </button>
        </div>
      </div>

      {/* Historical AI Dispute Tickets */}
      <div className="bg-white rounded-xl border border-[#cbd5e1] p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-[#f1f5f9]">
          <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#ad3300] text-[18px]">
              confirmation_number
            </span>
            Histori Tiket Resolusi AI Terbuka
          </span>
          <span className="font-mono-code text-[11px] text-[#64748b]">
            {tickets.length} Tiket Tercatat
          </span>
        </div>

        <div className="space-y-2">
          {tickets.map((t, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code font-bold text-[#00183b] bg-white px-2 py-0.5 rounded border border-[#cbd5e1]">
                    {t.ticketId}
                  </span>
                  <span className="font-bold text-[#0f172a]">{t.intent}</span>
                  <span className="text-[10px] bg-[#dce9ff] text-[#00183b] px-1.5 py-0.2 rounded font-mono-code">
                    {t.order?.proshipResi}
                  </span>
                </div>
                <p className="text-[11px] text-[#475569] truncate max-w-lg">
                  {t.customerMessage}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono-code ${
                    t.claimStatus === 'CLAIM_APPROVED'
                      ? 'bg-[#10b981] text-white'
                      : 'bg-[#f59e0b] text-white'
                  }`}
                >
                  {t.claimStatus}
                </span>
                {t.refundAmount > 0 && (
                  <span className="block font-mono-code font-bold text-[11px] text-[#10b981]">
                    +Rp {t.refundAmount.toLocaleString('id-ID')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AiDisputePage() {
  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full pt-20 pb-28 px-4 sm:px-6">
        <Suspense fallback={<div className="py-20 text-center text-xs text-[#64748b]">Memuat modul AI Complaint...</div>}>
          <AiDisputeContent />
        </Suspense>
      </main>
    </div>
  );
}
