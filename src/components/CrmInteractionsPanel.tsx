import React, { useState } from 'react';
import { 
  Phone, 
  MessageSquare, 
  Plus, 
  Calendar, 
  User, 
  Clock, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Users,
  Search,
  Check,
  Edit
} from 'lucide-react';
import { CrmInteraction, Customer, Staff } from '../types';

interface CrmInteractionsPanelProps {
  interactions: CrmInteraction[];
  customers: Customer[];
  staff: Staff[];
  onAddInteraction: (payload: Omit<CrmInteraction, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateInteraction: (id: string, payload: Partial<CrmInteraction>) => Promise<void>;
  onDeleteInteraction: (id: string) => Promise<void>;
}

export default function CrmInteractionsPanel({
  interactions,
  customers,
  staff,
  onAddInteraction,
  onUpdateInteraction,
  onDeleteInteraction
}: CrmInteractionsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('ALL');

  // Form states
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formType, setFormType] = useState<CrmInteraction['type']>('PHONE');
  const [formNotes, setFormNotes] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formNextFollowUp, setFormNextFollowUp] = useState('');
  const [formStaffId, setFormStaffId] = useState('');
  const [formStatus, setFormStatus] = useState<'PENDING' | 'COMPLETED'>('PENDING');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerId || !formNotes) {
      alert('Lütfen müşteri ve görüşme notlarını doldurunuz.');
      return;
    }

    try {
      await onAddInteraction({
        customerId: formCustomerId,
        type: formType,
        notes: formNotes,
        date: formDate,
        nextFollowUpDate: formNextFollowUp || undefined,
        staffId: formStaffId || undefined,
        status: formStatus
      });
      setIsModalOpen(false);
      // Reset form
      setFormCustomerId('');
      setFormType('PHONE');
      setFormNotes('');
      setFormNextFollowUp('');
      setFormStaffId('');
      setFormStatus('PENDING');
    } catch (err) {
      alert('Görüşme kaydedilirken hata oluştu.');
    }
  };

  const toggleStatus = async (interaction: CrmInteraction) => {
    const nextStatus = interaction.status === 'PENDING' ? 'COMPLETED' : 'PENDING';
    await onUpdateInteraction(interaction.id, { status: nextStatus });
  };

  const getInteractionTypeLabel = (type: CrmInteraction['type']) => {
    switch (type) {
      case 'PHONE': return 'Telefon Görüşmesi';
      case 'MEETING': return 'Yüz Yüze Görüşme';
      case 'OFFER_REVISION': return 'Teklif Revizyonu';
      case 'COMPLAINT': return 'Müşteri Şikayeti';
      case 'COLLECTION_FOLLOW': return 'Tahsilat / Ödeme Görüşmesi';
      default: return type;
    }
  };

  const getInteractionTypeColor = (type: CrmInteraction['type']) => {
    switch (type) {
      case 'PHONE': return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'MEETING': return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'OFFER_REVISION': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'COMPLAINT': return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'COLLECTION_FOLLOW': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      default: return 'bg-stone-50 text-stone-800 border-stone-200';
    }
  };

  const getInteractionTypeIcon = (type: CrmInteraction['type']) => {
    switch (type) {
      case 'PHONE': return Phone;
      case 'MEETING': return Users;
      case 'OFFER_REVISION': return FileText;
      case 'COMPLAINT': return AlertCircle;
      case 'COLLECTION_FOLLOW': return Clock;
      default: return MessageSquare;
    }
  };

  // Filter lists
  const filteredInteractions = interactions.filter(item => {
    const cust = customers.find(c => c.id === item.customerId);
    const custName = cust ? cust.name.toLowerCase() : '';
    const notesLower = item.notes.toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch = custName.includes(searchLower) || notesLower.includes(searchLower);
    const matchesType = filterType === 'ALL' || item.type === filterType;

    return matchesSearch && matchesType;
  });

  // Reminders / Follow-up pending
  const todayStr = new Date().toISOString().split('T')[0];
  const pendingFollowups = interactions.filter(item => 
    item.status === 'PENDING' && 
    item.nextFollowUpDate && 
    item.nextFollowUpDate >= todayStr
  );

  return (
    <div className="space-y-6 font-sans">
      {/* Banner */}
      <div className="bg-[#3E362E] text-white p-6 md:p-8 rounded-[2rem] shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold font-sans flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-[#EAE2B7]" />
              Müşteri İlişkileri (CRM) Görüşme Notları & Takip Hattı
            </h2>
            <p className="text-xs text-white/70 mt-1 max-w-xl">
              Cari hesaplarınızla yaptığınız tüm telefon, e-posta, revizyon ve yüz yüze toplantıları kayıt altına alın. Yaklaşan geri dönüş hatırlatıcıları sayesinde hiçbir müşteriyi kaçırmayın.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto px-5 py-3 bg-[#D4A373] hover:bg-[#c99564] text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all shrink-0"
          >
            <Plus className="w-4 h-4" /> Yeni Görüşme Kaydı Ekle
          </button>
        </div>
      </div>

      {/* Grid Layout for Reminders & Interactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Upcoming Followups & Reminders */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-[#3E362E] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#F5F2ED] pb-3">
              <Clock className="w-4 h-4 text-rose-700" />
              Geri Dönüş Hatırlatmaları ({pendingFollowups.length})
            </h3>

            {pendingFollowups.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {pendingFollowups.map(item => {
                  const cust = customers.find(c => c.id === item.customerId);
                  const staffMember = staff.find(s => s.id === item.staffId);
                  return (
                    <div key={item.id} className="p-3.5 bg-rose-50/50 border border-rose-100 rounded-2xl space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-[#3E362E] text-xs leading-tight line-clamp-1">
                          {cust ? cust.name : 'Belirsiz Müşteri'}
                        </span>
                        <span className="text-[9px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded font-mono whitespace-nowrap">
                          Takip: {item.nextFollowUpDate}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 italic line-clamp-2 leading-relaxed">
                        "{item.notes}"
                      </p>
                      <div className="flex justify-between items-center text-[10px] text-[#8B8378] pt-1">
                        <span className="font-mono">Tarih: {item.date}</span>
                        {staffMember && <span>Sorumlu: <strong>{staffMember.name}</strong></span>}
                      </div>

                      <button
                        onClick={() => toggleStatus(item)}
                        className="w-full mt-1.5 py-1 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Check className="w-3 h-3" /> Geri Dönüşü Yapıldı (Kapat)
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 text-xs text-[#8B8378]">
                <CheckCircle2 className="w-8 h-8 text-emerald-600/60 mx-auto mb-2" />
                <p className="font-semibold">Harika! Yaklaşan Takip Yok</p>
                <p className="text-[10px] mt-0.5">Tüm müşteri dönüşleri tamamlanmış görünüyor.</p>
              </div>
            )}
          </div>

          <div className="bg-[#FDFCFB] border border-[#E6E0D5] p-5 rounded-[2rem] space-y-2">
            <span className="text-[10px] font-bold text-[#8B8378] uppercase tracking-wider">İlişkiler İstatistiği</span>
            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div className="bg-white p-3 rounded-xl border border-[#E6E0D5] text-center">
                <span className="text-[#8B8378] block">Toplam Görüşme</span>
                <span className="text-xl font-bold font-mono text-[#3E362E]">{interactions.length}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#E6E0D5] text-center">
                <span className="text-[#8B8378] block">Arama</span>
                <span className="text-xl font-bold font-mono text-sky-800">{interactions.filter(i => i.type === 'PHONE').length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Interactions History and Search Filter */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-sm space-y-4">
            
            {/* Search and Quick Filters Bar */}
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-[#8B8378] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Müşteri adına veya görüşme notuna göre ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[#FDFCFB] border border-[#E6E0D5] rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-[#3E362E]"
                />
              </div>

              {/* Type Category Badges */}
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'ALL', label: 'Tümü' },
                  { id: 'PHONE', label: 'Arama' },
                  { id: 'MEETING', label: 'Toplantı' },
                  { id: 'OFFER_REVISION', label: 'Revizyon' },
                  { id: 'COMPLAINT', label: 'Şikayet' }
                ].map(b => (
                  <button
                    key={b.id}
                    onClick={() => setFilterType(b.id)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      filterType === b.id 
                        ? 'bg-[#3E362E] text-white shadow-xs' 
                        : 'bg-[#F5F2ED] text-[#3E362E] hover:bg-[#EAE2B7]/40'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interaction Logs List */}
            <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
              {filteredInteractions.map(item => {
                const cust = customers.find(c => c.id === item.customerId);
                const staffMember = staff.find(s => s.id === item.staffId);
                const TypeIcon = getInteractionTypeIcon(item.type);

                return (
                  <div 
                    key={item.id} 
                    className="p-4 bg-white border border-[#E6E0D5] rounded-2xl hover:shadow-sm hover:border-[#D4A373]/40 transition-all space-y-2.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg border ${getInteractionTypeColor(item.type)}`}>
                          <TypeIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-[#3E362E] text-xs block">
                            {cust ? cust.name : 'Bilinmeyen Müşteri'}
                          </span>
                          <span className="text-[10px] text-[#8B8378]">
                            {getInteractionTypeLabel(item.type)}
                          </span>
                        </div>
                      </div>

                      {/* Status Badges */}
                      <button 
                        onClick={() => toggleStatus(item)}
                        className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold whitespace-nowrap transition-all ${
                          item.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status === 'COMPLETED' ? 'Tamamlandı' : 'Bekliyor'}
                      </button>
                    </div>

                    <p className="text-xs text-[#3E362E] leading-relaxed bg-[#F5F2ED]/25 p-3 rounded-xl border border-[#F5F2ED]/60 font-medium">
                      {item.notes}
                    </p>

                    <div className="flex flex-wrap items-center justify-between text-[10px] text-[#8B8378] pt-1">
                      <div className="flex gap-4">
                        <span className="font-mono">Tarih: <strong>{item.date}</strong></span>
                        {item.nextFollowUpDate && (
                          <span className="text-rose-800 font-bold font-mono">
                            Sonraki Arama: {item.nextFollowUpDate}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {staffMember && (
                          <span className="flex items-center gap-1 font-semibold">
                            <User className="w-3.5 h-3.5 text-stone-500" />
                            Görüşmeci: {staffMember.name}
                          </span>
                        )}
                        <button
                          onClick={() => {
                            if (confirm('Bu görüşme kaydını silmek istediğinize emin misiniz?')) {
                              onDeleteInteraction(item.id);
                            }
                          }}
                          className="p-1 hover:bg-rose-50 text-rose-600 rounded"
                          title="Kaydı Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredInteractions.length === 0 && (
                <div className="py-16 text-center text-stone-500">
                  <MessageSquare className="w-12 h-12 mx-auto text-[#8B8378]/30 mb-2" />
                  <p className="font-bold">Görüşme Kaydı Bulunmamaktadır</p>
                  <p className="text-xs mt-0.5">Yeni bir arama veya yüz yüze toplantı ekleyerek başlayabilirsiniz.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* -------------------- CRM DIALOG MODAL -------------------- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-base font-bold text-[#3E362E]">Yeni Görüşme Kaydı Ekle</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#8B8378] hover:text-[#3E362E]">
                Kapat
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Müşteri (Cari Hesap) *</label>
                <select
                  value={formCustomerId}
                  onChange={(e) => setFormCustomerId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-xs font-semibold"
                  required
                >
                  <option value="">Seçiniz...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Görüşme Türü *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as CrmInteraction['type'])}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB]"
                  >
                    <option value="PHONE">Telefon Görüşmesi</option>
                    <option value="MEETING">Yüz Yüze Görüşme</option>
                    <option value="OFFER_REVISION">Teklif Revizyonu</option>
                    <option value="COMPLAINT">Müşteri Şikayeti</option>
                    <option value="COLLECTION_FOLLOW">Tahsilat / Vade Hatırlatması</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Tarih *</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Görüşme Notu / Detay *</label>
                <textarea
                  rows={4}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Müşterinin talepleri, seçtiği kumaş kartelası, konuşulan teslimat vadeleri vb..."
                  className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-xs font-medium resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Geri Dönüş Tarihi (Opsiyonel)</label>
                  <input
                    type="date"
                    value={formNextFollowUp}
                    onChange={(e) => setFormNextFollowUp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Sorumlu Personel *</label>
                  <select
                    value={formStaffId}
                    onChange={(e) => setFormStaffId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB]"
                  >
                    <option value="">Seçiniz...</option>
                    {staff.filter(s => s.status === 'ACTIVE').map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.department})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#8B8378] uppercase block mb-1">Mevcut Takip Durumu</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={formStatus === 'PENDING'}
                      onChange={() => setFormStatus('PENDING')}
                      className="accent-[#3E362E]"
                    />
                    <span>Bekliyor (Açık Takip)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={formStatus === 'COMPLETED'}
                      onChange={() => setFormStatus('COMPLETED')}
                      className="accent-[#3E362E]"
                    />
                    <span>Tamamlandı / Arşivle</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-[#F5F2ED]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E6E0D5] rounded-xl hover:bg-stone-50 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#3E362E] hover:bg-[#52483E] text-white rounded-xl font-bold"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
