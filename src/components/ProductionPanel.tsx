import React, { useState } from 'react';
import { 
  Wrench, 
  Calendar, 
  User, 
  FileText, 
  ArrowRight, 
  ArrowLeft, 
  Clipboard, 
  Truck, 
  CheckCircle,
  Package,
  Search,
  Check
} from 'lucide-react';
import { Document, Staff, OrderStatus } from '../types';

interface ProductionPanelProps {
  documents: Document[];
  staff: Staff[];
  onUpdateDocument: (docId: string, payload: Partial<Document>) => Promise<void>;
  formatCurrency: (amount: number) => string;
}

export default function ProductionPanel({ 
  documents, 
  staff, 
  onUpdateDocument,
  formatCurrency 
}: ProductionPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  
  // States for the inline quick edit
  const [estDelivery, setEstDelivery] = useState('');
  const [prodNotes, setProdNotes] = useState('');
  const [assignedStaff, setAssignedStaff] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Filter orders
  const orders = documents.filter(d => 
    d.type === 'ORDER' &&
    (d.documentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
     d.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     (d.productionNotes && d.productionNotes.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  // Filter staff by related roles (PRODUCTION, WAREHOUSE, etc)
  const productionStaffList = staff.filter(s => s.status === 'ACTIVE');

  // Kanban columns
  const columns: { id: OrderStatus; label: string; bg: string; text: string; icon: any }[] = [
    { 
      id: 'PRODUCTION', 
      label: 'Üretimde (Ahşap & Döşeme)', 
      bg: 'bg-amber-50 border-amber-200', 
      text: 'text-amber-800', 
      icon: Wrench 
    },
    { 
      id: 'WAREHOUSE', 
      label: 'Depoda (Kontrol & Paket)', 
      bg: 'bg-blue-50 border-blue-200', 
      text: 'text-blue-800', 
      icon: Package 
    },
    { 
      id: 'READY_DELIVERY', 
      label: 'Sevkiyata Hazır', 
      bg: 'bg-emerald-50 border-emerald-200', 
      text: 'text-emerald-800', 
      icon: Truck 
    },
    { 
      id: 'DELIVERED', 
      label: 'Teslim Edildi', 
      bg: 'bg-stone-50 border-stone-200', 
      text: 'text-stone-700', 
      icon: CheckCircle 
    }
  ];

  const handleOpenQuickEdit = (doc: Document) => {
    setSelectedDocId(doc.id);
    setEstDelivery(doc.estimatedDeliveryDate || '');
    setProdNotes(doc.productionNotes || '');
    setAssignedStaff(doc.assignedStaffId || '');
  };

  const handleSaveQuickEdit = async (docId: string) => {
    setIsSaving(true);
    try {
      await onUpdateDocument(docId, {
        estimatedDeliveryDate: estDelivery || undefined,
        productionNotes: prodNotes || undefined,
        assignedStaffId: assignedStaff || undefined
      });
      setSelectedDocId(null);
    } catch (err) {
      alert('Hata oluştu.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoveStatus = async (doc: Document, direction: 'forward' | 'backward') => {
    const statuses: OrderStatus[] = ['PRODUCTION', 'WAREHOUSE', 'READY_DELIVERY', 'DELIVERED'];
    const currentIndex = statuses.indexOf(doc.status as OrderStatus);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex + (direction === 'forward' ? 1 : -1);
    if (nextIndex >= 0 && nextIndex < statuses.length) {
      const nextStatus = statuses[nextIndex];
      await onUpdateDocument(doc.id, { status: nextStatus });
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-[#3E362E] text-white p-6 md:p-8 rounded-[2rem] shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold font-sans flex items-center gap-2">
              <Wrench className="w-6 h-6 text-[#EAE2B7]" />
              Akıllı Üretim & Sipariş Takip Paneli
            </h2>
            <p className="text-xs text-white/70 mt-1 max-w-xl">
              Mobilya siparişlerinin kesimhaneden döşemeye, kalite kontrolden sevkiyata kadarki tüm üretim aşamalarını canlı takip edin. Personel atayarak iş dağılımını optimize edin.
            </p>
          </div>
          <div className="bg-white/10 px-4 py-2.5 rounded-xl border border-white/10 shrink-0">
            <span className="text-[10px] text-white/60 uppercase block font-semibold tracking-wider">Aktif Üretim Hacmi</span>
            <span className="text-xl font-bold font-mono text-[#EAE2B7]">
              {documents.filter(d => d.type === 'ORDER' && d.status !== 'DELIVERED').length} Sipariş
            </span>
          </div>
        </div>
      </div>

      {/* Filter and stats */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6E0D5] shadow-xs flex flex-col md:flex-row justify-between items-center gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-[#8B8378] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Sipariş kodu, üretim notu veya varyant ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#FDFCFB] border border-[#E6E0D5] rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-[#3E362E]"
          />
        </div>
        <div className="flex gap-4 text-xs font-mono text-[#8B8378]">
          <span>🔴 Üretimde: <strong className="text-amber-800">{orders.filter(o => o.status === 'PRODUCTION').length}</strong></span>
          <span>🔵 Depoda: <strong className="text-blue-800">{orders.filter(o => o.status === 'WAREHOUSE').length}</strong></span>
          <span>🟢 Hazır: <strong className="text-emerald-800">{orders.filter(o => o.status === 'READY_DELIVERY').length}</strong></span>
        </div>
      </div>

      {/* Kanban Board Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 items-start">
        {columns.map(col => {
          const colOrders = orders.filter(o => o.status === col.id);
          const ColIcon = col.icon;
          return (
            <div key={col.id} className="bg-[#FDFCFB] border border-[#E6E0D5] rounded-[2rem] p-4 min-h-[500px] flex flex-col">
              {/* Column Title */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#F5F2ED]">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${col.bg} ${col.text}`}>
                    <ColIcon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-[#3E362E]">{col.label}</span>
                </div>
                <span className="bg-[#F5F2ED] text-[#3E362E] font-mono font-bold text-[10px] px-2 py-0.5 rounded-full">
                  {colOrders.length}
                </span>
              </div>

              {/* Order Cards inside Column */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
                {colOrders.map(doc => {
                  const isEditing = selectedDocId === doc.id;
                  const assignedPerson = staff.find(s => s.id === doc.assignedStaffId);
                  const totalItems = doc.items.reduce((sum, item) => sum + item.quantity, 0);

                  return (
                    <div 
                      key={doc.id}
                      className="bg-white border border-[#E6E0D5] rounded-2xl p-4 hover:shadow-md transition-all space-y-3 relative group"
                    >
                      {/* Document Meta Header */}
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                            {doc.documentNo}
                          </span>
                          <span className="text-[9px] text-[#8B8378] block mt-1 font-mono">
                            Tarih: {doc.date}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-[#3E362E] text-right">
                          {formatCurrency(doc.grandTotal)}
                        </span>
                      </div>

                      {/* Items List Summary */}
                      <div className="bg-[#F5F2ED]/40 p-2.5 rounded-xl border border-[#F5F2ED]/80 space-y-1">
                        {doc.items.map((item, idx) => (
                          <div key={idx} className="text-xs text-[#3E362E] flex justify-between items-start gap-2">
                            <span className="line-clamp-1 font-semibold">
                              {item.name}
                            </span>
                            <span className="text-[10px] text-[#8B8378] font-mono font-bold shrink-0">
                              x{item.quantity} adet
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Dynamic Production Details Display */}
                      <div className="text-[11px] space-y-1 border-t border-[#F5F2ED]/80 pt-2.5">
                        {doc.estimatedDeliveryDate && (
                          <p className="flex items-center gap-1.5 text-rose-800 font-medium">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Öngörülen Teslim: <strong>{doc.estimatedDeliveryDate}</strong></span>
                          </p>
                        )}

                        {assignedPerson ? (
                          <p className="flex items-center gap-1.5 text-stone-700 font-medium">
                            <User className="w-3.5 h-3.5" />
                            <span>Sorumlu: <strong>{assignedPerson.name}</strong></span>
                          </p>
                        ) : (
                          <p className="flex items-center gap-1.5 text-[#8B8378] italic">
                            <User className="w-3.5 h-3.5" />
                            <span>Sorumlu atanmadı</span>
                          </p>
                        )}

                        {doc.productionNotes ? (
                          <div className="bg-amber-50/50 p-2 rounded-lg border border-amber-100 text-[#3E362E] mt-1.5">
                            <p className="text-[10px] font-bold text-amber-900 flex items-center gap-1">
                              <Clipboard className="w-3 h-3" /> Üretim Notu:
                            </p>
                            <p className="text-[10px] italic leading-tight mt-0.5">{doc.productionNotes}</p>
                          </div>
                        ) : null}
                      </div>

                      {/* Editing state */}
                      {isEditing ? (
                        <div className="bg-[#FDFCFB] p-3 rounded-xl border border-dashed border-[#D4A373] mt-3 space-y-2">
                          <div>
                            <label className="text-[9px] font-bold text-[#8B8378] block uppercase">Termin Tarihi</label>
                            <input
                              type="date"
                              value={estDelivery}
                              onChange={(e) => setEstDelivery(e.target.value)}
                              className="w-full px-2 py-1 text-xs border border-[#E6E0D5] rounded bg-white mt-0.5 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-[#8B8378] block uppercase">Sorumlu Usta / Ekip</label>
                            <select
                              value={assignedStaff}
                              onChange={(e) => setAssignedStaff(e.target.value)}
                              className="w-full px-2 py-1 text-xs border border-[#E6E0D5] rounded bg-white mt-0.5 focus:outline-none font-semibold"
                            >
                              <option value="">Seçiniz...</option>
                              {productionStaffList.map(s => (
                                <option key={s.id} value={s.id}>{s.name} ({s.department})</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-[#8B8378] block uppercase">Üretim Özel Notu</label>
                            <textarea
                              rows={2}
                              value={prodNotes}
                              onChange={(e) => setProdNotes(e.target.value)}
                              placeholder="Kumaş serisi, ayak revizyonu vb..."
                              className="w-full px-2 py-1 text-xs border border-[#E6E0D5] rounded bg-white mt-0.5 focus:outline-none resize-none"
                            />
                          </div>

                          <div className="flex gap-1.5 justify-end pt-1">
                            <button
                              onClick={() => setSelectedDocId(null)}
                              className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-[#3E362E] rounded text-[10px]"
                            >
                              İptal
                            </button>
                            <button
                              onClick={() => handleSaveQuickEdit(doc.id)}
                              className="px-2.5 py-1 bg-amber-800 hover:bg-amber-900 text-white rounded text-[10px] font-semibold flex items-center gap-1"
                              disabled={isSaving}
                            >
                              {isSaving ? '...' : <><Check className="w-3 h-3" /> Kaydet</>}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center gap-2 pt-2 border-t border-[#F5F2ED]/60">
                          <button
                            onClick={() => handleOpenQuickEdit(doc)}
                            className="text-[10px] text-sky-800 font-bold hover:underline"
                          >
                            Usta/Termin Düzenle
                          </button>

                          {/* Quick Progress Navigation Buttons */}
                          <div className="flex items-center gap-1 shrink-0">
                            {doc.status !== 'PRODUCTION' && (
                              <button
                                onClick={() => handleMoveStatus(doc, 'backward')}
                                className="p-1 hover:bg-stone-100 rounded text-[#8B8378]"
                                title="Önceki Aşamaya Geri Al"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {doc.status !== 'DELIVERED' && (
                              <button
                                onClick={() => handleMoveStatus(doc, 'forward')}
                                className="px-1.5 py-1 bg-[#3E362E] hover:bg-[#52483E] text-[#EAE2B7] rounded text-[9px] font-bold flex items-center gap-0.5 transition-colors"
                                title="Sonraki Aşamaya Taşı"
                              >
                                Aşama Atlat <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {colOrders.length === 0 && (
                  <div className="py-8 text-center bg-stone-50/50 rounded-xl border border-dashed border-stone-200 text-[#8B8378] text-xs">
                    <p className="italic">Bu aşamada sipariş yok</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
