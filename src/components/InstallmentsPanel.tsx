import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Trash2,
  ChevronDown,
  ChevronUp,
  HandCoins,
  AlertCircle,
  CheckCircle2,
  Clock,
  Wallet,
  CalendarDays
} from 'lucide-react';
import { InstallmentPlan, Installment, Customer } from '../types';

interface InstallmentsPanelProps {
  plans: InstallmentPlan[];
  customers: Customer[];
  formatCurrency: (val: number) => string;
  onAddPlan: (payload: {
    customerId: string;
    title: string;
    totalAmount: number;
    downPayment: number;
    installmentCount: number;
    firstDueDate: string;
    notes?: string;
  }) => Promise<void>;
  onPayInstallment: (planId: string, installmentNo: number, amount: number, date: string) => Promise<void>;
  onDeletePlan: (id: string) => Promise<void>;
}

export default function InstallmentsPanel({
  plans,
  customers,
  formatCurrency,
  onAddPlan,
  onPayInstallment,
  onDeletePlan
}: InstallmentsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);

  // Yeni plan modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTotal, setFormTotal] = useState(0);
  const [formDownPayment, setFormDownPayment] = useState(0);
  const [formCount, setFormCount] = useState(6);
  const [formFirstDue, setFormFirstDue] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  });
  const [formNotes, setFormNotes] = useState('');

  // Tahsilat modal state
  const [payTarget, setPayTarget] = useState<{ plan: InstallmentPlan; installment: Installment } | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split('T')[0]);

  const today = new Date().toISOString().split('T')[0];

  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || 'Bilinmeyen Müşteri';

  const getPaidTotal = (plan: InstallmentPlan) =>
    plan.downPayment + plan.installments.reduce((sum, i) => sum + i.paidAmount, 0);

  const getRemaining = (plan: InstallmentPlan) => Math.max(0, plan.totalAmount - getPaidTotal(plan));

  const isOverdue = (inst: Installment) => inst.status !== 'PAID' && inst.dueDate < today;

  const getNextDue = (plan: InstallmentPlan) => plan.installments.find(i => i.status !== 'PAID');

  // Özet kartlar
  const activePlans = plans.filter(p => p.status === 'ACTIVE');
  const totalReceivable = activePlans.reduce((sum, p) => sum + getRemaining(p), 0);
  const totalCollected = plans.reduce((sum, p) => sum + getPaidTotal(p), 0);
  const overdueInstallments = activePlans.flatMap(p =>
    p.installments.filter(isOverdue).map(i => ({ plan: p, inst: i }))
  );
  const overdueAmount = overdueInstallments.reduce((sum, x) => sum + (x.inst.amount - x.inst.paidAmount), 0);

  const filteredPlans = plans
    .filter(p => statusFilter === 'ALL' || p.status === statusFilter)
    .filter(p => {
      const term = searchTerm.toLowerCase();
      return getCustomerName(p.customerId).toLowerCase().includes(term) || p.title.toLowerCase().includes(term);
    })
    .sort((a, b) => (a.status === b.status ? b.createdAt.localeCompare(a.createdAt) : a.status === 'ACTIVE' ? -1 : 1));

  const financedPreview = formTotal - formDownPayment;
  const perInstallmentPreview = formCount > 0 && financedPreview > 0 ? financedPreview / formCount : 0;

  const resetForm = () => {
    setFormCustomerId('');
    setFormTitle('');
    setFormTotal(0);
    setFormDownPayment(0);
    setFormCount(6);
    setFormNotes('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerId || !formTitle) return alert('Lütfen müşteri seçiniz ve açıklama giriniz.');
    if (formTotal <= 0) return alert('Toplam tutar sıfırdan büyük olmalıdır.');
    if (formDownPayment >= formTotal) return alert('Peşinat, toplam tutardan küçük olmalıdır.');
    if (formCount < 1) return alert('Taksit sayısı en az 1 olmalıdır.');

    try {
      await onAddPlan({
        customerId: formCustomerId,
        title: formTitle,
        totalAmount: formTotal,
        downPayment: formDownPayment,
        installmentCount: formCount,
        firstDueDate: formFirstDue,
        notes: formNotes || undefined
      });
      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      alert('Veresiye kaydı oluşturulurken hata oluştu.');
    }
  };

  const openPayModal = (plan: InstallmentPlan, installment: Installment) => {
    setPayTarget({ plan, installment });
    setPayAmount(Math.round((installment.amount - installment.paidAmount) * 100) / 100);
    setPayDate(new Date().toISOString().split('T')[0]);
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    if (payAmount <= 0) return alert('Ödeme tutarı sıfırdan büyük olmalıdır.');
    const remaining = payTarget.installment.amount - payTarget.installment.paidAmount;
    if (payAmount > remaining + 0.005) return alert(`Tutar, taksit kalanından (${formatCurrency(remaining)}) fazla olamaz.`);

    try {
      await onPayInstallment(payTarget.plan.id, payTarget.installment.no, payAmount, payDate);
      setPayTarget(null);
    } catch (err) {
      alert('Tahsilat kaydedilirken hata oluştu.');
    }
  };

  const getInstallmentBadge = (inst: Installment) => {
    if (inst.status === 'PAID')
      return <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">Ödendi</span>;
    if (isOverdue(inst))
      return <span className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-xs font-semibold">Gecikti</span>;
    if (inst.status === 'PARTIAL')
      return <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold">Kısmi Ödendi</span>;
    return <span className="bg-stone-100 text-stone-700 px-3 py-1 rounded-full text-xs font-semibold">Bekliyor</span>;
  };

  return (
    <div className="space-y-6">
      {/* ÖZET KARTLAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[1.5rem] border border-[#E6E0D5] p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-[#D4A373]/15 rounded-xl flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#D4A373]" />
            </div>
            <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Açık Veresiye</p>
          </div>
          <p className="text-2xl font-bold text-[#3E362E]">{formatCurrency(totalReceivable)}</p>
          <p className="text-xs text-[#8B8378] mt-1">{activePlans.length} aktif kayıt</p>
        </div>
        <div className="bg-white rounded-[1.5rem] border border-[#E6E0D5] p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Wallet className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Tahsil Edilen</p>
          </div>
          <p className="text-2xl font-bold text-emerald-700">{formatCurrency(totalCollected)}</p>
          <p className="text-xs text-[#8B8378] mt-1">Peşinatlar dahil</p>
        </div>
        <div className="bg-white rounded-[1.5rem] border border-[#E6E0D5] p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-rose-100 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-rose-700" />
            </div>
            <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Geciken Taksit</p>
          </div>
          <p className="text-2xl font-bold text-rose-700">{formatCurrency(overdueAmount)}</p>
          <p className="text-xs text-[#8B8378] mt-1">{overdueInstallments.length} taksit vadesi geçti</p>
        </div>
        <div className="bg-white rounded-[1.5rem] border border-[#E6E0D5] p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-sky-100 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-sky-700" />
            </div>
            <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Kapanan Defter</p>
          </div>
          <p className="text-2xl font-bold text-[#3E362E]">{plans.filter(p => p.status === 'COMPLETED').length}</p>
          <p className="text-xs text-[#8B8378] mt-1">Tamamlanan veresiye kaydı</p>
        </div>
      </div>

      {/* ARAÇ ÇUBUĞU */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B8378]" />
            <input
              type="text"
              placeholder="Müşteri veya açıklama ara..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'COMPLETED')}
            className="px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
          >
            <option value="ALL">Tümü</option>
            <option value="ACTIVE">Devam Edenler</option>
            <option value="COMPLETED">Kapananlar</option>
          </select>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#D4A373] hover:bg-[#c29260] text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          Yeni Veresiye Kaydı
        </button>
      </div>

      {/* PLAN LİSTESİ */}
      {filteredPlans.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-12 text-center">
          <BookOpen className="w-10 h-10 text-[#D4A373] mx-auto mb-3" />
          <p className="text-[#3E362E] font-semibold">Veresiye defterinde kayıt bulunamadı.</p>
          <p className="text-sm text-[#8B8378] mt-1">Elden taksitle satış yaptığınız müşterileri "Yeni Veresiye Kaydı" ile ekleyin.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPlans.map(plan => {
            const paid = getPaidTotal(plan);
            const remaining = getRemaining(plan);
            const progress = plan.totalAmount > 0 ? Math.min(100, (paid / plan.totalAmount) * 100) : 0;
            const nextDue = getNextDue(plan);
            const hasOverdue = plan.installments.some(isOverdue);
            const isExpanded = expandedPlanId === plan.id;

            return (
              <div key={plan.id} className="bg-white rounded-[2rem] border border-[#E6E0D5] overflow-hidden">
                {/* Plan başlığı */}
                <button
                  onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                  className="w-full text-left p-5 md:p-6 hover:bg-[#FDFCFB] transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-[#3E362E]">{getCustomerName(plan.customerId)}</h3>
                        {plan.status === 'COMPLETED' ? (
                          <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">Kapandı</span>
                        ) : hasOverdue ? (
                          <span className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-xs font-semibold">Geciken Taksit Var</span>
                        ) : (
                          <span className="bg-[#EAE2B7] text-[#3E362E] px-3 py-1 rounded-full text-xs font-semibold">Devam Ediyor</span>
                        )}
                      </div>
                      <p className="text-sm text-[#8B8378] mt-1">{plan.title}</p>
                      {nextDue && plan.status === 'ACTIVE' && (
                        <p className="text-xs text-[#8B8378] mt-1 flex items-center gap-1">
                          <CalendarDays className="w-3.5 h-3.5" />
                          Sıradaki: {nextDue.no}. taksit — {new Date(nextDue.dueDate).toLocaleDateString('tr-TR')} ({formatCurrency(nextDue.amount - nextDue.paidAmount)})
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right">
                        <p className="text-xs text-[#8B8378]">Toplam / Kalan</p>
                        <p className="font-bold text-[#3E362E]">{formatCurrency(plan.totalAmount)}</p>
                        <p className={`text-sm font-semibold ${remaining > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                          {formatCurrency(remaining)}
                        </p>
                      </div>
                      <div className="w-28 hidden sm:block">
                        <div className="w-full bg-[#F5F2ED] h-2 rounded-full overflow-hidden">
                          <div className="bg-[#D4A373] h-full rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                        </div>
                        <p className="text-[10px] text-[#8B8378] mt-1 text-center">%{progress.toFixed(0)} tahsil edildi</p>
                      </div>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-[#8B8378]" /> : <ChevronDown className="w-5 h-5 text-[#8B8378]" />}
                    </div>
                  </div>
                </button>

                {/* Taksit detayları */}
                {isExpanded && (
                  <div className="border-t border-[#F5F2ED] p-5 md:p-6 bg-[#FDFCFB]">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
                      <div className="text-sm text-[#8B8378] space-x-4">
                        {plan.downPayment > 0 && <span>Peşinat: <b className="text-[#3E362E]">{formatCurrency(plan.downPayment)}</b></span>}
                        <span>Taksit: <b className="text-[#3E362E]">{plan.installments.length} ay</b></span>
                        {plan.notes && <span>Not: <b className="text-[#3E362E]">{plan.notes}</b></span>}
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Bu veresiye kaydını silmek istediğinize emin misiniz? (Bağlı cari hareketler de silinecektir!)')) {
                            onDeletePlan(plan.id);
                          }
                        }}
                        className="text-rose-600 hover:text-rose-800 text-xs font-semibold flex items-center gap-1 self-start sm:self-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Kaydı Sil
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs text-[#8B8378] uppercase tracking-wider border-b border-[#E6E0D5]">
                            <th className="py-2 pr-4">Taksit</th>
                            <th className="py-2 pr-4">Vade</th>
                            <th className="py-2 pr-4">Tutar</th>
                            <th className="py-2 pr-4">Ödenen</th>
                            <th className="py-2 pr-4">Kalan</th>
                            <th className="py-2 pr-4">Durum</th>
                            <th className="py-2"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {plan.installments.map(inst => (
                            <tr key={inst.no} className="border-b border-[#F5F2ED] last:border-0">
                              <td className="py-3 pr-4 font-semibold text-[#3E362E]">{inst.no}. Taksit</td>
                              <td className={`py-3 pr-4 ${isOverdue(inst) ? 'text-rose-700 font-semibold' : 'text-[#3E362E]'}`}>
                                {new Date(inst.dueDate).toLocaleDateString('tr-TR')}
                              </td>
                              <td className="py-3 pr-4 text-[#3E362E]">{formatCurrency(inst.amount)}</td>
                              <td className="py-3 pr-4 text-emerald-700">
                                {formatCurrency(inst.paidAmount)}
                                {inst.paidDate && inst.paidAmount > 0 && (
                                  <span className="text-[10px] text-[#8B8378] block">{new Date(inst.paidDate).toLocaleDateString('tr-TR')}</span>
                                )}
                              </td>
                              <td className="py-3 pr-4 text-[#3E362E]">{formatCurrency(Math.max(0, inst.amount - inst.paidAmount))}</td>
                              <td className="py-3 pr-4">{getInstallmentBadge(inst)}</td>
                              <td className="py-3 text-right">
                                {inst.status !== 'PAID' && plan.status === 'ACTIVE' && (
                                  <button
                                    onClick={() => openPayModal(plan, inst)}
                                    className="bg-[#3E362E] hover:bg-[#52483E] text-white px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
                                  >
                                    <HandCoins className="w-3.5 h-3.5" /> Tahsilat
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: YENİ VERESİYE KAYDI */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">Yeni Veresiye / Elden Taksit Kaydı</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#8B8378] hover:text-[#3E362E] text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Müşteri *</label>
                <select
                  value={formCustomerId}
                  onChange={e => setFormCustomerId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                >
                  <option value="">Müşteri Seçiniz...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Açıklama *</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="Örn: Chester Koltuk Takımı + Yemek Masası"
                  className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Toplam Tutar (₺) *</label>
                  <input
                    type="number"
                    min={0}
                    value={formTotal || ''}
                    onChange={e => setFormTotal(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Peşinat (₺)</label>
                  <input
                    type="number"
                    min={0}
                    value={formDownPayment || ''}
                    onChange={e => setFormDownPayment(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Taksit Sayısı (Ay) *</label>
                  <input
                    type="number"
                    min={1}
                    max={48}
                    value={formCount || ''}
                    onChange={e => setFormCount(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">İlk Taksit Vadesi *</label>
                  <input
                    type="date"
                    value={formFirstDue}
                    onChange={e => setFormFirstDue(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Not</label>
                <textarea
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  rows={2}
                  placeholder="Örn: Ödemeler her ayın 15'inde elden alınacak."
                  className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                />
              </div>

              {financedPreview > 0 && formCount > 0 && (
                <div className="bg-[#F5F2ED] rounded-xl p-4 text-sm text-[#3E362E] flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#D4A373] shrink-0" />
                  <span>
                    Peşinat sonrası <b>{formatCurrency(financedPreview)}</b>, aylık yaklaşık{' '}
                    <b>{formatCurrency(perInstallmentPreview)}</b> olmak üzere <b>{formCount} taksitte</b> tahsil edilecek.
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#E6E0D5] text-[#3E362E] hover:bg-[#FDFCFB]"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="bg-[#D4A373] hover:bg-[#c29260] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md"
                >
                  Defteri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TAKSİT TAHSİLATI */}
      {payTarget && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">Elden Taksit Tahsilatı</h3>
              <button onClick={() => setPayTarget(null)} className="text-[#8B8378] hover:text-[#3E362E] text-xl leading-none">&times;</button>
            </div>
            <p className="text-sm text-[#8B8378] mb-4">
              <b className="text-[#3E362E]">{getCustomerName(payTarget.plan.customerId)}</b> — {payTarget.plan.title}
              <br />
              {payTarget.installment.no}. Taksit, kalan:{' '}
              <b className="text-[#3E362E]">{formatCurrency(payTarget.installment.amount - payTarget.installment.paidAmount)}</b>
            </p>
            <form onSubmit={handlePay} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Tahsil Edilen Tutar (₺) *</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={payAmount || ''}
                  onChange={e => setPayAmount(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8B8378] uppercase tracking-wider mb-1.5">Tahsilat Tarihi</label>
                <input
                  type="date"
                  value={payDate}
                  onChange={e => setPayDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#E6E0D5] rounded-xl text-sm focus:outline-none focus:border-[#D4A373]"
                />
              </div>
              <p className="text-xs text-[#8B8378]">Tahsilat, cari hesaba "Nakit Tahsilat" olarak otomatik işlenir.</p>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#E6E0D5] text-[#3E362E] hover:bg-[#FDFCFB]"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="bg-[#3E362E] hover:bg-[#52483E] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md inline-flex items-center gap-2"
                >
                  <HandCoins className="w-4 h-4" /> Tahsilatı Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
